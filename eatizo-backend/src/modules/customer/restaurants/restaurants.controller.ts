import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';

export class RestaurantsController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { category, veg } = req.query;

      const restaurants = await prisma.restaurants.findMany({
        where: { isActive: true, status: 'APPROVED' },
        select: {
          id: true,
          businessName: true,
          address: true,
          city: true,
          state: true,
          pincode: true,
          latitude: true,
          longitude: true,
          type: true,
          profileImage: true,
          bannerImage: true,
          rating: true,
          reviewsCount: true,
          minDeliveryTime: true,
          maxDeliveryTime: true,
          averagePrice: true,
          cuisines: true,
          minOrderAmount: true,
          menu_items: {
            where: {
              available: true,
              status: 'APPROVED',
              ...(category && { categories: { slug: category as string } }),
              ...(veg === 'true' && { veg: true })
            },
            include: { categories: true },
            take: 10
          }
        }
      } as any);

      res.json({ success: true, data: restaurants });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const idStr = Array.isArray(id) ? id[0] : id;

      const restaurant = await prisma.restaurants.findFirst({
        where: { id: idStr, isActive: true, status: 'APPROVED' },
        select: {
          id: true,
          businessName: true,
          address: true,
          city: true,
          state: true,
          pincode: true,
          latitude: true,
          longitude: true,
          type: true,
          phone: true,
          profileImage: true,
          bannerImage: true,
          rating: true,
          reviewsCount: true,
          minDeliveryTime: true,
          maxDeliveryTime: true,
          averagePrice: true,
          cuisines: true,
          minOrderAmount: true,
          menu_items: {
            where: { available: true, status: 'APPROVED' },
            include: {
              categories: true,
              menu_customizations: {
                where: { status: 'APPROVED' } as any
              }
            },
            orderBy: { categories: { sortOrder: 'asc' } }
          }
        }
      } as any);

      if (!restaurant) {
        res.status(404).json({ message: 'Restaurant not found' });
        return;
      }

      res.json({ success: true, data: restaurant });
    } catch (error) {
      next(error);
    }
  }

  async getMenuByCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const idStr = Array.isArray(id) ? id[0] : id;
      const { categorySlug } = req.query;

      const menuItems = await prisma.menu_items.findMany({
        where: {
          restaurantId: idStr,
          available: true,
          status: 'APPROVED',
          ...(categorySlug && { categories: { slug: categorySlug as string } })
        },
        include: { 
          categories: true, 
          menu_customizations: {
            where: { status: 'APPROVED' } as any
          } 
        },
        orderBy: { popular: 'desc' }
      });

      res.json({ success: true, data: menuItems });
    } catch (error) {
      next(error);
    }
  }

  async getDeals(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { category, veg } = req.query;

      // Map categories mentioned in frontend to backend slugs
      const categoryMap: any = {
        'North Indian': 'north-indian',
        'South Indian & Thalis': ['south-indian', 'thalis'],
        'others': 'others' // Will handle differently
      };

      let categoryFilter: any = {};
      if (category && category !== 'others') {
        const slug = categoryMap[category as string];
        if (Array.isArray(slug)) {
          categoryFilter = { categories: { slug: { in: slug } } };
        } else if (slug) {
          categoryFilter = { categories: { slug: slug } };
        }
      }

      const deals = await prisma.menu_items.findMany({
        where: {
          available: true,
          status: 'APPROVED',
          OR: [
            { discountPercentage: { gt: 0 } },
            { originalPrice: { not: null } },
            { popular: true } // Fallback to popular if no explicit discount yet
          ],
          ...(veg === 'true' && { veg: true }),
          ...categoryFilter
        },
        include: {
          categories: true,
          restaurants: {
            select: {
              id: true,
              businessName: true,
              profileImage: true
            }
          }
        },
        orderBy: [
          { discountPercentage: 'desc' } as any,
          { popular: 'desc' }
        ],
        take: 20
      });

      res.json({ success: true, data: deals });
    } catch (error) {
      next(error);
    }
  }
}

export default new RestaurantsController();
