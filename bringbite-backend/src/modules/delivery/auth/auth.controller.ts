import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import prisma from '../../../config/database';
import { config } from '../../../config/env';
import { AppError } from '../../../middlewares/error.middleware';

export class DeliveryAuthController {
  // ─── REGISTER ─────────────────────────────────────────────────────────────
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log('Registration Validation Errors:', JSON.stringify(errors.array(), null, 2));
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const {
        email,
        password,
        fullName,
        phone,
        vehicleType,
        vehicleNumber,
        aadharNumber,
        panNumber,
      } = req.body;

      // Check duplicate email or phone
      const existing = await prisma.deliveryPartner.findFirst({
        where: {
          OR: [
            { email },
            { phone },
            ...(aadharNumber ? [{ aadharNumber }] : []),
            ...(panNumber ? [{ panNumber }] : []),
          ],
        },
      });

      if (existing) {
        if (existing.email === email) throw new AppError('Email already registered', 409);
        if (existing.phone === phone) throw new AppError('Phone already registered', 409);
        if (aadharNumber && existing.aadharNumber === aadharNumber)
          throw new AppError('Aadhar number already registered', 409);
        if (panNumber && existing.panNumber === panNumber)
          throw new AppError('PAN number already registered', 409);
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create delivery partner
      const partner = await prisma.deliveryPartner.create({
        data: {
          email,
          password: hashedPassword,
          fullName,
          phone,
          vehicleType: vehicleType || 'BIKE',
          vehicleNumber: vehicleNumber || null,
          aadharNumber: aadharNumber || null,
          panNumber: panNumber || null,
        },
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          vehicleType: true,
          vehicleNumber: true,
          status: true,
          isAvailable: true,
          isVerified: true,
          createdAt: true,
        },
      });

      // Generate JWT
      const token = jwt.sign(
        { id: partner.id, email: partner.email, role: 'DELIVERY' },
        config.jwtSecret,
        { expiresIn: config.jwtExpire }
      );

      res.status(201).json({
        status: 'success',
        message: 'Registration successful. Await admin verification.',
        data: { partner, token },
      });
    } catch (error: any) {
      console.error('Registration Error:', error);
      next(error);
    }
  }

  // ─── LOGIN ─────────────────────────────────────────────────────────────────
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const { email, password } = req.body;

      // Find partner
      const partner = await prisma.deliveryPartner.findUnique({ where: { email } });

      if (!partner) throw new AppError('Invalid email or password', 401);
      if (!partner.isActive) throw new AppError('Account suspended. Contact support.', 403);
      if (partner.status === 'REJECTED')
        throw new AppError('Your application has been rejected. Contact support.', 403);

      // Verify password
      const isValid = await bcrypt.compare(password, partner.password);
      if (!isValid) throw new AppError('Invalid email or password', 401);

      // Generate JWT
      const token = jwt.sign(
        { id: partner.id, email: partner.email, role: 'DELIVERY' },
        config.jwtSecret,
        { expiresIn: config.jwtExpire }
      );

      const { password: _, ...partnerData } = partner;

      res.status(200).json({
        status: 'success',
        message: 'Login successful',
        data: { partner: partnerData, token },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── GET MY PROFILE ────────────────────────────────────────────────────────
  async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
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
          currentLatitude: true,
          currentLongitude: true,
          lastLocationAt: true,
          isAvailable: true,
          isVerified: true,
          isActive: true,
          status: true,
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

  // ─── UPDATE BANK DETAILS ───────────────────────────────────────────────────
  async updateBankDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const partnerId = req.user?.id;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const { bankName, accountNumber, ifscCode, accountHolderName } = req.body;

      const updated = await prisma.deliveryPartner.update({
        where: { id: partnerId },
        data: { bankName, accountNumber, ifscCode, accountHolderName },
        select: {
          id: true,
          bankName: true,
          accountNumber: true,
          ifscCode: true,
          accountHolderName: true,
          updatedAt: true,
        },
      });

      res.status(200).json({
        status: 'success',
        message: 'Bank details updated successfully',
        data: { partner: updated },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new DeliveryAuthController();
