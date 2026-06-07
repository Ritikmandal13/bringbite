import { Request, Response } from 'express';
import prisma from '../../../config/database';

class CashSettlementController {
  /**
   * Get all cash settlement transactions
   */
  async getAllSettlements(req: Request, res: Response) {
    try {
      const { search } = req.query;

      const settlements = await prisma.cash_settlements.findMany({
        where: search ? {
          OR: [
            { delivery_partner: { fullName: { contains: String(search) } } },
            { delivery_partner: { phone: { contains: String(search) } } },
            { razorpayId: { contains: String(search) } }
          ]
        } : {},
        include: {
          delivery_partner: {
            select: {
              fullName: true,
              phone: true,
              id: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      res.json({
        success: true,
        data: settlements
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch cash settlements',
        error: error.message
      });
    }
  }

  /**
   * Create a new settlement (manual or from webhook)
   */
  async createSettlement(req: Request, res: Response) {
    try {
      const { deliveryPartnerId, amount, razorpayId } = req.body;

      if (!deliveryPartnerId || !amount) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields'
        });
      }

      // Start transaction to update settlement and partner floating cash
      const settlement = await prisma.$transaction(async (tx) => {
        const newSettlement = await tx.cash_settlements.create({
          data: {
            deliveryPartnerId,
            amount: parseFloat(amount),
            razorpayId,
            status: 'Completed'
          }
        });

        // Update delivery partner's floating cash (it decreases as they pay it back)
        await tx.delivery_partners.update({
          where: { id: deliveryPartnerId },
          data: {
            floatingCash: {
              decrement: parseFloat(amount)
            }
          }
        });

        return newSettlement;
      });

      res.json({
        success: true,
        message: 'Settlement processed successfully',
        data: settlement
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to process settlement',
        error: error.message
      });
    }
  }
}

export default new CashSettlementController();
