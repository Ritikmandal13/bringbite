import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';

export class CustomerOrdersController {
  // Place a new order (no auth required for now - guest checkout)
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        restaurantId,
        customerName,
        customerPhone,
        customerAddress,
        items,
        paymentMethod
      } = req.body;

      if (!restaurantId || !customerName || !customerPhone || !customerAddress || !items?.length || !paymentMethod) {
        res.status(400).json({ message: 'All fields are required' });
        return;
      }

      // Validate menu items belong to this restaurant
      const itemIds = items.map((item: any) => item.menuItemId);
      const dbItems = await (prisma.menu_items as any).findMany({
        where: { id: { in: itemIds }, restaurantId, available: true, status: 'APPROVED' }
      });

      if (dbItems.length !== itemIds.length) {
        res.status(400).json({ message: 'Some items are invalid or unavailable' });
        return;
      }

      // Calculate totals
      let subtotal = 0;
      const orderItemsData = items.map((clientItem: any) => {
        const dbItem = dbItems.find(i => i.id === clientItem.menuItemId)!;
        const qty = parseInt(clientItem.qty, 10);
        const itemSubtotal = dbItem.price * qty;
        subtotal += itemSubtotal;
        return {
          menuItemId: dbItem.id,
          name: dbItem.name,
          price: dbItem.price,
          quantity: qty,
          subtotal: itemSubtotal
        };
      });

      const deliveryCharge = 40;
      const tax = subtotal * 0.05;
      const totalAmount = subtotal + deliveryCharge + tax;
      const commissionRate = 15;
      const platformCommission = totalAmount * (commissionRate / 100);
      const restaurantEarning = totalAmount - platformCommission;
      const orderNumber = `OD-${Date.now().toString().slice(-6)}`;

      const order = await prisma.orders.create({
        data: {
          id: `ORD-${Date.now()}`,
          restaurantId,
          orderNumber,
          customerName,
          customerPhone,
          deliveryAddress: customerAddress,
          subtotal,
          deliveryCharge,
          tax,
          discount: 0,
          totalAmount,
          restaurantEarning,
          platformCommission,
          commissionRate,
          paymentMethod: paymentMethod.toUpperCase() as any,
          paymentStatus: 'PENDING',
          status: 'PENDING',
          updatedAt: new Date(),
          order_items: { create: orderItemsData.map((item: any) => ({ ...item, id: `OI-${Date.now()}-${Math.random().toString(36).slice(2)}` })) }
        },
        include: { order_items: true }
      });

      res.status(201).json({
        success: true,
        message: 'Order placed successfully',
        data: {
          orderId: order.id,
          orderNumber: order.orderNumber,
          totalAmount: order.totalAmount,
          status: order.status
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Track order by ID
  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const order = await prisma.orders.findUnique({
        where: { id: id as string },
        include: {
          order_items: true,
          restaurants: {
            select: { businessName: true, address: true, phone: true }
          }
        }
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
}

export default new CustomerOrdersController();
