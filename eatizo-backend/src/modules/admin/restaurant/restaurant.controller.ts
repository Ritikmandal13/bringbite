import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import { AppError } from '../../../middlewares/error.middleware';
import bcrypt from 'bcryptjs';

export class AdminRestaurantController {
  // Create new restaurant from admin panel
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        email,
        password,
        businessName,
        ownerName,
        phone,
        type = 'RESTAURANT',
        address,
        city,
        state,
        pincode,
        shopNo,
        floor,
        landmark,
        profileImage,
        panNumber,
        panName,
        gstNumber,
        fssaiNumber,
        fssaiExpiry,
        accountHolderName,
        accountNumber,
        ifscCode,
        accountType,
        bankName,
        latitude,
        longitude,
      } = req.body;

      // Validation
      if (!email || !password || !businessName || !ownerName || !phone || !address || !city || !pincode) {
        throw new AppError('Required fields missing: email, password, businessName, ownerName, phone, address, city, pincode', 400);
      }

      // Check if restaurant already exists
      const existingRestaurant = await prisma.restaurants.findFirst({
        where: {
          OR: [
            { email },
            { phone },
            ...(gstNumber ? [{ gstNumber }] : []),
            ...(fssaiNumber ? [{ fssaiNumber }] : []),
            ...(panNumber ? [{ panNumber }] : []),
          ].filter(Boolean),
        },
      });

      if (existingRestaurant) {
        if (existingRestaurant.email === email) {
          throw new AppError('Email already registered', 409);
        }
        if (existingRestaurant.phone === phone) {
          throw new AppError('Phone number already registered', 409);
        }
        if (gstNumber && existingRestaurant.gstNumber === gstNumber) {
          throw new AppError('GST number already registered', 409);
        }
        if (fssaiNumber && existingRestaurant.fssaiNumber === fssaiNumber) {
          throw new AppError('FSSAI number already registered', 409);
        }
        if (panNumber && existingRestaurant.panNumber === panNumber) {
          throw new AppError('PAN number already registered', 409);
        }
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create restaurant with PENDING status for approval workflow
      const restaurant = await prisma.restaurants.create({
        data: {
          email,
          password: hashedPassword,
          businessName,
          ownerName,
          phone,
          type: type as any,
          address,
          city,
          state: state || '',
          pincode,
          shopNo: shopNo || null,
          floor: floor || null,
          landmark: landmark || null,
          profileImage: profileImage || null,
          panNumber: panNumber || null,
          panName: panName || null,
          gstNumber: gstNumber || null,
          fssaiNumber: fssaiNumber || null,
          fssaiExpiry: fssaiExpiry ? new Date(fssaiExpiry) : null,
          accountHolderName: accountHolderName || null,
          accountNumber: accountNumber || null,
          ifscCode: ifscCode || null,
          accountType: accountType || null,
          bankName: bankName || null,
          latitude: latitude || null,
          longitude: longitude || null,
          status: 'PENDING', // Pending approval
          isEmailVerified: false,
          isPhoneVerified: false,
          isActive: false,
        },
        select: {
          id: true,
          email: true,
          businessName: true,
          ownerName: true,
          phone: true,
          type: true,
          status: true,
          address: true,
          city: true,
          isActive: true,
          createdAt: true,
        },
      });

      res.status(201).json({
        success: true,
        message: 'Restaurant created successfully',
        data: restaurant,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get all restaurants
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = req.query.search as string | undefined;
      const status = req.query.status as string | undefined;
      const type = req.query.type as string | undefined;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const where: any = {};

      if (search) {
        where.OR = [
          { businessName: { contains: search } },
          { email: { contains: search } },
          { phone: { contains: search } },
          { ownerName: { contains: search } },
        ];
      }

      if (status && status !== 'all') {
        where.status = status;
      }

      if (type && type !== 'all') {
        where.type = type;
      }

      const [restaurants, total] = await Promise.all([
        prisma.restaurants.findMany({
          where,
          select: {
            id: true,
            email: true,
            businessName: true,
            ownerName: true,
            phone: true,
            type: true,
            status: true,
            isActive: true,
            address: true,
            city: true,
            state: true,
            pincode: true,
            shopNo: true,
            floor: true,
            landmark: true,
            gstNumber: true,
            fssaiNumber: true,
            fssaiExpiry: true,
            fssaiImage: true,
            panNumber: true,
            panName: true,
            panImage: true,
            accountNumber: true,
            ifscCode: true,
            accountHolderName: true,
            accountType: true,
            profileImage: true,
            createdAt: true,
            isPhoneVerified: true,
            _count: {
              select: {
                menu_items: true,
                orders: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: Number(limit),
          skip: Number(offset),
        }),
        prisma.restaurants.count({ where }),
      ]);

      res.json({
        success: true,
        data: {
          restaurants,
          pagination: {
            total,
            limit: Number(limit),
            offset: Number(offset),
            hasMore: Number(offset) + restaurants.length < total,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get single restaurant
  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      const restaurant = await prisma.restaurants.findUnique({
        where: { id: id as string },
        include: {
          _count: {
            select: {
              menu_items: true,
              orders: true,
            },
          },
        },
      });

      if (!restaurant) {
        throw new AppError('Restaurant not found', 404);
      }

      res.json({
        success: true,
        data: restaurant,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update restaurant status
  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { status } = req.body;

      if (!status || !['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'].includes(status)) {
        throw new AppError('Invalid status', 400);
      }

      const restaurant = await prisma.restaurants.findUnique({
        where: { id: id as string },
      });

      if (!restaurant) {
        throw new AppError('Restaurant not found', 404);
      }

      const updated = await prisma.restaurants.update({
        where: { id: id as string },
        data: {
          status,
          isActive: status === 'APPROVED',
        },
      });

      res.json({
        success: true,
        message: `Restaurant status updated to ${status}`,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete restaurant
  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      const restaurant = await prisma.restaurants.findUnique({
        where: { id: id as string },
      });

      if (!restaurant) {
        throw new AppError('Restaurant not found', 404);
      }

      // Check for existing orders
      const orderCount = await prisma.orders.count({
        where: { restaurantId: id as string },
      });

      if (orderCount > 0) {
        throw new AppError('Cannot delete restaurant with existing orders', 400);
      }

      await prisma.restaurants.delete({
        where: { id: id as string },
      });

      res.json({
        success: true,
        message: 'Restaurant deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

export const adminRestaurantController = new AdminRestaurantController();
