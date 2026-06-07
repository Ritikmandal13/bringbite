import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import { AppError } from '../../../middlewares/error.middleware';

export class CommissionController {
  // Get all restaurants with their commission settings
  async getRestaurantsWithCommission(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = req.query.search as string | undefined;
      const status = req.query.status as string | undefined;
      const type = req.query.type as string | undefined;

      const where: any = {};

      if (search) {
        where.OR = [
          { businessName: { contains: search } },
          { email: { contains: search } },
          { phone: { contains: search } },
          { ownerName: { contains: search } },
        ];
      }

      if (status && status !== 'all') {
        where.status = status;
      }

      if (type && type !== 'all') {
        where.type = type;
      }

      const restaurants = await prisma.restaurants.findMany({
        where,
        select: {
          id: true,
          email: true,
          businessName: true,
          ownerName: true,
          phone: true,
          type: true,
          status: true,
          isActive: true,
          address: true,
          city: true,
          createdAt: true,
          restaurant_commissions: {
            where: { isActive: true },
            orderBy: { effectiveFrom: 'desc' },
            take: 1,
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      // Format response with default commission if not set
      const formattedRestaurants = restaurants.map(r => {
        const commission = r.restaurant_commissions[0];
        return {
          ...r,
          commission: commission || {
            id: null,
            commissionType: 'PERCENTAGE',
            commissionValue: 10.0,
            taxPercentage: 5.0,
            deliveryCharge: 0,
            packagingCharge: 0,
            minimumOrderAmount: 0,
            maximumOrderAmount: null,
            isActive: true,
          },
        };
      });

      res.json({
        success: true,
        data: formattedRestaurants,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get commission settings for a restaurant
  async getCommissionByRestaurant(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      const restaurant = await prisma.restaurants.findUnique({
        where: { id: id as string },
        select: {
          id: true,
          businessName: true,
          ownerName: true,
          phone: true,
          type: true,
          status: true,
          address: true,
          city: true,
        },
      });

      if (!restaurant) {
        throw new AppError('Restaurant not found', 404);
      }

      const commissions = await prisma.restaurant_commissions.findMany({
        where: { restaurantId: id as string },
        orderBy: { effectiveFrom: 'desc' },
      });

      res.json({
        success: true,
        data: {
          restaurant,
          commissions,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Create or update commission for a restaurant
  async setCommission(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const {
        commissionType,
        commissionValue,
        taxPercentage,
        deliveryCharge,
        packagingCharge,
        minimumOrderAmount,
        maximumOrderAmount,
        effectiveFrom,
        effectiveTill,
        notes,
      } = req.body;

      // Check if restaurant exists
      const restaurant = await prisma.restaurants.findUnique({
        where: { id: id as string },
      });

      if (!restaurant) {
        throw new AppError('Restaurant not found', 404);
      }

      // Deactivate existing active commission
      await prisma.restaurant_commissions.updateMany({
        where: { 
          restaurantId: id as string,
          isActive: true,
        },
        data: { 
          isActive: false,
          effectiveTill: new Date(),
        },
      });

      // Create new commission
      const commission = await prisma.restaurant_commissions.create({
        data: {
          restaurantId: id as string,
          commissionType: commissionType || 'PERCENTAGE',
          commissionValue: commissionValue || 10.0,
          taxPercentage: taxPercentage || 5.0,
          deliveryCharge: deliveryCharge || 0,
          packagingCharge: packagingCharge || 0,
          minimumOrderAmount: minimumOrderAmount || 0,
          maximumOrderAmount: maximumOrderAmount || null,
          effectiveFrom: effectiveFrom ? new Date(effectiveFrom) : new Date(),
          effectiveTill: effectiveTill ? new Date(effectiveTill) : null,
          notes: notes || null,
          isActive: true,
        },
      });

      res.json({
        success: true,
        message: 'Commission settings updated successfully',
        data: commission,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get commission transactions
  async getTransactions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.query.restaurantId as string | undefined;
      const status = req.query.status as string | undefined;
      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;

      const where: any = {};

      if (restaurantId) {
        where.restaurantId = restaurantId;
      }

      if (status && status !== 'all') {
        where.status = status;
      }

      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) {
          where.createdAt.gte = new Date(startDate);
        }
        if (endDate) {
          where.createdAt.lte = new Date(endDate);
        }
      }

      const transactions = await prisma.commission_transactions.findMany({
        where,
        include: {
          restaurant: {
            select: {
              businessName: true,
              ownerName: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      // Calculate totals
      const totals = await prisma.commission_transactions.aggregate({
        where,
        _sum: {
          orderAmount: true,
          commissionAmount: true,
          taxAmount: true,
          totalDeduction: true,
          netPayable: true,
        },
      });

      res.json({
        success: true,
        data: {
          transactions,
          totals: {
            orderAmount: totals._sum.orderAmount || 0,
            commissionAmount: totals._sum.commissionAmount || 0,
            taxAmount: totals._sum.taxAmount || 0,
            totalDeduction: totals._sum.totalDeduction || 0,
            netPayable: totals._sum.netPayable || 0,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Create commission transaction (called when order is completed)
  async createTransaction(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { restaurantId, orderId, orderAmount } = req.body;

      // Get active commission for restaurant
      const commission = await prisma.restaurant_commissions.findFirst({
        where: {
          restaurantId,
          isActive: true,
        },
      });

      if (!commission) {
        throw new AppError('No active commission found for this restaurant', 400);
      }

      // Calculate commission
      let commissionAmount = 0;
      if (commission.commissionType === 'PERCENTAGE') {
        commissionAmount = (orderAmount * commission.commissionValue) / 100;
      } else if (commission.commissionType === 'FIXED') {
        commissionAmount = commission.commissionValue;
      } else if (commission.commissionType === 'HYBRID') {
        commissionAmount = (orderAmount * commission.commissionValue) / 100;
      }

      const taxAmount = (commissionAmount * commission.taxPercentage) / 100;
      const totalDeduction = commissionAmount + taxAmount + commission.deliveryCharge + commission.packagingCharge;
      const netPayable = orderAmount - totalDeduction;

      const transaction = await prisma.commission_transactions.create({
        data: {
          restaurantId,
          orderId,
          orderAmount,
          commissionAmount,
          taxAmount,
          totalDeduction,
          netPayable,
          status: 'PENDING',
        },
      });

      res.json({
        success: true,
        message: 'Commission transaction created',
        data: transaction,
      });
    } catch (error) {
      next(error);
    }
  }

  // Settle commission transaction
  async settleTransaction(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { settlementRef } = req.body;

      const transaction = await prisma.commission_transactions.findUnique({
        where: { id: id as string },
      });

      if (!transaction) {
        throw new AppError('Transaction not found', 404);
      }

      const updated = await prisma.commission_transactions.update({
        where: { id: id as string },
        data: {
          status: 'SETTLED',
          settledAt: new Date(),
          settlementRef: settlementRef || null,
        },
      });

      res.json({
        success: true,
        message: 'Transaction settled successfully',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const commissionController = new CommissionController();
