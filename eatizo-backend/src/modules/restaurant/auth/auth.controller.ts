import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../../config/database';
import { config } from '../../../config/env';
import { AppError } from '../../../middlewares/error.middleware';

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        email,
        password,
        businessName,
        ownerName,
        phone,
        primaryContact,
        type,
        address,
        city,
        state,
        pincode,
        shopNo,
        floor,
        landmark,
        gstNumber,
        fssaiNumber,
        fssaiExpiry,
        panNumber,
        panName,
        accountHolderName,
        accountNumber,
        bankName,
        ifscCode,
        accountType,
        latitude,
        longitude,
      } = req.body;

      // Files from multer (upload.fields)
      const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
      const profileImage = files?.profileImage?.[0] ? `/uploads/${files.profileImage[0].filename}` : null;
      const panImage = files?.panImage?.[0] ? `/uploads/${files.panImage[0].filename}` : null;
      const fssaiImage = files?.fssaiImage?.[0] ? `/uploads/${files.fssaiImage[0].filename}` : null;

      // Check if restaurant already exists
      const existingRestaurant = await prisma.restaurants.findFirst({
        where: {
          OR: [
            { email },
            { phone },
            ...(gstNumber ? [{ gstNumber }] : []),
            ...(fssaiNumber ? [{ fssaiNumber }] : []),
            ...(panNumber ? [{ panNumber }] : []),
          ],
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

      // Create restaurant with PENDING status for admin approval
      const restaurant = await (prisma.restaurants as any).create({
        data: {
          email,
          password: hashedPassword,
          businessName,
          ownerName,
          phone,
          primaryContact: (primaryContact as string) || null,
          profileImage: profileImage || null,
          type: type || 'RESTAURANT',
          address,
          city,
          state,
          pincode,
          shopNo: shopNo || null,
          floor: floor || null,
          landmark: landmark || null,
          gstNumber: gstNumber || null,
          fssaiNumber: fssaiNumber || null,
          fssaiExpiry: fssaiExpiry ? new Date(fssaiExpiry) : null,
          fssaiImage: fssaiImage || null,
          panNumber: panNumber || null,
          panName: panName || null,
          panImage: panImage || null,
          accountHolderName: accountHolderName || null,
          accountNumber: accountNumber || null,
          bankName: bankName || null,
          ifscCode: ifscCode || null,
          accountType: accountType || null,
          latitude: latitude || null,
          longitude: longitude || null,
          status: 'PENDING',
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
          isEmailVerified: true,
          createdAt: true,
        },
      });

      // Generate JWT token
      const token = jwt.sign(
        {
          id: restaurant.id,
          email: restaurant.email,
          role: 'RESTAURANT',
          type: restaurant.type,
        },
        config.jwtSecret,
        { expiresIn: config.jwtExpire }
      );

      res.status(201).json({
        status: 'success',
        message: 'Restaurant registered successfully. Your account is pending admin approval.',
        data: {
          restaurant,
          token,
        },
      });
    } catch (error) {
      console.error('Registration Error:', error);
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;

      // Find restaurant
      const restaurant = await prisma.restaurants.findUnique({
        where: { email },
      });

      if (!restaurant) {
        throw new AppError('Invalid email or password', 401);
      }

      // Check restaurant status
      if (restaurant.status === 'PENDING') {
        throw new AppError('Your account is pending admin approval. Please wait for approval.', 403);
      }
      if (restaurant.status === 'REJECTED') {
        throw new AppError('Your account has been rejected. Please contact support.', 403);
      }
      if (!restaurant.isActive || restaurant.status === 'SUSPENDED') {
        throw new AppError('Account is suspended. Please contact support', 403);
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, restaurant.password);

      if (!isPasswordValid) {
        throw new AppError('Invalid email or password', 401);
      }

      // Generate JWT token
      const token = jwt.sign(
        {
          id: restaurant.id,
          email: restaurant.email,
          role: 'RESTAURANT',
          type: restaurant.type,
        },
        config.jwtSecret,
        { expiresIn: config.jwtExpire }
      );

      // Return restaurant data without password
      const { password: _, ...restaurantData } = restaurant;

      res.status(200).json({
        status: 'success',
        message: 'Login successful',
        data: {
          restaurant: restaurantData,
          token,
        },
      });
    } catch (error) {
      console.error('Login Error:', error);
      next(error);
    }
  }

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
          latitude: true,
          longitude: true,
          gstNumber: true,
          fssaiNumber: true,
          panNumber: true,
          status: true,
          isEmailVerified: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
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
}

export default new AuthController();
