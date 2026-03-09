import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';

export class DashboardController {
  async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) {
        res.status(401).json({ message: 'Authentication required.' });
        return;
      }

      // Today's start and end date
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);

      // Perform parallel DB queries for performance
      const [totalOrders, todayOrders, totalRevenueData, activeMenuItems] = await Promise.all([
        prisma.order.count({ where: { restaurantId } }),
        prisma.order.count({
          where: {
            restaurantId,
            orderTime: { gte: startOfDay, lte: endOfDay }
          }
        }),
        prisma.order.aggregate({
          where: {
            restaurantId,
            status: 'COMPLETED' // Only count completed orders for revenue
          },
          _sum: { total: true }
        }),
        prisma.menuItem.count({ where: { restaurantId, available: true } })
      ]);

      res.status(200).json({
        success: true,
        data: {
          totalOrders,
          todayOrders,
          totalRevenue: totalRevenueData._sum.total || 0,
          activeMenuItems
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async getRecentOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) {
        res.status(401).json({ message: 'Authentication required' });
        return;
      }

      // Fetch the 5 most recent orders
      const recentOrders = await prisma.order.findMany({
        where: { restaurantId },
        orderBy: { orderTime: 'desc' },
        take: 5,
        include: { items: true }
      });

      res.status(200).json({
        success: true,
        data: recentOrders
      });
    } catch (error) {
      next(error);
    }
  }

  async getBestSellers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) {
        res.status(401).json({ message: 'Authentication required' });
        return;
      }

      // Find top sold items for the given restaurant
      const bestSellersData = await prisma.orderItem.groupBy({
        by: ['name'],
        where: {
          order: { restaurantId, status: 'COMPLETED' }
        },
        _sum: { qty: true },
        orderBy: {
          _sum: { qty: 'desc' }
        },
        take: 5
      });

      // Format response
      const bestSellers = bestSellersData.map(item => ({
        name: item.name,
        totalSold: item._sum?.qty || 0
      }));

      res.status(200).json({
        success: true,
        data: bestSellers
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new DashboardController();
