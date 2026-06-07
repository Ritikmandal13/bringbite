import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import { AppError } from '../../../middlewares/error.middleware';

export class AdminPromotionsController {
  // ==================== COUPONS ====================

  // Get all coupons
  async getAllCoupons(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = req.query.search as string | undefined;
      const status = req.query.status as string | undefined;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const where: any = {};

      if (search) {
        where.code = { contains: search };
      }

      if (status && status !== 'all') {
        where.status = status;
      }

      const [coupons, total] = await Promise.all([
        prisma.coupons.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          take: Number(limit),
          skip: Number(offset),
        }),
        prisma.coupons.count({ where }),
      ]);

      res.json({
        success: true,
        data: {
          coupons,
          pagination: {
            total,
            limit: Number(limit),
            offset: Number(offset),
            hasMore: Number(offset) + coupons.length < total,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get single coupon by ID
  async getCouponById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;

      const coupon = await prisma.coupons.findUnique({
        where: { id },
      });

      if (!coupon) {
        throw new AppError('Coupon not found', 404);
      }

      res.json({
        success: true,
        data: coupon,
      });
    } catch (error) {
      next(error);
    }
  }

  // Create new coupon
  async createCoupon(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        code,
        discountType,
        discountValue,
        minOrderAmount = 0,
        maxDiscountAmount,
        expiryDate,
        status = 'active',
      } = req.body;

      // Validation
      if (!code || !discountType || discountValue === undefined) {
        throw new AppError('Code, discount type, and discount value are required', 400);
      }

      if (!['Percentage', 'Fixed'].includes(discountType)) {
        throw new AppError('Discount type must be "Percentage" or "Fixed"', 400);
      }

      if (discountValue <= 0) {
        throw new AppError('Discount value must be greater than 0', 400);
      }

      // Check for duplicate code
      const existingCoupon = await prisma.coupons.findUnique({
        where: { code: code.toUpperCase().trim() },
      });

      if (existingCoupon) {
        throw new AppError('A coupon with this code already exists', 409);
      }

      const coupon = await prisma.coupons.create({
        data: {
          code: code.toUpperCase().trim(),
          discountType,
          discountValue: Number(discountValue),
          minOrderAmount: Number(minOrderAmount),
          maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : null,
          expiryDate: expiryDate ? new Date(expiryDate) : null,
          status,
        },
      });

      res.status(201).json({
        success: true,
        message: 'Coupon created successfully',
        data: coupon,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update coupon
  async updateCoupon(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const {
        code,
        discountType,
        discountValue,
        minOrderAmount,
        maxDiscountAmount,
        expiryDate,
        status,
      } = req.body;

      // Check if coupon exists
      const existingCoupon = await prisma.coupons.findUnique({
        where: { id },
      });

      if (!existingCoupon) {
        throw new AppError('Coupon not found', 404);
      }

      // If code is being changed, check for duplicates
      if (code && code.toUpperCase().trim() !== existingCoupon.code) {
        const duplicate = await prisma.coupons.findUnique({
          where: { code: code.toUpperCase().trim() },
        });
        if (duplicate) {
          throw new AppError('A coupon with this code already exists', 409);
        }
      }

      const updateData: any = {};
      if (code !== undefined) updateData.code = code.toUpperCase().trim();
      if (discountType !== undefined) updateData.discountType = discountType;
      if (discountValue !== undefined) updateData.discountValue = Number(discountValue);
      if (minOrderAmount !== undefined) updateData.minOrderAmount = Number(minOrderAmount);
      if (maxDiscountAmount !== undefined) updateData.maxDiscountAmount = maxDiscountAmount ? Number(maxDiscountAmount) : null;
      if (expiryDate !== undefined) updateData.expiryDate = expiryDate ? new Date(expiryDate) : null;
      if (status !== undefined) updateData.status = status;

      const coupon = await prisma.coupons.update({
        where: { id },
        data: updateData,
      });

      res.json({
        success: true,
        message: 'Coupon updated successfully',
        data: coupon,
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete coupon
  async deleteCoupon(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;

      const coupon = await prisma.coupons.findUnique({
        where: { id },
      });

      if (!coupon) {
        throw new AppError('Coupon not found', 404);
      }

      await prisma.coupons.delete({
        where: { id },
      });

      res.json({
        success: true,
        message: 'Coupon deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  // ==================== CAMPAIGNS ====================

  // Get all campaigns
  async getAllCampaigns(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = req.query.search as string | undefined;
      const status = req.query.status as string | undefined;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const where: any = {};

      if (search) {
        where.title = { contains: search };
      }

      if (status && status !== 'all') {
        where.status = status;
      }

      const [campaigns, total] = await Promise.all([
        prisma.campaigns.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          take: Number(limit),
          skip: Number(offset),
        }),
        prisma.campaigns.count({ where }),
      ]);

      res.json({
        success: true,
        data: {
          campaigns,
          pagination: {
            total,
            limit: Number(limit),
            offset: Number(offset),
            hasMore: Number(offset) + campaigns.length < total,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get single campaign by ID
  async getCampaignById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;

      const campaign = await prisma.campaigns.findUnique({
        where: { id },
      });

      if (!campaign) {
        throw new AppError('Campaign not found', 404);
      }

      res.json({
        success: true,
        data: campaign,
      });
    } catch (error) {
      next(error);
    }
  }

  // Create new campaign
  async createCampaign(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        title,
        banner,
        activeZones,
        duration,
        status = 'active',
      } = req.body;

      // Validation
      if (!title || !activeZones || !duration) {
        throw new AppError('Title, active zones, and duration are required', 400);
      }

      const campaign = await prisma.campaigns.create({
        data: {
          title: title.trim(),
          banner: banner || '',
          activeZones,
          duration,
          status,
        },
      });

      res.status(201).json({
        success: true,
        message: 'Campaign created successfully',
        data: campaign,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update campaign
  async updateCampaign(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const {
        title,
        banner,
        activeZones,
        duration,
        status,
      } = req.body;

      // Check if campaign exists
      const existingCampaign = await prisma.campaigns.findUnique({
        where: { id },
      });

      if (!existingCampaign) {
        throw new AppError('Campaign not found', 404);
      }

      const updateData: any = {};
      if (title !== undefined) updateData.title = title.trim();
      if (banner !== undefined) updateData.banner = banner;
      if (activeZones !== undefined) updateData.activeZones = activeZones;
      if (duration !== undefined) updateData.duration = duration;
      if (status !== undefined) updateData.status = status;

      const campaign = await prisma.campaigns.update({
        where: { id },
        data: updateData,
      });

      res.json({
        success: true,
        message: 'Campaign updated successfully',
        data: campaign,
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete campaign
  async deleteCampaign(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;

      const campaign = await prisma.campaigns.findUnique({
        where: { id },
      });

      if (!campaign) {
        throw new AppError('Campaign not found', 404);
      }

      await prisma.campaigns.delete({
        where: { id },
      });

      res.json({
        success: true,
        message: 'Campaign deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  // Toggle coupon status
  async toggleCouponStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;

      const coupon = await prisma.coupons.findUnique({
        where: { id },
      });

      if (!coupon) {
        throw new AppError('Coupon not found', 404);
      }

      const newStatus = coupon.status === 'active' ? 'expired' : 'active';

      const updated = await prisma.coupons.update({
        where: { id },
        data: { status: newStatus },
      });

      res.json({
        success: true,
        message: `Coupon ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  // Toggle campaign status
  async toggleCampaignStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;

      const campaign = await prisma.campaigns.findUnique({
        where: { id },
      });

      if (!campaign) {
        throw new AppError('Campaign not found', 404);
      }

      const newStatus = campaign.status === 'active' ? 'paused' : 'active';

      const updated = await prisma.campaigns.update({
        where: { id },
        data: { status: newStatus },
      });

      res.json({
        success: true,
        message: `Campaign ${newStatus === 'active' ? 'activated' : 'paused'} successfully`,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const adminPromotionsController = new AdminPromotionsController();
