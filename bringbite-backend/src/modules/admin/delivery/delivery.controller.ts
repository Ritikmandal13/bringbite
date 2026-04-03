import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import { AppError } from '../../../middlewares/error.middleware';

export class AdminDeliveryController {
  // Get filter options (unique zones, job types, vehicle types)
  async getFilterOptions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const status = req.query.status as string || 'PENDING';

      const partners = await prisma.delivery_partners.findMany({
        where: { status: status as any },
        select: {
          zone: true,
          jobType: true,
          vehicleType: true
        }
      });

      const zones = Array.from(new Set(partners.map(p => p.zone).filter(Boolean)));
      const jobTypes = Array.from(new Set(partners.map(p => p.jobType).filter(Boolean)));
      const vehicleTypes = Array.from(new Set(partners.map(p => p.vehicleType).filter(Boolean)));

      res.json({
        success: true,
        data: {
          zones,
          jobTypes,
          vehicleTypes
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get all pending delivery partner requests
  async getPendingRequests(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = req.query.search as string | undefined;
      const zone = req.query.zone as string | undefined;
      const jobType = req.query.jobType as string | undefined;
      const vehicleType = req.query.vehicleType as string | undefined;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const where: any = {
        status: 'PENDING'
      };

      // Search by name, email, or phone
      if (search) {
        where.OR = [
          { fullName: { contains: search } },
          { email: { contains: search } },
          { phone: { contains: search } }
        ];
      }

      // Filter by zone
      if (zone && zone !== 'all') {
        where.zone = zone;
      }

      // Filter by job type
      if (jobType && jobType !== 'all') {
        where.jobType = jobType;
      }

      // Filter by vehicle type
      if (vehicleType && vehicleType !== 'all') {
        where.vehicleType = vehicleType;
      }

      const [requests, total] = await Promise.all([
        prisma.delivery_partners.findMany({
          where,
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            avatar: true,
            address: true,
            city: true,
            state: true,
            pincode: true,
            zone: true,
            aadharNumber: true,
            panNumber: true,
            drivingLicenseNumber: true,
            vehicleType: true,
            vehicleNumber: true,
            vehicleBrand: true,
            vehicleModel: true,
            jobType: true,
            signupMethod: true,
            phoneVerified: true,
            status: true,
            createdAt: true
          },
          orderBy: { createdAt: 'desc' },
          take: Number(limit),
          skip: Number(offset)
        }),
        prisma.delivery_partners.count({ where })
      ]);

      res.json({
        success: true,
        data: {
          requests,
          pagination: {
            total,
            limit: Number(limit),
            offset: Number(offset),
            hasMore: Number(offset) + requests.length < total
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get all approved delivery partners
  async getApprovedPartners(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = req.query.search as string | undefined;
      const zone = req.query.zone as string | undefined;
      const jobType = req.query.jobType as string | undefined;
      const vehicleType = req.query.vehicleType as string | undefined;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const where: any = {
        status: 'APPROVED'
      };

      if (search) {
        where.OR = [
          { fullName: { contains: search as string } },
          { email: { contains: search as string } },
          { phone: { contains: search as string } }
        ];
      }

      // Filter by zone
      if (zone && zone !== 'all') {
        where.zone = zone;
      }

      // Filter by job type
      if (jobType && jobType !== 'all') {
        where.jobType = jobType;
      }

      // Filter by vehicle type
      if (vehicleType && vehicleType !== 'all') {
        where.vehicleType = vehicleType;
      }

      const [partners, total] = await Promise.all([
        prisma.delivery_partners.findMany({
          where,
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            avatar: true,
            zone: true,
            city: true,
            vehicleType: true,
            isAvailable: true,
            totalDeliveries: true,
            totalEarnings: true,
            rating: true,
            totalRatings: true,
            createdAt: true
          },
          orderBy: { createdAt: 'desc' },
          take: Number(limit),
          skip: Number(offset)
        }),
        prisma.delivery_partners.count({ where })
      ]);

      res.json({
        success: true,
        data: {
          partners,
          pagination: {
            total,
            limit: Number(limit),
            offset: Number(offset),
            hasMore: Number(offset) + partners.length < total
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get denied delivery partners
  async getDeniedPartners(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = req.query.search as string | undefined;
      const zone = req.query.zone as string | undefined;
      const jobType = req.query.jobType as string | undefined;
      const vehicleType = req.query.vehicleType as string | undefined;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const where: any = {
        status: 'REJECTED'
      };

      if (search) {
        where.OR = [
          { fullName: { contains: search as string } },
          { email: { contains: search as string } },
          { phone: { contains: search as string } }
        ];
      }

      // Filter by zone
      if (zone && zone !== 'all') {
        where.zone = zone;
      }

      // Filter by job type
      if (jobType && jobType !== 'all') {
        where.jobType = jobType;
      }

      // Filter by vehicle type
      if (vehicleType && vehicleType !== 'all') {
        where.vehicleType = vehicleType;
      }

      const [partners, total] = await Promise.all([
        prisma.delivery_partners.findMany({
          where,
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            zone: true,
            city: true,
            vehicleType: true,
            status: true,
            createdAt: true
          },
          orderBy: { createdAt: 'desc' },
          take: Number(limit),
          skip: Number(offset)
        }),
        prisma.delivery_partners.count({ where })
      ]);

      res.json({
        success: true,
        data: {
          partners,
          pagination: {
            total,
            limit: Number(limit),
            offset: Number(offset),
            hasMore: Number(offset) + partners.length < total
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get single delivery partner details
  async getPartnerDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;

      const partner = await prisma.delivery_partners.findUnique({
        where: { id },
        include: {
          delivery_earnings: {
            take: 10,
            orderBy: { createdAt: 'desc' }
          },
          orders: {
            take: 10,
            orderBy: { createdAt: 'desc' },
            select: {
              id: true,
              orderNumber: true,
              totalAmount: true,
              status: true,
              deliveryStatus: true,
              createdAt: true
            }
          }
        }
      });

      if (!partner) {
        throw new AppError('Delivery partner not found', 404);
      }

      res.json({
        success: true,
        data: partner
      });
    } catch (error) {
      next(error);
    }
  }

  // Approve delivery partner
  async approvePartner(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;

      const partner = await prisma.delivery_partners.findUnique({
        where: { id }
      });

      if (!partner) {
        throw new AppError('Delivery partner not found', 404);
      }

      if (partner.status !== 'PENDING') {
        throw new AppError('Only pending requests can be approved', 400);
      }

      const updated = await prisma.delivery_partners.update({
        where: { id },
        data: {
          status: 'APPROVED',
          isVerified: true,
          isActive: true
        }
      });

      // TODO: Send approval notification/email to delivery partner

      res.json({
        success: true,
        message: `${updated.fullName} has been approved as delivery partner`,
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }

  // Reject delivery partner
  async rejectPartner(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const { reason } = req.body;

      const partner = await prisma.delivery_partners.findUnique({
        where: { id }
      });

      if (!partner) {
        throw new AppError('Delivery partner not found', 404);
      }

      if (partner.status !== 'PENDING') {
        throw new AppError('Only pending requests can be rejected', 400);
      }

      const updated = await prisma.delivery_partners.update({
        where: { id },
        data: {
          status: 'REJECTED',
          isActive: false
        }
      });

      // TODO: Send rejection notification/email with reason

      res.json({
        success: true,
        message: `${updated.fullName}'s application has been rejected`,
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }

  // Suspend delivery partner
  async suspendPartner(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const { reason } = req.body;

      const partner = await prisma.delivery_partners.findUnique({
        where: { id }
      });

      if (!partner) {
        throw new AppError('Delivery partner not found', 404);
      }

      const updated = await prisma.delivery_partners.update({
        where: { id },
        data: {
          status: 'SUSPENDED',
          isActive: false,
          isAvailable: false
        }
      });

      // TODO: Send suspension notification

      res.json({
        success: true,
        message: `${updated.fullName} has been suspended`,
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete delivery partner
  async deletePartner(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;

      const partner = await prisma.delivery_partners.findUnique({
        where: { id }
      });

      if (!partner) {
        throw new AppError('Delivery partner not found', 404);
      }

      // Check if partner has active orders
      const activeOrders = await prisma.orders.count({
        where: {
          deliveryPartnerId: id,
          deliveryStatus: { in: ['ASSIGNED', 'PICKED_UP'] }
        }
      });

      if (activeOrders > 0) {
        throw new AppError('Cannot delete partner with active orders', 400);
      }

      await prisma.delivery_partners.delete({
        where: { id }
      });

      res.json({
        success: true,
        message: `${partner.fullName} has been deleted`
      });
    } catch (error) {
      next(error);
    }
  }
}

export const adminDeliveryController = new AdminDeliveryController();

