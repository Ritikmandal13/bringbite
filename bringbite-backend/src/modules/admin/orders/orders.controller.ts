import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';

/**
 * Get all orders with filters for admin dashboard
 */
export const getAllOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, limit = 50, page = 1 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    if (status && status !== 'All') {
      const statusMap: Record<string, string> = {
        'Pending': 'PENDING',
        'Accepted': 'ACCEPTED',
        'Processing': 'PREPARING',
        'Food On The Way': 'READY',
        'Delivered': 'COMPLETED', // Or DELIVERED based on DB
        'Canceled': 'CANCELLED',
        'Restaurant cancelled': 'CANCELLED',
      };
      
      where.status = statusMap[status as string] || (status as string).toUpperCase();
      
      // Special logic for canceled tabs to differentiate based on cancelReason if needed, 
      // but for DB query we just get all CANCELLED and let frontend filter, or we can add it here.
      if (status === 'Canceled') {
          where.cancelReason = { equals: null }; // or not contains 'restaurant'
      } else if (status === 'Restaurant cancelled') {
          where.cancelReason = { contains: 'restaurant' };
      }
    }

    const [orders, total] = await Promise.all([
      (prisma.orders as any).findMany({
        where,
        take: Number(limit),
        skip,
        orderBy: { createdAt: 'desc' },
        include: {
          restaurant: {
            select: { businessName: true }
          },
          order_items: true
        }
      }),
      (prisma.orders as any).count({ where })
    ]);

    res.json({
      success: true,
      data: orders,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single order details
 */
export const getOrderDetails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const order = await (prisma.orders as any).findUnique({
      where: { id },
      include: {
        restaurant: true,
        order_items: true,
        delivery_partner: true
      }
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

/**
 * Update order status
 */
export const updateOrderStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await (prisma.orders as any).update({
      where: { id },
      data: { status }
    });

    res.json({ success: true, message: `Order status updated to ${status}`, data: order });
  } catch (error) {
    next(error);
  }
};
