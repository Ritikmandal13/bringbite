import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';

export class PayoutsController {
  // Get available balance for payout
  async getAvailableBalance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const deliveryPartnerId = req.user?.id;

      // Get total settled earnings
      const settledEarnings = await prisma.deliveryEarning.aggregate({
        where: {
          deliveryPartnerId,
          status: 'SETTLED'
        },
        _sum: {
          totalAmount: true
        }
      });

      // Get total payout requests (approved + processing)
      const payoutRequests = await prisma.payoutRequest.aggregate({
        where: {
          deliveryPartnerId,
          status: {
            in: ['APPROVED', 'PROCESSING', 'COMPLETED']
          }
        },
        _sum: {
          amount: true
        }
      });

      const totalEarned = settledEarnings._sum.totalAmount || 0;
      const totalWithdrawn = payoutRequests._sum.amount || 0;
      const availableBalance = totalEarned - totalWithdrawn;

      res.json({
        success: true,
        data: {
          totalEarned,
          totalWithdrawn,
          availableBalance,
          minimumWithdrawal: 100,
          canWithdraw: availableBalance >= 100
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Request payout
  async requestPayout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const deliveryPartnerId = req.user?.id;
      const { amount } = req.body;

      // Validate amount
      if (!amount || amount < 100) {
        res.status(400).json({ message: 'Minimum withdrawal amount is ₹100' });
        return;
      }

      // Check available balance
      const settledEarnings = await prisma.deliveryEarning.aggregate({
        where: {
          deliveryPartnerId,
          status: 'SETTLED'
        },
        _sum: {
          totalAmount: true
        }
      });

      const payoutRequests = await prisma.payoutRequest.aggregate({
        where: {
          deliveryPartnerId,
          status: {
            in: ['APPROVED', 'PROCESSING', 'COMPLETED']
          }
        },
        _sum: {
          amount: true
        }
      });

      const totalEarned = settledEarnings._sum.totalAmount || 0;
      const totalWithdrawn = payoutRequests._sum.amount || 0;
      const availableBalance = totalEarned - totalWithdrawn;

      if (amount > availableBalance) {
        res.status(400).json({ message: 'Insufficient balance' });
        return;
      }

      // Get delivery partner bank details
      const partner = await prisma.delivery_partners.findUnique({
        where: { id: deliveryPartnerId },
        select: {
          bankName: true,
          accountNumber: true,
          ifscCode: true,
          accountHolderName: true
        }
      });

      if (!partner?.accountNumber) {
        res.status(400).json({ message: 'Please add bank details first' });
        return;
      }

      // Create payout request
      const payoutRequest = await prisma.payoutRequest.create({
        data: {
          deliveryPartnerId: deliveryPartnerId!,
          amount,
          status: 'PENDING'
        }
      });

      res.json({
        success: true,
        message: 'Payout request submitted successfully',
        data: payoutRequest
      });
    } catch (error) {
      next(error);
    }
  }

  // Get payout history
  async getPayoutHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const deliveryPartnerId = req.user?.id;
      const { limit = 20, offset = 0 } = req.query;

      const payouts = await prisma.payoutRequest.findMany({
        where: { deliveryPartnerId },
        orderBy: { createdAt: 'desc' },
        take: Number(limit),
        skip: Number(offset)
      });

      const total = await prisma.payoutRequest.count({
        where: { deliveryPartnerId }
      });

      res.json({
        success: true,
        data: {
          payouts,
          total,
          limit: Number(limit),
          offset: Number(offset)
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get single payout details
  async getPayoutDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const deliveryPartnerId = req.user?.id;
      const { id } = req.params;
      const payoutId = String(id);

      const payout = await prisma.payoutRequest.findFirst({
        where: {
          id: payoutId,
          deliveryPartnerId
        }
      });

      if (!payout) {
        res.status(404).json({ message: 'Payout request not found' });
        return;
      }

      res.json({
        success: true,
        data: payout
      });
    } catch (error) {
      next(error);
    }
  }

  // Cancel pending payout request
  async cancelPayout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const deliveryPartnerId = req.user?.id;
      const { id } = req.params;
      const payoutId = String(id);

      const payout = await prisma.payoutRequest.findFirst({
        where: {
          id: payoutId,
          deliveryPartnerId,
          status: 'PENDING'
        }
      });

      if (!payout) {
        res.status(404).json({ message: 'Payout request not found or cannot be cancelled' });
        return;
      }

      await prisma.payoutRequest.delete({
        where: { id: payoutId }
      });

      res.json({
        success: true,
        message: 'Payout request cancelled successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new PayoutsController();

