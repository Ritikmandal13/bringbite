import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';

export class DashboardController {
  async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) { res.status(401).json({ message: 'Authentication required.' }); return; }

      const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(); endOfDay.setHours(23, 59, 59, 999);

      const [totalOrders, todayOrders, totalRevenueData, activeMenuItems] = await Promise.all([
        prisma.orders.count({ where: { restaurantId } }),
        prisma.orders.count({ where: { restaurantId, createdAt: { gte: startOfDay, lte: endOfDay } } }),
        prisma.orders.aggregate({
          where: { restaurantId, status: 'COMPLETED' },
          _sum: { totalAmount: true }
        }),
        prisma.menu_items.count({ where: { restaurantId, available: true } })
      ]);

      res.status(200).json({
        success: true,
        data: { totalOrders, todayOrders, totalRevenue: totalRevenueData._sum.totalAmount || 0, activeMenuItems }
      });
    } catch (error) { next(error); }
  }

  async getRecentOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) { res.status(401).json({ message: 'Authentication required' }); return; }

      const recentOrders = await prisma.orders.findMany({
        where: { restaurantId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { order_items: true }
      });

      res.status(200).json({ success: true, data: recentOrders });
    } catch (error) { next(error); }
  }

  async getBestSellers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) { res.status(401).json({ message: 'Authentication required' }); return; }

      const bestSellersData = await prisma.order_items.groupBy({
        by: ['name'],
        where: { orders: { restaurantId, status: 'COMPLETED' } },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5
      });

      const bestSellers = bestSellersData.map(item => ({
        name: item.name,
        totalSold: item._sum?.quantity || 0
      }));

      res.status(200).json({ success: true, data: bestSellers });
    } catch (error) { next(error); }
  }
}

export default new DashboardController();
