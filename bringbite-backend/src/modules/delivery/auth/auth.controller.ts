import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import prisma from '../../../config/database';
import { config } from '../../../config/env';
import { AppError } from '../../../middlewares/error.middleware';

// MOCK IN-MEMORY OTP STORE FOR DEVELOPMENT
// In production, use Redis or a DB table for OTPs
const otpStore = new Map<string, { otp: string; expiresAt: number }>();

export class DeliveryAuthController {
  // ─── SEND OTP ──────────────────────────────────────────────────────────────
  async sendOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { phone } = req.body;
      if (!phone) throw new AppError('Phone number is required', 400);

      const mockOtp = '123456'; 
      otpStore.set(phone, { otp: mockOtp, expiresAt: Date.now() + 10 * 60 * 1000 });

      console.log(`[OTP] Generated dummy OTP for ${phone}: ${mockOtp}`);

      res.status(200).json({ status: 'success', message: 'OTP sent successfully (Use 123456 in dev)' });
    } catch (error) { next(error); }
  }

  // ─── VERIFY OTP ────────────────────────────────────────────────────────────
  async verifyOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { phone, otp } = req.body;
      if (!phone || !otp) throw new AppError('Phone and OTP are required', 400);

      const record = otpStore.get(phone);
      if (!record || record.otp !== otp || record.expiresAt < Date.now()) {
        throw new AppError('Invalid or expired OTP', 400);
      }

      otpStore.delete(phone);

      const partner = await prisma.delivery_partners.findUnique({ where: { phone } });

      if (partner) {
        if (!partner.isActive) throw new AppError('Account suspended', 403);
        if (partner.status === 'REJECTED') throw new AppError('Application rejected', 403);

        const token = jwt.sign(
          { id: partner.id, email: partner.email, role: 'DELIVERY' },
          config.jwtSecret, { expiresIn: config.jwtExpire }
        );

        res.status(200).json({
          status: 'success',
          message: 'Login successful via OTP',
          data: { isNewUser: false, partner, token },
        });
      } else {
        res.status(200).json({
          status: 'success',
          message: 'OTP verified. Proceed to register.',
          data: { isNewUser: true, phone },
        });
      }
    } catch (error) { next(error); }
  }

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
        // Address Details
        address,
        city,
        state,
        pincode,
        zone,
        // Identity Documents
        aadharNumber,
        panNumber,
        drivingLicenseNumber,
        // Vehicle Details
        vehicleType,
        vehicleNumber,
        vehicleBrand,
        vehicleModel,
        // Job Details
        jobType,
        signupMethod,
      } = req.body;

      // Check duplicate email or phone
      const existing = await prisma.delivery_partners.findFirst({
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

      // Hash password if provided, else dummy password (since we use OTP mostly)
      const rawPassword = password || Math.random().toString(36).slice(-10);
      const hashedPassword = await bcrypt.hash(rawPassword, 12);

      // Create delivery partner
      const partner = await prisma.delivery_partners.create({
        data: {
          email,
          password: hashedPassword,
          fullName,
          phone,
          // Address Details
          address: address || null,
          city: city || null,
          state: state || null,
          pincode: pincode || null,
          zone: zone || null,
          // Identity Documents
          aadharNumber: aadharNumber || null,
          panNumber: panNumber || null,
          drivingLicenseNumber: drivingLicenseNumber || null,
          // Vehicle Details
          vehicleType: vehicleType || 'BIKE',
          vehicleNumber: vehicleNumber || null,
          vehicleBrand: vehicleBrand || null,
          vehicleModel: vehicleModel || null,
          // Job Details
          jobType: jobType || 'Freelance',
          signupMethod: signupMethod || 'Phone',
          phoneVerified: true, // Set to true if registered via OTP
        } as any,
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          address: true,
          city: true,
          state: true,
          pincode: true,
          zone: true,
          vehicleType: true,
          vehicleNumber: true,
          vehicleBrand: true,
          vehicleModel: true,
          jobType: true,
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
      const partner = await prisma.delivery_partners.findUnique({ where: { email } });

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

      const updated = await prisma.delivery_partners.update({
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

  // ─── CHECK EXISTENCE ──────────────────────────────────────────────────────
  async checkExistence(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, phone, aadharNumber, panNumber } = req.query;

      const where: any = { OR: [] };
      if (email) where.OR.push({ email: email as string });
      if (phone) where.OR.push({ phone: phone as string });
      if (aadharNumber) where.OR.push({ aadharNumber: aadharNumber as string });
      if (panNumber) where.OR.push({ panNumber: panNumber as string });

      if (where.OR.length === 0) {
        res.status(200).json({ status: 'success', exists: false });
        return;
      }

      const existing = await prisma.delivery_partners.findFirst({ where });

      if (existing) {
        let field = '';
        if (email && existing.email === email) field = 'email';
        else if (phone && existing.phone === phone) field = 'phone';
        else if (aadharNumber && existing.aadharNumber === aadharNumber) field = 'aadharNumber';
        else if (panNumber && existing.panNumber === panNumber) field = 'panNumber';

        res.status(200).json({
          status: 'success',
          exists: true,
          field,
          message: `${field.charAt(0).toUpperCase() + field.slice(1)} already registered`
        });
      } else {
        res.status(200).json({ status: 'success', exists: false });
      }
    } catch (error) { next(error); }
  }
}

export default new DeliveryAuthController();

