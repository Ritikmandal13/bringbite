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

export class CustomerOrdersController {
  // Place a new order
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const customerId = getCustomerId(req); // May be null for guest checkout

      const {
        restaurantId,
        customerName,
        customerPhone,
        customerAddress,
        deliveryInstructions,
        items,
        paymentMethod
      } = req.body;

      if (!restaurantId || !customerName || !customerPhone || !customerAddress || !items?.length || !paymentMethod) {
        res.status(400).json({ message: 'All fields are required' });
        return;
      }

      // Validate menu items belong to this restaurant
      const itemIds = items.map((item: any) => item.menuItemId);
      const dbItems = await (prisma.menu_items as any).findMany({
        where: { id: { in: itemIds }, restaurantId, available: true, status: 'APPROVED' }
      });

      if (dbItems.length !== itemIds.length) {
        res.status(400).json({ message: 'Some items are invalid or unavailable' });
        return;
      }

      // Calculate totals
      let subtotal = 0;
      const orderItemsData = items.map((clientItem: { menuItemId: string, qty: number }) => {
        const dbItem = dbItems.find((i: { id: string, name: string, price: number }) => i.id === clientItem.menuItemId)!;
        const qty = parseInt(clientItem.qty as any, 10);
        const itemSubtotal = dbItem.price * qty;
        subtotal += itemSubtotal;
        return {
          menuItemId: dbItem.id,
          name: dbItem.name,
          price: dbItem.price,
          quantity: qty,
          subtotal: itemSubtotal
        };
      });

      const deliveryCharge = 40;
      const tax = subtotal * 0.05;
      const totalAmount = subtotal + deliveryCharge + tax;
      const commissionRate = 15;
      const platformCommission = totalAmount * (commissionRate / 100);
      const restaurantEarning = totalAmount - platformCommission;
      const orderNumber = `OD-${Date.now().toString().slice(-6)}`;

      const order = await prisma.orders.create({
        data: {
          id: `ORD-${Date.now()}`,
          restaurantId,
          customerId: customerId || null,
          orderNumber,
          customerName,
          customerPhone,
          deliveryAddress: customerAddress,
          deliveryInstructions: deliveryInstructions || null,
          subtotal,
          deliveryCharge,
          tax,
          discount: 0,
          totalAmount,
          restaurantEarning,
          platformCommission,
          commissionRate,
          paymentMethod: paymentMethod.toUpperCase() as any,
          paymentStatus: 'PENDING',
          status: 'PENDING',
          updatedAt: new Date(),
          order_items: { create: orderItemsData.map((item: any) => ({ ...item, id: `OI-${Date.now()}-${Math.random().toString(36).slice(2)}` })) }
        } as any,
        include: { order_items: true }
      });

      res.status(201).json({
        success: true,
        message: 'Order placed successfully',
        data: {
          orderId: order.id,
          orderNumber: order.orderNumber,
          totalAmount: order.totalAmount,
          status: order.status
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get all orders for the authenticated customer
  async getMyOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const customerId = getCustomerId(req);
      if (!customerId) { res.status(401).json({ message: 'Unauthorized' }); return; }

      const orders = await prisma.orders.findMany({
        where: { customerId } as any,
        orderBy: { createdAt: 'desc' },
        include: {
          order_items: true,
          restaurant: {
            select: { businessName: true, address: true, phone: true }
          }
        }
      });

      res.json({ success: true, data: orders });
    } catch (error) {
      next(error);
    }
  }

  // Track order by ID
  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const order = await prisma.orders.findFirst({
        where: { 
          OR: [
            { id: id as string },
            { orderNumber: id as string }
          ]
        },
        include: {
          order_items: true,
          restaurant: {
            select: { businessName: true, address: true, phone: true }
          },
          delivery_partner: {
            select: { fullName: true, phone: true, avatar: true }
          }
        }
      });

      if (!order) {
        res.status(404).json({ message: 'Order not found' });
        return;
      }

      res.json({ success: true, data: order });
    } catch (error) {
      next(error);
    }
  }

  // Cancel an order
  async cancelOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const customerId = getCustomerId(req);
      if (!customerId) { res.status(401).json({ message: 'Unauthorized' }); return; }

      const { id } = req.params;

      const order = await prisma.orders.findFirst({
        where: { 
          OR: [
            { id: id as string },
            { orderNumber: id as string }
          ]
        }
      });

      if (!order) {
        res.status(404).json({ message: 'Order not found' });
        return;
      }

      if ((order as any).customerId !== customerId) {
        res.status(403).json({ message: 'Forbidden' });
        return;
      }

      if (order.status !== 'PENDING') {
        res.status(400).json({ message: 'Order cannot be cancelled at this stage' });
        return;
      }

      await prisma.orders.update({
        where: { id: order.id },
        data: { status: 'CANCELLED', updatedAt: new Date() }
      });

      res.json({ success: true, message: 'Order cancelled successfully' });
    } catch (error) {
      next(error);
    }
  }
}

export default new CustomerOrdersController();

