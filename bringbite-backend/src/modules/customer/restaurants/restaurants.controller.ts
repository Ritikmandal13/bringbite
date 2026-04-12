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
      });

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
          menu_items: {
            where: { available: true, status: 'APPROVED' },
            include: {
              categories: true,
              menu_customizations: true
            },
            orderBy: { categories: { sortOrder: 'asc' } }
          }
        }
      });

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
        include: { categories: true, menu_customizations: true },
        orderBy: { popular: 'desc' }
      });

      res.json({ success: true, data: menuItems });
    } catch (error) {
      next(error);
    }
  }
}

export default new RestaurantsController();
