import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import { AppError } from '../../../middlewares/error.middleware';

export class SettingsController {
  // Get bank details
  async getBankDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;

      if (!restaurantId) {
        throw new AppError('Authentication required', 401);
      }

      const restaurant = await prisma.restaurants.findUnique({
        where: { id: restaurantId },
        select: {
          bankName: true,
          accountNumber: true,
          ifscCode: true,
          accountHolderName: true,
        },
      });

      if (!restaurant) {
        throw new AppError('Restaurant not found', 404);
      }

      res.status(200).json({
        status: 'success',
        data: { bankDetails: restaurant },
      });
    } catch (error) {
      next(error);
    }
  }

  // Update bank details
  async updateBankDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const { bankName, accountNumber, ifscCode, accountHolderName } = req.body;

      if (!restaurantId) {
        throw new AppError('Authentication required', 401);
      }

      const restaurant = await prisma.restaurants.update({
        where: { id: restaurantId },
        data: {
          bankName,
          accountNumber,
          ifscCode,
          accountHolderName,
        },
        select: {
          bankName: true,
          accountNumber: true,
          ifscCode: true,
          accountHolderName: true,
        },
      });

      res.status(200).json({
        status: 'success',
        message: 'Bank details updated successfully',
        data: { bankDetails: restaurant },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get profile
  async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;

      if (!restaurantId) {
        throw new AppError('Authentication required', 401);
      }

      const restaurant = await prisma.restaurants.findUnique({
        where: { id: restaurantId },
        select: {
          id: true,
          email: true,
          businessName: true,
          ownerName: true,
          phone: true,
          type: true,
          address: true,
          city: true,
          state: true,
          pincode: true,
          gstNumber: true,
          fssaiNumber: true,
          panNumber: true,
          status: true,
          isActive: true,
        },
      });

      if (!restaurant) {
        throw new AppError('Restaurant not found', 404);
      }

      res.status(200).json({
        status: 'success',
        data: { restaurant },
      });
    } catch (error) {
      next(error);
    }
  }

  // Update profile
  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const { businessName, ownerName, phone, address, city, state, pincode } = req.body;

      if (!restaurantId) {
        throw new AppError('Authentication required', 401);
      }

      const restaurant = await prisma.restaurants.update({
        where: { id: restaurantId },
        data: {
          businessName,
          ownerName,
          phone,
          address,
          city,
          state,
          pincode,
        },
      });

      res.status(200).json({
        status: 'success',
        message: 'Profile updated successfully',
        data: { restaurant },
      });
    } catch (error) {
      next(error);
    }
  }

  // Toggle restaurant status (open/closed)
  async toggleStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;

      if (!restaurantId) {
        throw new AppError('Authentication required', 401);
      }

      const restaurant = await prisma.restaurants.findUnique({
        where: { id: restaurantId },
      });

      if (!restaurant) {
        throw new AppError('Restaurant not found', 404);
      }

      const updated = await prisma.restaurants.update({
        where: { id: restaurantId },
        data: {
          isActive: !restaurant.isActive,
        },
      });

      res.status(200).json({
        status: 'success',
        message: `Restaurant ${updated.isActive ? 'opened' : 'closed'} successfully`,
        data: { isActive: updated.isActive },
      });
    } catch (error) {
      next(error);
    }
  }

  // Placeholder methods
  async getGeneralSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(501).json({ message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  }

  async updateGeneralSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(501).json({ message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  }

  async getOperationsSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(501).json({ message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  }

  async updateOperationsSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(501).json({ message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  }

  async getBusinessSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(501).json({ message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  }

  async updateBusinessSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(501).json({ message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  }
}

export default new SettingsController();
