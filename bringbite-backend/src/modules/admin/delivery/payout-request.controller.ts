import { Request, Response } from 'express';
import prisma from '../../../config/database';

class PayoutRequestController {
  /**
   * Get payout requests with status filtering
   */
  async getPayoutRequests(req: Request, res: Response) {
    try {
      const status = req.query.status as string;
      const search = req.query.search as string;

      const requests = await prisma.payoutRequest.findMany({
        where: {
          AND: [
            status ? { status: status as any } : {},
            search ? {
              OR: [
                { delivery_partner: { fullName: { contains: String(search) } } },
                { delivery_partner: { phone: { contains: String(search) } } }
              ]
            } : {}
          ]
        },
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
        data: requests
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch payout requests',
        error: error.message
      });
    }
  }

  /**
   * Update payout request status (Approve/Reject)
   */
  async updatePayoutStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status, remarks } = req.body; // status: APPROVED, REJECTED, COMPLETED

      if (!['APPROVED', 'REJECTED', 'COMPLETED'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status'
        });
      }

      const updatedRequest = await prisma.payoutRequest.update({
        where: { id: id as string },
        data: {
          status: status as any,
          remarks,
          processedAt: new Date()
        }
      });

      res.json({
        success: true,
        message: `Payout request ${status.toLowerCase()} successfully`,
        data: updatedRequest
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to update payout request',
        error: error.message
      });
    }
  }
}

export default new PayoutRequestController();
