import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../../../config/database';

const JWT_SECRET = process.env.JWT_SECRET || 'bringbite_secret';

const getCustomerId = (req: Request): string | null => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return null;
  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    return decoded.id;
  } catch {
    return null;
  }
};

export class CustomerAddressController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const customerId = getCustomerId(req);
      if (!customerId) { res.status(401).json({ message: 'Unauthorized' }); return; }

      const addresses = await prisma.customerAddress.findMany({
        where: { customerId },
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }]
      });

      res.json({ success: true, data: addresses });
    } catch (error) { next(error); }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const customerId = getCustomerId(req);
      if (!customerId) { res.status(401).json({ message: 'Unauthorized' }); return; }

      const { type, address, deliveryInstructions, lat, lng, isDefault } = req.body;
      if (!address) { res.status(400).json({ message: 'Address is required' }); return; }

      // If setting as default, unset others
      if (isDefault) {
        await prisma.customerAddress.updateMany({
          where: { customerId },
          data: { isDefault: false }
        });
      }

      const newAddress = await prisma.customerAddress.create({
        data: { customerId, type: type || 'Home', address, deliveryInstructions, lat, lng, isDefault: isDefault || false }
      });

      res.status(201).json({ success: true, data: newAddress });
    } catch (error) { next(error); }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const customerId = getCustomerId(req);
      if (!customerId) { res.status(401).json({ message: 'Unauthorized' }); return; }

      const { id } = req.params;
      const addressId = String(id);
      const existing = await prisma.customerAddress.findFirst({ where: { id: addressId, customerId } });
      if (!existing) { res.status(404).json({ message: 'Address not found' }); return; }

      await prisma.customerAddress.delete({ where: { id: addressId } });
      res.json({ success: true, message: 'Address deleted' });
    } catch (error) { next(error); }
  }
}

export default new CustomerAddressController();
