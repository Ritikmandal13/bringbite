import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import { AppError } from '../../../middlewares/error.middleware';

export class DeliveryOrdersController {

  // ─── GET AVAILABLE ORDERS ──────────────────────────────────────────────────
  // Orders jinhe koi delivery partner assign nahi hua (status READY)
  async getAvailableOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      if (!partnerId) throw new AppError('Authentication required', 401);

      // Check partner is verified & active
      const partner = await prisma.delivery_partners.findUnique({ where: { id: partnerId } });
      if (!partner) throw new AppError('Partner not found', 404);
      if (partner.status !== 'APPROVED') throw new AppError('Account not yet approved by admin', 403);
      if (!partner.isAvailable) throw new AppError('You are currently offline. Go online to see orders', 400);

      // Check if partner already has an active order
      const activeOrder = await prisma.orders.findFirst({
        where: {
          deliveryPartnerId: partnerId,
          deliveryStatus: { in: ['ASSIGNED', 'PICKED_UP'] },
        },
      });
      if (activeOrder) {
        res.status(200).json({
          status: 'success',
          message: 'You have an active delivery. Complete it first.',
          data: { orders: [], hasActiveOrder: true, activeOrderId: activeOrder.id },
        });
        return;
      }

      // Fetch unassigned READY orders
      const orders = await prisma.orders.findMany({
        where: {
          status: 'READY',
          deliveryStatus: 'UNASSIGNED',
          deliveryPartnerId: null,
        },
        select: {
          id: true,
          orderNumber: true,
          customerName: true,
          customerPhone: true,
          deliveryAddress: true,
          deliveryLat: true,
          deliveryLng: true,
          deliveryCharge: true,
          deliveryEarningAmount: true,
          totalAmount: true,
          paymentMethod: true,
          paymentStatus: true,
          createdAt: true,
          restaurant: {
            select: {
              id: true,
              businessName: true,
              address: true,
              city: true,
              latitude: true,
              longitude: true,
              phone: true,
            },
          },
          items: {
            select: {
              name: true,
              quantity: true,
              price: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' }, // oldest first
      });

      res.status(200).json({
        status: 'success',
        data: { orders, count: orders.length, hasActiveOrder: false },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── ACCEPT ORDER ──────────────────────────────────────────────────────────
  async acceptOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      const orderId = req.params.orderId as string;
      if (!partnerId) throw new AppError('Authentication required', 401);

      // Check partner
      const partner = await prisma.delivery_partners.findUnique({ where: { id: partnerId } });
      if (!partner) throw new AppError('Partner not found', 404);
      if (partner.status !== 'APPROVED') throw new AppError('Account not yet approved', 403);
      if (!partner.isAvailable) throw new AppError('You are offline. Go online first', 400);

      // Check partner doesn't already have an active order
      const existing = await prisma.orders.findFirst({
        where: {
          deliveryPartnerId: partnerId,
          deliveryStatus: { in: ['ASSIGNED', 'PICKED_UP'] },
        },
      });
      if (existing) throw new AppError('Complete your current active delivery first', 400);

      // Find the order — must be READY and UNASSIGNED
      const order = await prisma.orders.findUnique({ where: { id: orderId } });
      if (!order) throw new AppError('Order not found', 404);
      if (order.status !== 'READY') throw new AppError('Order is not ready for pickup yet', 400);
      if (order.deliveryStatus !== 'UNASSIGNED') throw new AppError('Order already taken by another partner', 409);

      // Assign delivery partner to order
      const updatedOrder = await prisma.orders.update({
        where: { id: orderId },
        data: {
          deliveryPartnerId: partnerId,
          deliveryStatus: 'ASSIGNED',
          status: 'OUT_FOR_DELIVERY',
          acceptedAt: new Date(),
        },
        select: {
          id: true,
          orderNumber: true,
          customerName: true,
          customerPhone: true,
          deliveryAddress: true,
          deliveryLat: true,
          deliveryLng: true,
          deliveryEarningAmount: true,
          paymentMethod: true,
          paymentStatus: true,
          status: true,
          deliveryStatus: true,
          acceptedAt: true,
          restaurant: {
            select: {
              businessName: true,
              address: true,
              city: true,
              phone: true,
              latitude: true,
              longitude: true,
            },
          },
          items: {
            select: { name: true, quantity: true, price: true },
          },
        },
      });

      res.status(200).json({
        status: 'success',
        message: 'Order accepted! Head to the restaurant for pickup.',
        data: { order: updatedOrder },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── CONFIRM PICKUP ────────────────────────────────────────────────────────
  // Delivery partner restaurant se khana uthata hai
  async confirmPickup(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      const orderId = req.params.orderId as string;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const order = await prisma.orders.findUnique({ where: { id: orderId } });
      if (!order) throw new AppError('Order not found', 404);
      if (order.deliveryPartnerId !== partnerId) throw new AppError('This is not your order', 403);
      if (order.deliveryStatus !== 'ASSIGNED') throw new AppError('Order must be in ASSIGNED status to confirm pickup', 400);

      const updatedOrder = await prisma.orders.update({
        where: { id: orderId },
        data: {
          deliveryStatus: 'PICKED_UP',
          pickedUpAt: new Date(),
        },
        select: {
          id: true,
          orderNumber: true,
          customerName: true,
          customerPhone: true,
          deliveryAddress: true,
          deliveryLat: true,
          deliveryLng: true,
          deliveryEarningAmount: true,
          paymentMethod: true,
          paymentStatus: true,
          status: true,
          deliveryStatus: true,
          acceptedAt: true,
          pickedUpAt: true,
          totalAmount: true,
          restaurant: {
            select: {
              businessName: true,
              address: true,
              city: true,
              phone: true,
              latitude: true,
              longitude: true,
            },
          },
          items: {
            select: { name: true, quantity: true, price: true },
          },
        },
      });

      res.status(200).json({
        status: 'success',
        message: 'Pickup confirmed! Now deliver to the customer.',
        data: { order: updatedOrder },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── CONFIRM DELIVERY ──────────────────────────────────────────────────────
  // Delivery partner customer ke paas pahuncha, delivery complete
  async confirmDelivery(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      const orderId = req.params.orderId as string;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const order = await prisma.orders.findUnique({ where: { id: orderId } });
      if (!order) throw new AppError('Order not found', 404);
      if (order.deliveryPartnerId !== partnerId) throw new AppError('This is not your order', 403);
      if (order.deliveryStatus !== 'PICKED_UP') throw new AppError('Order must be PICKED_UP before marking delivered', 400);

      const now = new Date();
      const earningAmount = order.deliveryEarningAmount || 40; // default ₹40 per delivery

      // Transaction: update order + create earning + update partner stats
      const [updatedOrder, , updatedPartner] = await prisma.$transaction([
        // 1. Update order status
        prisma.orders.update({
          where: { id: orderId },
          data: {
            status: 'DELIVERED',
            deliveryStatus: 'DELIVERED',
            deliveredAt: now,
            paymentStatus: order.paymentMethod === 'CASH' ? 'COMPLETED' : order.paymentStatus,
          },
          select: {
            id: true,
            orderNumber: true,
            status: true,
            deliveryStatus: true,
            deliveredAt: true,
            deliveryEarningAmount: true,
          },
        }),

        // 2. Create delivery earning record
        prisma.deliveryEarning.create({
          data: {
            deliveryPartnerId: partnerId,
            orderId: orderId,
            baseAmount: earningAmount,
            bonusAmount: 0,
            totalAmount: earningAmount,
            earningType: 'DELIVERY',
            status: 'PENDING',
          },
        }),

        // 3. Update delivery partner aggregate stats & floating cash
        prisma.delivery_partners.update({
          where: { id: partnerId },
          data: {
            totalDeliveries: { increment: 1 },
            totalEarnings: { increment: earningAmount },
            ...(order.paymentMethod === 'CASH' ? { floatingCash: { increment: order.totalAmount } } : {}),
          },
          select: {
            totalDeliveries: true,
            totalEarnings: true,
            floatingCash: true,
            cashLimit: true,
          },
        }),
      ]);

      const isOverLimit = updatedPartner.floatingCash >= updatedPartner.cashLimit;

      res.status(200).json({
        status: 'success',
        message: `Delivery completed! You earned ₹${earningAmount}.`,
        data: {
          order: updatedOrder,
          earning: { amount: earningAmount },
          stats: updatedPartner,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── GET MY ACTIVE ORDER ───────────────────────────────────────────────────
  async getActiveOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const order = await prisma.orders.findFirst({
        where: {
          deliveryPartnerId: partnerId,
          deliveryStatus: { in: ['ASSIGNED', 'PICKED_UP'] },
        },
        select: {
          id: true,
          orderNumber: true,
          customerName: true,
          customerPhone: true,
          deliveryAddress: true,
          deliveryLat: true,
          deliveryLng: true,
          deliveryEarningAmount: true,
          paymentMethod: true,
          paymentStatus: true,
          status: true,
          deliveryStatus: true,
          acceptedAt: true,
          pickedUpAt: true,
          restaurant: {
            select: {
              businessName: true,
              address: true,
              city: true,
              phone: true,
              latitude: true,
              longitude: true,
            },
          },
          items: {
            select: { name: true, quantity: true, price: true },
          },
        },
      });

      res.status(200).json({
        status: 'success',
        data: { order: order || null, hasActiveOrder: !!order },
      });
    } catch (error) {
      next(error);
    }
  }

  // ─── GET ORDER HISTORY ─────────────────────────────────────────────────────
  async getOrderHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const partnerId = req.user?.id;
      if (!partnerId) throw new AppError('Authentication required', 401);

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const skip = (page - 1) * limit;

      const [orders, total] = await prisma.$transaction([
        prisma.orders.findMany({
          where: {
            deliveryPartnerId: partnerId,
            deliveryStatus: { in: ['DELIVERED', 'FAILED'] },
          },
          select: {
            id: true,
            orderNumber: true,
            customerName: true,
            deliveryAddress: true,
            deliveryEarningAmount: true,
            status: true,
            deliveryStatus: true,
            acceptedAt: true,
            pickedUpAt: true,
            deliveredAt: true,
            restaurant: {
              select: { businessName: true, city: true },
            },
          },
          orderBy: { deliveredAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.orders.count({
          where: {
            deliveryPartnerId: partnerId,
            deliveryStatus: { in: ['DELIVERED', 'FAILED'] },
          },
        }),
      ]);

      res.status(200).json({
        status: 'success',
        data: {
          orders,
          pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new DeliveryOrdersController();

