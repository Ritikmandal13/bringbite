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
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      (prisma.orders as any).findMany({
        where,
        take: Number(limit),
        skip,
        orderBy: { createdAt: 'desc' },
        include: {
          restaurants: {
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
        restaurants: true,
        order_items: true,
        delivery_partners: true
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
