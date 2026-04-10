import { Request, Response } from 'express';
import prisma from '../../../config/database';

class WalletController {
  /**
   * Get all delivery boy wallets with aggregated data
   */
  async getAllWallets(req: Request, res: Response) {
    try {
      const { search } = req.query;

      const partners = await prisma.delivery_partners.findMany({
        where: search ? {
          OR: [
            { fullName: { contains: String(search) } },
            { phone: { contains: String(search) } }
          ]
        } : {},
        include: {
          delivery_earnings: {
            where: { status: 'SETTLED' }
          },
          payout_requests: {
            where: { status: 'COMPLETED' }
          }
        }
      });

      const wallets = partners.map(partner => {
        const totalEarning = partner.delivery_earnings.reduce((sum, e) => sum + e.totalAmount, 0);
        const totalBonus = partner.delivery_earnings.reduce((sum, e) => sum + e.bonusAmount, 0);
        const totalWithdrawal = partner.payout_requests.reduce((sum, p) => sum + p.amount, 0);
        
        // Pocket balance is earnings that are not yet withdrawn
        const pocketBalance = totalEarning - totalWithdrawal;

        return {
          id: partner.id,
          name: partner.fullName,
          deliveryId: partner.id.slice(0, 8).toUpperCase(),
          remainingCashLimit: partner.cashLimit - partner.floatingCash,
          pocketBalance: Math.max(0, pocketBalance),
          cashCollected: partner.floatingCash,
          totalEarning,
          bonus: totalBonus,
          totalWithdrawal,
          cashInHand: partner.floatingCash
        };
      });

      res.json({
        success: true,
        data: wallets
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch wallets',
        error: error.message
      });
    }
  }
}

export default new WalletController();
