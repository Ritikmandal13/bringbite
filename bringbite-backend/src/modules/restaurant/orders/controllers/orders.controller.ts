import { Request, Response, NextFunction } from 'express';
import prisma from '../../../../config/database';

export class OrdersController {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      const { customerName, customerPhone, customerAddress, items, paymentMethod } = req.body;

      if (!customerName || !customerPhone || !customerAddress || !items || items.length === 0 || !paymentMethod) {
        res.status(400).json({ message: 'All fields are required and items must not be empty' });
        return;
      }

      // Fetch menu items from database
      const itemIds = items.map((item: any) => item.menuItemId);
      const dbItems = await prisma.menu_items.findMany({
        where: {
          id: { in: itemIds },
          restaurantId: restaurantId
        }
      });

      if (dbItems.length !== itemIds.length) {
        res.status(400).json({ message: 'Some items are invalid or do not exist' });
        return;
      }

      // Calculate totals
      let subtotal = 0;
      const orderItemsData = items.map((clientItem: any) => {
        const dbItem = dbItems.find(item => item.id === clientItem.menuItemId);
        const qty = parseInt(clientItem.qty, 10);
        const itemSubtotal = dbItem!.price * qty;
        subtotal += itemSubtotal;

        return {
          menuItemId: dbItem!.id,
          name: dbItem!.name,
          price: dbItem!.price,
          quantity: qty,
          subtotal: itemSubtotal
        };
      });

      const deliveryCharge = 40;
      const tax = subtotal * 0.05;
      const discount = 0;
      const totalAmount = subtotal + deliveryCharge + tax - discount;
      const commissionRate = 15;
      const platformCommission = totalAmount * (commissionRate / 100);
      const restaurantEarning = totalAmount - platformCommission;

      // Generate order number
      const orderNumber = `OD-${Date.now().toString().slice(-6)}`;

      // Validate paymentMethod
      let validPaymentMethod = paymentMethod?.toUpperCase();
      if (!['CASH', 'CARD', 'UPI', 'WALLET'].includes(validPaymentMethod)) {
        validPaymentMethod = 'CASH'; // fallback if 'Dashboard' or something else
      }

      const order = await prisma.orders.create({
        data: {
          restaurantId,
          orderNumber,
          customerName,
          customerPhone,
          deliveryAddress: customerAddress,
          subtotal,
          deliveryCharge,
          tax,
          discount,
          totalAmount,
          restaurantEarning,
          platformCommission,
          commissionRate,
          paymentMethod: validPaymentMethod,
          paymentStatus: 'PENDING',
          status: 'PENDING',
          items: {
            create: orderItemsData
          }
        },
        include: { items: true }
      });

      res.status(201).json({
        success: true,
        message: 'Order created successfully',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      const { status } = req.query;
      const where: any = { restaurantId };

      if (status && status !== 'all') {
        where.status = (status as string).toUpperCase();
      }

      const orders = await prisma.orders.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: 'desc' }
      });

      // Map backend status to frontend status
      const statusMap: Record<string, string> = {
        'PENDING': 'pending',
        'CONFIRMED': 'pending',
        'PREPARING': 'preparing',
        'READY': 'ready',
        'OUT_FOR_DELIVERY': 'ready',
        'DELIVERED': 'completed',
        'CANCELLED': 'completed',
        'REFUNDED': 'completed'
      };

      // Transform response to match frontend expectations
      const transformedOrders = orders.map(order => ({
        ...order,
        status: statusMap[order.status] || 'pending',
        orderTime: order.createdAt,
        total: order.totalAmount,
        customerAddress: order.deliveryAddress,
        items: order.items.map(item => ({
          ...item,
          qty: item.quantity
        }))
      }));

      res.json({ success: true, data: transformedOrders });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const { id } = req.params;

      if (!restaurantId || !id) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      const order = await prisma.orders.findFirst({
        where: { id: id as string, restaurantId },
        include: { items: true }
      });

      if (!order) {
        res.status(404).json({ message: 'Order not found' });
        return;
      }

      res.json({ success: true, data: order });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const { id } = req.params;
      const { status } = req.body;

      if (!restaurantId || !id) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      const order = await prisma.orders.findFirst({
        where: { id: id as string, restaurantId }
      });

      if (!order) {
        res.status(404).json({ message: 'Order not found' });
        return;
      }

      const updatedOrder = await prisma.orders.update({
        where: { id: id as string },
        data: { status: status.toUpperCase() },
        include: { items: true }
      });

      res.json({
        success: true,
        message: 'Order status updated',
        data: updatedOrder
      });
    } catch (error) {
      next(error);
    }
  }

  async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      const [total, pending, preparing, ready, delivered] = await Promise.all([
        prisma.orders.count({ where: { restaurantId } }),
        prisma.orders.count({ where: { restaurantId, status: 'PENDING' } }),
        prisma.orders.count({ where: { restaurantId, status: 'PREPARING' } }),
        prisma.orders.count({ where: { restaurantId, status: 'READY' } }),
        prisma.orders.count({ where: { restaurantId, status: 'DELIVERED' } })
      ]);

      res.json({
        success: true,
        data: { total, pending, preparing, ready, completed: delivered }
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new OrdersController();

