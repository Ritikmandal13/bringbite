import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../../config/database';

const JWT_SECRET = process.env.JWT_SECRET || 'bringbite_secret';
const JWT_EXPIRE = process.env.JWT_EXPIRE || '7d';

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
        JWT_SECRET,
        { expiresIn: JWT_EXPIRE } as any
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
        JWT_SECRET,
        { expiresIn: JWT_EXPIRE } as any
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

  async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      if (!token) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      const decoded: any = jwt.verify(token, JWT_SECRET);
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
}

export default new CustomerAuthController();
