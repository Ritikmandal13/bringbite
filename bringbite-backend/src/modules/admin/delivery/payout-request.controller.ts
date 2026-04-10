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

      const requests = await prisma.payout_requests.findMany({
        where: {
          AND: [
            status ? { status: status as any } : {},
            search ? {
              OR: [
                { delivery_partners: { fullName: { contains: String(search) } } },
                { delivery_partners: { phone: { contains: String(search) } } }
              ]
            } : {}
          ]
        },
        include: {
          delivery_partners: {
            select: {
              fullName: true,
              phone: true,
              id: true
            }
          }
        },
        orderBy: {
          requestedAt: 'desc'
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

      const updatedRequest = await prisma.payout_requests.update({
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
