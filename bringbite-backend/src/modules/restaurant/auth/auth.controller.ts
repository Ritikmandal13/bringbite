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
        type,
        address,
        city,
        state,
        pincode,
        gstNumber,
        fssaiNumber,
        panNumber,
        latitude,
        longitude,
      } = req.body;

      // Check if restaurant already exists
      const existingRestaurant = await prisma.restaurant.findFirst({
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

      // Create restaurant
      const restaurant = await prisma.restaurant.create({
        data: {
          email,
          password: hashedPassword,
          businessName,
          ownerName,
          phone,
          type,
          address,
          city,
          state,
          pincode,
          gstNumber: gstNumber || null,
          fssaiNumber: fssaiNumber || null,
          panNumber: panNumber || null,
          latitude: latitude || null,
          longitude: longitude || null,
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
        message: 'Restaurant registered successfully',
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
      const restaurant = await prisma.restaurant.findUnique({
        where: { email },
      });

      if (!restaurant) {
        throw new AppError('Invalid email or password', 401);
      }

      // Check if restaurant is active
      if (!restaurant.isActive) {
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

      const restaurant = await prisma.restaurant.findUnique({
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
