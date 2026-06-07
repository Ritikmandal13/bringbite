import { Request, Response, NextFunction } from 'express';
import prisma from '../../../../config/database';

export class OrdersController {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) { res.status(401).json({ message: 'Restaurant not authenticated' }); return; }

      const { customerName, customerPhone, customerAddress, items, paymentMethod } = req.body;
      if (!customerName || !customerPhone || !customerAddress || !items?.length || !paymentMethod) {
        res.status(400).json({ message: 'All fields are required and items must not be empty' }); return;
      }

      const itemIds = items.map((item: any) => item.menuItemId);
      const dbItems = await prisma.menu_items.findMany({ where: { id: { in: itemIds }, restaurantId } });
      if (dbItems.length !== itemIds.length) { res.status(400).json({ message: 'Some items are invalid' }); return; }

      let subtotal = 0;
      const orderItemsData = items.map((clientItem: any) => {
        const dbItem = dbItems.find(i => i.id === clientItem.menuItemId)!;
        const qty = parseInt(clientItem.qty, 10);
        const itemSubtotal = dbItem.price * qty;
        subtotal += itemSubtotal;
        return { menuItemId: dbItem.id, name: dbItem.name, price: dbItem.price, quantity: qty, subtotal: itemSubtotal };
      });

      const deliveryCharge = 40;
      const tax = subtotal * 0.05;
      const totalAmount = subtotal + deliveryCharge + tax;
      const commissionRate = 15;
      const platformCommission = totalAmount * (commissionRate / 100);
      const restaurantEarning = totalAmount - platformCommission;
      const orderNumber = `OD-${Date.now().toString().slice(-6)}`;
      let validPaymentMethod = paymentMethod?.toUpperCase();
      if (!['CASH', 'CARD', 'UPI', 'WALLET'].includes(validPaymentMethod)) validPaymentMethod = 'CASH';

      const order = await prisma.orders.create({
        data: {
          id: crypto.randomUUID(),
          restaurantId, orderNumber, customerName, customerPhone,
          deliveryAddress: customerAddress, subtotal, deliveryCharge, tax, discount: 0,
          totalAmount, restaurantEarning, platformCommission, commissionRate,
          paymentMethod: validPaymentMethod, paymentStatus: 'PENDING', status: 'PENDING',
          updatedAt: new Date(),
          order_items: { create: orderItemsData.map((i: any) => ({ ...i, id: crypto.randomUUID() })) }
        },
        include: { order_items: true }
      });

      res.status(201).json({ success: true, message: 'Order created successfully', data: order });
    } catch (error) { next(error); }
  }

  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) { res.status(401).json({ message: 'Restaurant not authenticated' }); return; }

      const { status } = req.query;
      const where: any = { restaurantId };
      if (status && status !== 'all') where.status = (status as string).toUpperCase();

      const orders = await prisma.orders.findMany({
        where,
        include: { 
          order_items: true,
          delivery_partner: {
            select: {
              id: true,
              fullName: true,
              phone: true,
              vehicleNumber: true,
              avatar: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      const statusMap: Record<string, string> = {
        'PENDING': 'pending', 'CONFIRMED': 'accepted', 'ACCEPTED': 'accepted', 'PREPARING': 'preparing',
        'READY': 'ready', 'OUT_FOR_DELIVERY': 'ready', 'DELIVERED': 'completed',
        'CANCELLED': 'completed', 'REFUNDED': 'completed', 'COMPLETED': 'completed', 'FAILED': 'completed'
      };

      const transformedOrders = orders.map(order => ({
        ...order,
        delivery_partners: order.delivery_partner,
        status: statusMap[order.status] || 'pending',
        orderTime: order.createdAt,
        total: order.totalAmount,
        customerAddress: order.deliveryAddress,
        items: (order as any).order_items?.map((item: any) => ({ ...item, qty: item.quantity })) || [],
        delivery_partner: order.delivery_partner ? {
          ...order.delivery_partner,
          avatarUrl: order.delivery_partner.avatar
        } : null
      }));

      res.json({ success: true, data: transformedOrders });
    } catch (error) { next(error); }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      if (!restaurantId || !id) { res.status(401).json({ message: 'Restaurant not authenticated' }); return; }

      const order = await prisma.orders.findFirst({
        where: { id, restaurantId },
        include: { order_items: true }
      });

      if (!order) { res.status(404).json({ message: 'Order not found' }); return; }
      res.json({ success: true, data: order });
    } catch (error) { next(error); }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { status, preparationTime } = req.body;
      if (!restaurantId || !id) { res.status(401).json({ message: 'Restaurant not authenticated' }); return; }

      const order = await prisma.orders.findFirst({
        where: {
          restaurantId,
          OR: [
            { id },
            { orderNumber: id }
          ]
        }
      });
      if (!order) { res.status(404).json({ message: 'Order not found' }); return; }

        // Normalize status input
        let targetStatus = typeof status === 'string' ? status.toUpperCase() : '';
        // Map legacy CONFIRMED to ACCEPTED to match OrderStatus enum
        if (targetStatus === 'CONFIRMED') {
          targetStatus = 'ACCEPTED';
        }
        const allowedStatuses = ['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'COMPLETED', 'CANCELLED', 'FAILED'];
        if (!allowedStatuses.includes(targetStatus)) {
          console.error('Invalid status provided:', targetStatus);
          res.status(400).json({ message: 'Invalid order status' }); return;
        }

      let updateData: any = { status: targetStatus as any };

      // If moving to ACCEPTED, PREPARING, set acceptedAt and optional preparation time
      if (['ACCEPTED', 'PREPARING'].includes(targetStatus)) {
        updateData.acceptedAt = new Date();
        if (preparationTime !== undefined && preparationTime !== null) {
          const prepMinutes = Number(preparationTime);
          if (!isNaN(prepMinutes) && prepMinutes > 0) {
            updateData.preparationTime = prepMinutes;
            updateData.prepEndsAt = new Date(Date.now() + prepMinutes * 60 * 1000);
          }
        }
      }

      if (targetStatus === 'COMPLETED') {
        // If the restaurant confirms handover (clicks Confirm Handover):
        // 1. If no rider is assigned yet (deliveryStatus is UNASSIGNED),
        //    we should make the order available to riders by keeping status as READY and deliveryStatus as UNASSIGNED.
        if (order.deliveryStatus === 'UNASSIGNED') {
          updateData.status = 'READY';
          updateData.deliveryStatus = 'UNASSIGNED';
        } 
        // 2. If a rider is already assigned (deliveryStatus is ASSIGNED),
        //    it means we are handing it over to that rider!
        //    So we update status to OUT_FOR_DELIVERY and deliveryStatus to PICKED_UP.
        else if (order.deliveryStatus === 'ASSIGNED') {
          updateData.status = 'OUT_FOR_DELIVERY';
          updateData.deliveryStatus = 'PICKED_UP';
        }
        // 3. If already picked up/delivered, keep as is
      }

        // Perform update
        console.log('Updating order', { id: order.id, data: updateData });
        const updated = await prisma.orders.update({
          where: { id: order.id },
          data: updateData,
          include: { order_items: true },
        });

        res.json({ success: true, message: 'Order status updated', data: updated });
      } catch (error) {
        console.error('Error updating order status:', error);
        const errMsg = error instanceof Error ? error.message : String(error);
        res.status(500).json({ message: 'Internal server error', error: errMsg });
        // Optionally, pass to next for global error handling
        // next(error);
      }
    }

  async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) { res.status(401).json({ message: 'Restaurant not authenticated' }); return; }

      const [total, pending, preparing, ready, delivered] = await Promise.all([
        prisma.orders.count({ where: { restaurantId } }),
        prisma.orders.count({ where: { restaurantId, status: 'PENDING' } }),
        prisma.orders.count({ where: { restaurantId, status: 'PREPARING' } }),
        prisma.orders.count({ where: { restaurantId, status: 'READY' } }),
        prisma.orders.count({ where: { restaurantId, status: 'COMPLETED' } })
      ]);

      res.json({ success: true, data: { total, pending, preparing, ready, completed: delivered } });
    } catch (error) { next(error); }
  }
}

export default new OrdersController();
