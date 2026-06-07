import { Request, Response, NextFunction } from 'express';
import { body } from 'express-validator';
import { validationResult } from 'express-validator';
import prisma from '../../../config/database';
import { AppError } from '../../../middlewares/error.middleware';

export class DeliveryProfileController {

  // ─── GET FULL PROFILE ──────────────────────────────────────────────────────
  async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const partner = await prisma.delivery_partners.findUnique({
        where: { id: partnerId },
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          avatar: true,
          vehicleType: true,
          vehicleNumber: true,
          aadharNumber: true,
          panNumber: true,
          isAvailable: true,
          isVerified: true,
          isActive: true,
          status: true,
          currentLatitude: true,
          currentLongitude: true,
          lastLocationAt: true,
          totalDeliveries: true,
          totalEarnings: true,
          floatingCash: true,
          cashLimit: true,
          rating: true,
          totalRatings: true,
          bankName: true,
          accountNumber: true,
          ifscCode: true,
          accountHolderName: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (!partner) throw new AppError('Partner not found', 404);

      res.status(200).json({
        status: 'success',
        data: { partner },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── UPDATE PROFILE ────────────────────────────────────────────────────────
  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const partnerId = req.user?.id;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const { fullName, phone, vehicleType, vehicleNumber } = req.body;

      // Check phone uniqueness if being changed
      if (phone) {
        const phoneExists = await prisma.delivery_partners.findFirst({
          where: { phone, NOT: { id: partnerId } },
        });
        if (phoneExists) throw new AppError('Phone number already in use', 409);
      }

      const updated = await prisma.delivery_partners.update({
        where: { id: partnerId },
        data: {
          ...(fullName && { fullName }),
          ...(phone && { phone }),
          ...(vehicleType && { vehicleType }),
          ...(vehicleNumber !== undefined && { vehicleNumber }),
        },
        select: {
          id: true,
          fullName: true,
          phone: true,
          vehicleType: true,
          vehicleNumber: true,
          updatedAt: true,
        },
      });

      res.status(200).json({
        status: 'success',
        message: 'Profile updated successfully',
        data: { partner: updated },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── TOGGLE AVAILABILITY (Online / Offline) ────────────────────────────────
  async toggleAvailability(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const partner = await prisma.delivery_partners.findUnique({
        where: { id: partnerId },
        select: { id: true, isAvailable: true, status: true },
      });
      if (!partner) throw new AppError('Partner not found', 404);
      
      console.log(`Toggle Availability - ID: ${partnerId}, Status: ${partner.status}`);
      
      if (partner.status !== 'APPROVED') throw new AppError('Account not approved yet. Cannot go online.', 403);

      // Can't go offline if has active order
      if (partner.isAvailable) {
        const activeOrder = await prisma.orders.findFirst({
          where: {
            deliveryPartnerId: partnerId,
            deliveryStatus: { in: ['ASSIGNED', 'PICKED_UP'] },
          },
        });
        if (activeOrder) throw new AppError('Complete your active delivery before going offline', 400);
      }

      const updated = await prisma.delivery_partners.update({
        where: { id: partnerId },
        data: { isAvailable: !partner.isAvailable },
        select: { id: true, isAvailable: true, updatedAt: true },
      });

      res.status(200).json({
        status: 'success',
        message: updated.isAvailable ? 'You are now ONLINE' : 'You are now OFFLINE',
        data: { isAvailable: updated.isAvailable },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── UPDATE LIVE LOCATION ──────────────────────────────────────────────────
  // Called every ~30 seconds from the app (via HTTP or WebSocket)
  async updateLocation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const partnerId = req.user?.id;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const { latitude, longitude, orderId } = req.body;

      const now = new Date();

      // Update partner's current location + log it
      await prisma.$transaction([
        prisma.delivery_partners.update({
          where: { id: partnerId },
          data: {
            currentLatitude: latitude,
            currentLongitude: longitude,
            lastLocationAt: now,
          },
        }),
        prisma.deliveryLocationLog.create({
          data: {
            deliveryPartnerId: partnerId,
            orderId: orderId || null,
            latitude,
            longitude,
            recordedAt: now,
          },
        }),
      ]);

      res.status(200).json({
        status: 'success',
        message: 'Location updated',
        data: { latitude, longitude, updatedAt: now },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── GET LOCATION HISTORY (for an order) ──────────────────────────────────
  async getLocationHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      const orderId = req.params.orderId as string;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const logs = await prisma.deliveryLocationLog.findMany({
        where: {
          deliveryPartnerId: partnerId,
          orderId: orderId,
        },
        select: {
          latitude: true,
          longitude: true,
          recordedAt: true,
        },
        orderBy: { recordedAt: 'asc' },
      });

      res.status(200).json({
        status: 'success',
        data: { logs, count: logs.length },
      });
    } catch (error) {
      next(error);
    }
  }
  // ─── GET PERFORMANCE STATS ────────────────────────────────────────────────
  // Full performance dashboard data
  async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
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
          createdAt: true,
        },
      });
      if (!partner) throw new AppError('Partner not found', 404);

      // ── Completion Rate: DELIVERED / (DELIVERED + FAILED) ──
      const [deliveredCount, failedCount] = await prisma.$transaction([
        prisma.orders.count({
          where: { deliveryPartnerId: partnerId, deliveryStatus: 'DELIVERED' },
        }),
        prisma.orders.count({
          where: { deliveryPartnerId: partnerId, deliveryStatus: 'FAILED' },
        }),
      ]);
      const totalAttempted = deliveredCount + failedCount;
      const completionRate = totalAttempted > 0
        ? parseFloat(((deliveredCount / totalAttempted) * 100).toFixed(1))
        : 100;

      // ── Last 7 Days: daily delivery counts ──
      const last7Days: { date: string; day: string; count: number }[] = [];
      for (let i = 6; i >= 0; i--) {
        const dayStart = new Date();
        dayStart.setDate(dayStart.getDate() - i);
        dayStart.setHours(0, 0, 0, 0);

        const dayEnd = new Date(dayStart);
        dayEnd.setHours(23, 59, 59, 999);

        const count = await prisma.orders.count({
          where: {
            deliveryPartnerId: partnerId,
            deliveryStatus: 'DELIVERED',
            deliveredAt: { gte: dayStart, lte: dayEnd },
          },
        });

        last7Days.push({
          date: dayStart.toISOString().split('T')[0],
          day: i === 0
            ? 'Today'
            : dayStart.toLocaleDateString('en-IN', { weekday: 'short' }),
          count,
        });
      }

      // ── This week's deliveries ──
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      weekStart.setHours(0, 0, 0, 0);
      const weekDeliveries = await prisma.orders.count({
        where: {
          deliveryPartnerId: partnerId,
          deliveryStatus: 'DELIVERED',
          deliveredAt: { gte: weekStart },
        },
      });

      // ── Avg earning per delivery ──
      const avgPerDelivery = partner.totalDeliveries > 0
        ? Math.round(partner.totalEarnings / partner.totalDeliveries)
        : 0;

      // ── Tier calculation based on total deliveries ──
      let tier = 'Bronze';
      let tierProgress = 0;
      let tierTarget = 50;
      let nextTier = 'Silver';

      if (partner.totalDeliveries >= 500) {
        tier = 'Platinum';
        tierProgress = 100;
        tierTarget = 500;
        nextTier = 'Platinum';
      } else if (partner.totalDeliveries >= 200) {
        tier = 'Gold';
        tierProgress = Math.round(((partner.totalDeliveries - 200) / 300) * 100);
        tierTarget = 500;
        nextTier = 'Platinum';
      } else if (partner.totalDeliveries >= 50) {
        tier = 'Silver';
        tierProgress = Math.round(((partner.totalDeliveries - 50) / 150) * 100);
        tierTarget = 200;
        nextTier = 'Gold';
      } else {
        tier = 'Bronze';
        tierProgress = Math.round((partner.totalDeliveries / 50) * 100);
        tierTarget = 50;
        nextTier = 'Silver';
      }

      res.status(200).json({
        status: 'success',
        data: {
          overview: {
            totalDeliveries: partner.totalDeliveries,
            totalEarnings: partner.totalEarnings,
            rating: partner.rating,
            totalRatings: partner.totalRatings,
            avgPerDelivery,
            memberSince: partner.createdAt,
          },
          performance: {
            completionRate,
            deliveredCount,
            failedCount,
            weekDeliveries,
          },
          tier: {
            current: tier,
            next: nextTier,
            progress: tierProgress,
            target: tierTarget,
            current_count: partner.totalDeliveries,
          },
          chart: {
            last7Days,
            weekTotal: last7Days.reduce((sum, d) => sum + d.count, 0),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new DeliveryProfileController();

