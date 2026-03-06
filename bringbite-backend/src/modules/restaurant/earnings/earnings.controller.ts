import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import { AppError } from '../../../middlewares/error.middleware';

export class EarningsController {
  // Get earnings summary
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

      // Today's earnings
      const todayEarnings = await prisma.order.aggregate({
        where: {
          restaurantId,
          status: 'DELIVERED',
          deliveredAt: {
            gte: today,
          },
        },
        _sum: {
          restaurantEarning: true,
        },
      });

      // Weekly revenue
      const weeklyRevenue = await prisma.order.aggregate({
        where: {
          restaurantId,
          status: 'DELIVERED',
          deliveredAt: {
            gte: weekStart,
          },
        },
        _sum: {
          restaurantEarning: true,
        },
      });

      // Pending payout
      const pendingPayout = await prisma.payout.aggregate({
        where: {
          restaurantId,
          status: 'PENDING',
        },
        _sum: {
          amount: true,
        },
      });

      // Total commission (lifetime)
      const totalCommission = await prisma.order.aggregate({
        where: {
          restaurantId,
          status: 'DELIVERED',
        },
        _sum: {
          platformCommission: true,
        },
      });

      // Calculate growth percentages (mock for now)
      const todayGrowth = 18;
      const weeklyGrowth = 8;

      // Calculate next settlement date (next Sunday)
      const nextSettlement = new Date();
      const daysUntilSunday = (7 - nextSettlement.getDay()) % 7 || 7;
      nextSettlement.setDate(nextSettlement.getDate() + daysUntilSunday);
      nextSettlement.setHours(0, 0, 0, 0);

      // Calculate days remaining
      const daysRemaining = Math.ceil((nextSettlement.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

      res.status(200).json({
        status: 'success',
        data: {
          todayEarnings: todayEarnings._sum.restaurantEarning || 0,
          todayGrowth,
          weeklyRevenue: weeklyRevenue._sum.restaurantEarning || 0,
          weeklyGrowth,
          pendingPayout: pendingPayout._sum.amount || 0,
          nextSettlementDate: nextSettlement,
          daysUntilSettlement: daysRemaining,
          totalCommission: totalCommission._sum.platformCommission || 0,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get payout history
  async getPayoutHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;

      if (!restaurantId) {
        throw new AppError('Authentication required', 401);
      }

      const payouts = await prisma.payout.findMany({
        where: {
          restaurantId,
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 10,
      });

      res.status(200).json({
        status: 'success',
        data: { payouts },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get chart data (earnings over time)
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

      // Get daily earnings
      const orders = await prisma.order.findMany({
        where: {
          restaurantId,
          status: 'DELIVERED',
          deliveredAt: {
            gte: startDate,
          },
        },
        select: {
          deliveredAt: true,
          restaurantEarning: true,
        },
        orderBy: {
          deliveredAt: 'asc',
        },
      });

      // Group by date
      const earningsByDate: Record<string, number> = {};
      
      orders.forEach((order) => {
        if (order.deliveredAt) {
          const date = order.deliveredAt.toISOString().split('T')[0];
          earningsByDate[date] = (earningsByDate[date] || 0) + order.restaurantEarning;
        }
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
