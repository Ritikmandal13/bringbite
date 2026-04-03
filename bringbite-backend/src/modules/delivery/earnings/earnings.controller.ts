import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import { AppError } from '../../../middlewares/error.middleware';

export class DeliveryEarningsController {

  // ─── GET EARNINGS SUMMARY ──────────────────────────────────────────────────
  async getSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const partner = await prisma.delivery_partners.findUnique({
        where: { id: partnerId },
        select: {
          totalDeliveries: true,
          totalEarnings: true,
          rating: true,
          totalRatings: true,
        },
      });
      if (!partner) throw new AppError('Partner not found', 404);

      // Today's earnings
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      const todayEarnings = await prisma.deliveryEarning.aggregate({
        where: {
          deliveryPartnerId: partnerId,
          createdAt: { gte: todayStart },
        },
        _sum: { totalAmount: true },
        _count: true,
      });

      // This week's earnings
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay()); // Sunday
      weekStart.setHours(0, 0, 0, 0);

      const weekEarnings = await prisma.deliveryEarning.aggregate({
        where: {
          deliveryPartnerId: partnerId,
          createdAt: { gte: weekStart },
        },
        _sum: { totalAmount: true },
        _count: true,
      });

      // This month's earnings
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      const monthEarnings = await prisma.deliveryEarning.aggregate({
        where: {
          deliveryPartnerId: partnerId,
          createdAt: { gte: monthStart },
        },
        _sum: { totalAmount: true },
        _count: true,
      });

      res.status(200).json({
        status: 'success',
        data: {
          summary: {
            totalDeliveries: partner.totalDeliveries,
            totalEarnings: partner.totalEarnings,
            rating: partner.rating,
            totalRatings: partner.totalRatings,
          },
          today: {
            amount: todayEarnings._sum.totalAmount || 0,
            deliveries: todayEarnings._count,
          },
          thisWeek: {
            amount: weekEarnings._sum.totalAmount || 0,
            deliveries: weekEarnings._count,
          },
          thisMonth: {
            amount: monthEarnings._sum.totalAmount || 0,
            deliveries: monthEarnings._count,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── GET EARNING HISTORY ───────────────────────────────────────────────────
  async getHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 15;
      const skip = (page - 1) * limit;

      const [earnings, total] = await prisma.$transaction([
        prisma.deliveryEarning.findMany({
          where: { deliveryPartnerId: partnerId },
          select: {
            id: true,
            baseAmount: true,
            bonusAmount: true,
            totalAmount: true,
            earningType: true,
            status: true,
            settlementDate: true,
            createdAt: true,
            order: {
              select: {
                orderNumber: true,
                customerName: true,
                deliveryAddress: true,
                restaurant: {
                  select: { businessName: true },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.deliveryEarning.count({ where: { deliveryPartnerId: partnerId } }),
      ]);

      res.status(200).json({
        status: 'success',
        data: {
          earnings,
          pagination: {
            total,
            page,
            limit,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── REQUEST PAYOUT (Manual) ──────────────────────────────────────────────
  async requestPayout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const { amount } = req.body;
      if (!amount || amount <= 0) throw new AppError('Invalid payout amount', 400);

      // 1. Get current balance (PENDING earnings)
      const partner = await prisma.delivery_partners.findUnique({
        where: { id: partnerId },
        select: { totalEarnings: true, bankName: true, accountNumber: true },
      });

      if (!partner || !partner.accountNumber) {
        throw new AppError('Complete your bank details first', 400);
      }

      // 2. Check for existing PENDING request
      const existing = await prisma.payoutRequest.findFirst({
        where: { deliveryPartnerId: partnerId, status: 'PENDING' },
      });
      if (existing) throw new AppError('You already have a pending payout request', 400);

      // 3. Minimum payout limit (e.g. ₹100)
      if (amount < 100) throw new AppError('Minimum payout amount is ₹100', 400);

      const requestedAmount = Number(amount);

      // 4. Create payout request
      const request = await prisma.payoutRequest.create({
        data: {
          deliveryPartnerId: partnerId,
          amount: requestedAmount,
          status: 'PENDING',
        },
      });

      res.status(201).json({
        status: 'success',
        message: 'Payout request submitted! Admin will process it soon.',
        data: { request },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new DeliveryEarningsController();

