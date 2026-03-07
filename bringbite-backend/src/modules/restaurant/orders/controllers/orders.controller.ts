import { Request, Response, NextFunction } from 'express';
import prisma from '../../../../config/database';
import crypto from 'crypto';

export class OrdersController {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      const { customerName, customerPhone, customerAddress, items, paymentMethod } = req.body;

      if (!customerName || !customerPhone || !customerAddress || !items || items.length === 0 || !paymentMethod) {
        res.status(400).json({ message: 'All fields are required and items must not be empty' });
        return;
      }

      // Step 1: Extract incoming menuItem Ids
      const itemIds = items.map((item: any) => item.menuItemId);

      // Step 2: Fetch actual Item details from Database (belonging to this restaurant)
      const dbItems = await prisma.menuItem.findMany({
        where: {
          id: { in: itemIds },
          restaurantId: restaurantId
        }
      });

      if (dbItems.length !== itemIds.length) {
        res.status(400).json({ message: 'Some items in your order are invalid or do not exist in the menu' });
        return;
      }

      // Step 3: Calculate the ACTUAL total price securely on the Backend
      let calculatedTotal = 0;

      const orderItemsData = items.map((clientItem: any) => {
        const dbItem = dbItems.find(item => item.id === clientItem.menuItemId);
        const qty = parseInt(clientItem.qty, 10);

        calculatedTotal += (dbItem!.price * qty);

        return {
          menuItemId: dbItem!.id,
          name: dbItem!.name,
          qty: qty,
          price: dbItem!.price // Safely save DB price
        };
      });

      // Generate order number (Using UUID for uniqueness)
      const shortUUID = crypto.randomUUID().split('-')[0].toUpperCase();
      const orderNumber = `OD-${shortUUID}`;

      const order = await prisma.order.create({
        data: {
          restaurantId,
          orderNumber,
          customerName,
          customerPhone,
          customerAddress,
          total: calculatedTotal,
          paymentMethod,
          items: {
            create: orderItemsData
          }
        },
        include: { items: true }
      });

      res.status(201).json({
        success: true,
        message: 'Order created successfully',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      const { status, page = '1', limit = '10' } = req.query;
      const where: any = { restaurantId };

      if (status && status !== 'all') {
        where.status = (status as string).toUpperCase();
      }

      // Convert page and limit to numbers
      const pageNumber = parseInt(page as string, 10);
      const limitNumber = parseInt(limit as string, 10);
      const skip = (pageNumber - 1) * limitNumber;

      // Run count and query concurrently for better performance
      const [totalOrders, orders] = await Promise.all([
        prisma.order.count({ where }),
        prisma.order.findMany({
          where,
          include: { items: true },
          orderBy: { orderTime: 'desc' },
          skip,
          take: limitNumber
        })
      ]);

      const totalPages = Math.ceil(totalOrders / limitNumber);

      res.json({
        success: true,
        data: orders,
        pagination: {
          totalOrders,
          totalPages,
          currentPage: pageNumber,
          limit: limitNumber
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const { id } = req.params;

      if (!restaurantId || !id) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      const order = await prisma.order.findFirst({
        where: {
          OR: [
            { id: id as string },
            { orderNumber: id as string }
          ],
          restaurantId
        },
        include: { items: true }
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

  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const { id } = req.params;
      const { status } = req.body;

      if (!restaurantId || !id) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      const order = await prisma.order.findFirst({
        where: {
          OR: [
            { id: id as string },
            { orderNumber: id as string }
          ],
          restaurantId
        }
      });

      if (!order) {
        res.status(404).json({ message: 'Order not found' });
        return;
      }

      const updatedOrder = await prisma.order.update({
        where: { id: order.id },
        data: { status: status.toUpperCase() },
        include: { items: true }
      });

      res.json({
        success: true,
        message: 'Order status updated',
        data: updatedOrder
      });
    } catch (error) {
      next(error);
    }
  }

  async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      // Use a single groupBy query to get all counts at once
      const stats = await prisma.order.groupBy({
        by: ['status'],
        where: { restaurantId },
        _count: {
          _all: true
        }
      });

      let total = 0, pending = 0, preparing = 0, ready = 0, completed = 0;

      stats.forEach(stat => {
        const count = stat._count._all;
        total += count;

        switch (stat.status) {
          case 'PENDING': pending = count; break;
          case 'PREPARING': preparing = count; break;
          case 'READY': ready = count; break;
          case 'COMPLETED': completed = count; break;
        }
      });

      res.json({
        success: true,
        data: { total, pending, preparing, ready, completed }
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new OrdersController();
