import { Request, Response } from 'express';
import { PrismaClient, PlanType, MealType } from '@prisma/client';

const prisma = new PrismaClient();

// GET /customer/tiffin
export const listTiffinProviders = async (req: Request, res: Response) => {
  try {
    const providers = await prisma.restaurants.findMany({
      where: { type: 'TIFFIN', status: 'APPROVED', isActive: true },
      select: {
        id: true,
        businessName: true,
        address: true,
        city: true,
        cuisine: true,
        deliveryTimeSlot: true,
        rating: true,
        totalReviews: true,
        tags: true,
        latitude: true,
        longitude: true,
        menuItems: {
          where: { isTiffin: true, available: true },
          select: { price: true, veg: true },
          take: 1,
          orderBy: { price: 'asc' },
        },
      },
    });

    const result = providers.map((p) => ({
      id: p.id,
      name: p.businessName,
      address: p.address,
      city: p.city,
      cuisine: p.cuisine ?? null,
      deliveryTime: p.deliveryTimeSlot ?? null,
      rating: p.rating ?? null,
      reviews: p.totalReviews ?? 0,
      tags: p.tags ? p.tags.split(',').map(t => t.trim()) : [],
      latitude: p.latitude,
      longitude: p.longitude,
      pricePerMeal: p.menuItems[0]?.price ?? 0,
      isVeg: p.menuItems.length > 0 ? p.menuItems.every((m) => m.veg) : true,
    }));

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch tiffin providers' });
  }
};

// GET /customer/tiffin/:id
export const getTiffinProvider = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const provider = await prisma.restaurants.findFirst({
      where: { id: String(id), type: 'TIFFIN', status: 'APPROVED' },
      select: {
        id: true,
        businessName: true,
        address: true,
        city: true,
        phone: true,
        cuisine: true,
        deliveryTimeSlot: true,
        rating: true,
        totalReviews: true,
        tags: true,
        latitude: true,
        longitude: true,
        menuItems: {
          where: { isTiffin: true, available: true },
          select: { id: true, name: true, description: true, price: true, mealType: true, planType: true, veg: true, image: true },
        },
        tiffinDayMenus: {
          orderBy: { dayOfWeek: 'asc' },
          select: { dayOfWeek: true, lunch: true, dinner: true },
        },
      },
    });

    if (!provider) {
      return res.status(404).json({ success: false, message: 'Tiffin provider not found' });
    }

    res.json({
      success: true,
      data: {
        ...provider,
        tags: provider.tags ? provider.tags.split(',').map(t => t.trim()) : [],
        isVeg: provider.menuItems.length > 0 ? provider.menuItems.every(m => m.veg) : true,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch provider' });
  }
};

// POST /customer/tiffin/subscribe
export const subscribeTiffin = async (req: Request, res: Response) => {
  try {
    const customerId = (req as any).user?.id;
    if (!customerId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const { restaurantId, plan, mealSlot, totalAmount } = req.body;
    if (!restaurantId || !plan || !mealSlot || !totalAmount) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    if (!Object.values(PlanType).includes(plan)) {
      return res.status(400).json({ success: false, message: 'Invalid plan type' });
    }
    if (!Object.values(MealType).includes(mealSlot)) {
      return res.status(400).json({ success: false, message: 'Invalid meal slot' });
    }

    const startDate = new Date();
    const endDate = new Date(startDate);
    if (plan === 'WEEKLY') endDate.setDate(endDate.getDate() + 7);
    else if (plan === 'MONTHLY') endDate.setDate(endDate.getDate() + 28);
    else endDate.setDate(endDate.getDate() + 1);

    const subscription = await prisma.tiffinSubscription.create({
      data: { customerId, restaurantId, plan: plan as PlanType, mealSlot: mealSlot as MealType, totalAmount: Number(totalAmount), startDate, endDate },
    });

    res.status(201).json({ success: true, data: subscription });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create subscription' });
  }
};

// GET /customer/tiffin/my-subscriptions
export const getMySubscriptions = async (req: Request, res: Response) => {
  try {
    const customerId = (req as any).user?.id;
    if (!customerId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const subs = await prisma.tiffinSubscription.findMany({
      where: { customerId },
      include: {
        restaurants: { select: { businessName: true, address: true, city: true } }
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: subs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch subscriptions' });
  }
};

// PATCH /customer/tiffin/subscriptions/:id/pause
export const pauseSubscription = async (req: Request, res: Response) => {
  try {
    const customerId = (req as any).user?.id;
    const { id } = req.params;
    const subId = String(id);

    const sub = await prisma.tiffinSubscription.findFirst({ where: { id: subId, customerId } });
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });
    if (sub.status !== 'ACTIVE') return res.status(400).json({ success: false, message: 'Only active subscriptions can be paused' });

    const updated = await prisma.tiffinSubscription.update({ where: { id: subId }, data: { status: 'PAUSED' } });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to pause subscription' });
  }
};

// PATCH /customer/tiffin/subscriptions/:id/resume
export const resumeSubscription = async (req: Request, res: Response) => {
  try {
    const customerId = (req as any).user?.id;
    const { id } = req.params;
    const subId = String(id);

    const sub = await prisma.tiffinSubscription.findFirst({ where: { id: subId, customerId } });
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });
    if (sub.status !== 'PAUSED') return res.status(400).json({ success: false, message: 'Only paused subscriptions can be resumed' });

    const updated = await prisma.tiffinSubscription.update({ where: { id: subId }, data: { status: 'ACTIVE' } });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to resume subscription' });
  }
};

// DELETE /customer/tiffin/subscriptions/:id
export const cancelSubscription = async (req: Request, res: Response) => {
  try {
    const customerId = (req as any).user?.id;
    const { id } = req.params;
    const subId = String(id);

    const sub = await prisma.tiffinSubscription.findFirst({ where: { id: subId, customerId } });
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });

    const updated = await prisma.tiffinSubscription.update({ where: { id: subId }, data: { status: 'CANCELLED' } });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to cancel subscription' });
  }
};
