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

      const { customerName, customerPhone, customerAddress, items, paymentMethod, total } = req.body;

      if (!customerName || !customerPhone || !customerAddress || !items || !paymentMethod || !total) {
        res.status(400).json({ message: 'All fields are required' });
        return;
      }

      // Generate order number
      const orderNumber = `OD-${Date.now().toString().slice(-4)}`;

      const order = await prisma.order.create({
        data: {
          restaurantId,
          orderNumber,
          customerName,
          customerPhone,
          customerAddress,
          total: parseFloat(total),
          paymentMethod,
          items: {
            create: items.map((item: any) => ({
              name: item.name,
              qty: parseInt(item.qty),
              price: parseFloat(item.price)
            }))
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

      const orders = await prisma.order.findMany({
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

      const order = await prisma.order.findFirst({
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

      const order = await prisma.order.findFirst({
        where: { id: id as string, restaurantId }
      });

      if (!order) {
        res.status(404).json({ message: 'Order not found' });
        return;
      }

      const updatedOrder = await prisma.order.update({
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

      const [total, pending, preparing, ready, completed] = await Promise.all([
        prisma.order.count({ where: { restaurantId } }),
        prisma.order.count({ where: { restaurantId, status: 'PENDING' } }),
        prisma.order.count({ where: { restaurantId, status: 'PREPARING' } }),
        prisma.order.count({ where: { restaurantId, status: 'READY' } }),
        prisma.order.count({ where: { restaurantId, status: 'COMPLETED' } })
      ]);

      res.json({
        success: true,
        data: { total, pending, preparing, ready, completed }
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new OrdersController();
