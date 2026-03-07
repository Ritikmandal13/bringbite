import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import { AppError } from '../../../middlewares/error.middleware';

export class EarningsController {
  // Get earnings summary - TODO: Implement with proper schema
  async getSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;

      if (!restaurantId) {
        throw new AppError('Authentication required', 401);
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - 7);

      // Today's earnings (using total from COMPLETED orders)
      const todayEarnings = await prisma.order.aggregate({
        where: {
          restaurantId,
          status: 'COMPLETED',
          orderTime: {
            gte: today,
          },
        },
        _sum: {
          total: true,
        },
      });

      // Weekly revenue
      const weeklyRevenue = await prisma.order.aggregate({
        where: {
          restaurantId,
          status: 'COMPLETED',
          orderTime: {
            gte: weekStart,
          },
        },
        _sum: {
          total: true,
        },
      });

      // Mock data for fields not in schema yet
      const todayGrowth = 18;
      const weeklyGrowth = 8;

      res.status(200).json({
        status: 'success',
        data: {
          todayEarnings: todayEarnings._sum.total || 0,
          todayGrowth,
          weeklyRevenue: weeklyRevenue._sum.total || 0,
          weeklyGrowth,
          pendingPayout: 0,
          totalCommission: 0,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get payout history - TODO: Implement with proper schema
  async getPayoutHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;

      if (!restaurantId) {
        throw new AppError('Authentication required', 401);
      }

      // Return empty array until payout model is added
      res.status(200).json({
        status: 'success',
        data: { payouts: [] },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get chart data (earnings over time) - TODO: Implement with proper schema
  async getChartData(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const { period = '7days' } = req.query;

      if (!restaurantId) {
        throw new AppError('Authentication required', 401);
      }

      const days = period === '30days' ? 30 : 7;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      startDate.setHours(0, 0, 0, 0);

      // Get daily earnings using orderTime
      const orders = await prisma.order.findMany({
        where: {
          restaurantId,
          status: 'COMPLETED',
          orderTime: {
            gte: startDate,
          },
        },
        select: {
          orderTime: true,
          total: true,
        },
        orderBy: {
          orderTime: 'asc',
        },
      });

      // Group by date
      const earningsByDate: Record<string, number> = {};
      
      orders.forEach((order) => {
        const date = order.orderTime.toISOString().split('T')[0];
        earningsByDate[date] = (earningsByDate[date] || 0) + order.total;
      });

      // Format for chart
      const chartData = Object.entries(earningsByDate).map(([date, amount]) => ({
        date,
        amount,
      }));

      res.status(200).json({
        status: 'success',
        data: { chartData },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new EarningsController();
