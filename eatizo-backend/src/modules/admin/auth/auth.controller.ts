import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../../../config/env';

const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_PASSWORD = 'admin@123';

export class AdminAuthController {
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ success: false, message: 'Email and password are required' });
        return;
      }

      if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
        return;
      }

      const token = jwt.sign(
        { id: 'admin', email: ADMIN_EMAIL, role: 'ADMIN' },
        config.jwtSecret,
        { expiresIn: config.jwtExpire }
      );

      res.json({
        success: true,
        message: 'Login successful',
        data: { token, admin: { email: ADMIN_EMAIL, name: 'Administrator' } },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const adminAuthController = new AdminAuthController();
