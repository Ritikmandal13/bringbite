import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../../config/database';
import { config } from '../../../config/env';

const otpStore = new Map<string, { otp: string; expiresAt: number }>();

export class CustomerAuthController {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email, password, phone } = req.body;

      if (!name || !email || !password) {
        res.status(400).json({ message: 'Name, email and password are required' });
        return;
      }

      const existing = await prisma.customers.findUnique({ where: { email } });
      if (existing) {
        res.status(409).json({ message: 'Email already registered' });
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const customer = await prisma.customers.create({
        data: { 
          id: crypto.randomUUID(),
          name, 
          email, 
          password: hashedPassword, 
          phone: phone || null,
          updatedAt: new Date()
        }
      });

      const token = jwt.sign(
        { id: customer.id, email: customer.email, role: 'CUSTOMER' },
        config.jwtSecret,
        { expiresIn: config.jwtExpire } as any
      );

      res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: {
          token,
          customer: {
            id: customer.id,
            name: customer.name,
            email: customer.email,
            phone: customer.phone
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ message: 'Email and password are required' });
        return;
      }

      const customer = await prisma.customers.findUnique({ where: { email } });
      if (!customer) {
        res.status(401).json({ message: 'Invalid email or password' });
        return;
      }

      const isMatch = await bcrypt.compare(password, customer.password);
      if (!isMatch) {
        res.status(401).json({ message: 'Invalid email or password' });
        return;
      }

      const token = jwt.sign(
        { id: customer.id, email: customer.email, role: 'CUSTOMER' },
        config.jwtSecret,
        { expiresIn: config.jwtExpire } as any
      );

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          token,
          customer: {
            id: customer.id,
            name: customer.name,
            email: customer.email,
            phone: customer.phone
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async sendOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { phone } = req.body;
      if (!phone) {
        res.status(400).json({ message: 'Phone number is required' });
        return;
      }

      const mockOtp = '123456'; 
      otpStore.set(phone, { otp: mockOtp, expiresAt: Date.now() + 10 * 60 * 1000 });

      console.log(`[OTP] Generated dummy OTP for customer ${phone}: ${mockOtp}`);

      res.status(200).json({ success: true, message: 'OTP sent successfully (Use 123456 in dev)' });
    } catch (error) {
      next(error);
    }
  }

  async verifyOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { phone, otp } = req.body;
      if (!phone || !otp) {
        res.status(400).json({ message: 'Phone and OTP are required' });
        return;
      }

      const record = otpStore.get(phone);
      if (!record || record.otp !== otp || record.expiresAt < Date.now()) {
        res.status(400).json({ message: 'Invalid or expired OTP' });
        return;
      }

      otpStore.delete(phone);

      const customer = await prisma.customers.findUnique({ where: { phone } });

      if (customer) {
        const token = jwt.sign(
          { id: customer.id, email: customer.email, role: 'CUSTOMER' },
          config.jwtSecret,
          { expiresIn: config.jwtExpire } as any
        );

        res.status(200).json({
          success: true,
          message: 'Login successful via OTP',
          data: { isNewUser: false, customer, token },
        });
      } else {
        res.status(200).json({
          success: true,
          message: 'OTP verified. Proceed to register.',
          data: { isNewUser: true, phone },
        });
      }
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      if (!token) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      const decoded: any = jwt.verify(token, config.jwtSecret);
      const customer = await prisma.customers.findUnique({
        where: { id: decoded.id },
        select: { id: true, name: true, email: true, phone: true, createdAt: true }
      });

      if (!customer) {
        res.status(404).json({ message: 'Customer not found' });
        return;
      }

      res.json({ success: true, data: customer });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      if (!token) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      const decoded: any = jwt.verify(token, config.jwtSecret);
      const { name, email, phone } = req.body;

      // Check if email is already taken by another customer
      if (email) {
        const existingEmail = await prisma.customers.findFirst({
          where: { email, id: { not: decoded.id } }
        });
        if (existingEmail) {
          res.status(409).json({ message: 'Email already in use by another account' });
          return;
        }
      }

      // Check if phone is already taken by another customer
      if (phone) {
        const existingPhone = await prisma.customers.findFirst({
          where: { phone, id: { not: decoded.id } }
        });
        if (existingPhone) {
          res.status(409).json({ message: 'Phone number already in use by another account' });
          return;
        }
      }

      const updateData: any = { updatedAt: new Date() };
      if (name !== undefined) updateData.name = name;
      if (email !== undefined) updateData.email = email;
      if (phone !== undefined) updateData.phone = phone || null;

      const customer = await prisma.customers.update({
        where: { id: decoded.id },
        data: updateData,
        select: { id: true, name: true, email: true, phone: true, createdAt: true }
      });

      res.json({ success: true, message: 'Profile updated successfully', data: customer });
    } catch (error) {
      next(error);
    }
  }
}

export default new CustomerAuthController();
