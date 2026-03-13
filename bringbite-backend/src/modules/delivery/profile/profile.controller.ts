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

      const partner = await prisma.deliveryPartner.findUnique({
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
        const phoneExists = await prisma.deliveryPartner.findFirst({
          where: { phone, NOT: { id: partnerId } },
        });
        if (phoneExists) throw new AppError('Phone number already in use', 409);
      }

      const updated = await prisma.deliveryPartner.update({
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

      const partner = await prisma.deliveryPartner.findUnique({
        where: { id: partnerId },
        select: { id: true, isAvailable: true, status: true },
      });
      if (!partner) throw new AppError('Partner not found', 404);
      if (partner.status !== 'APPROVED') throw new AppError('Account not approved yet. Cannot go online.', 403);

      // Can't go offline if has active order
      if (partner.isAvailable) {
        const activeOrder = await prisma.order.findFirst({
          where: {
            deliveryPartnerId: partnerId,
            deliveryStatus: { in: ['ASSIGNED', 'PICKED_UP'] },
          },
        });
        if (activeOrder) throw new AppError('Complete your active delivery before going offline', 400);
      }

      const updated = await prisma.deliveryPartner.update({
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
        prisma.deliveryPartner.update({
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
}

export default new DeliveryProfileController();
