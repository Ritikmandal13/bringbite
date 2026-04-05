import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';

export class RestaurantsController {
  // Get all restaurants with their menu items
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { category, veg } = req.query;

      const where: any = {
        isActive: true,
        status: 'APPROVED'
      };

      const restaurants = await (prisma.restaurants as any).findMany({
        where,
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
          menuItems: {
            where: {
              available: true,
              status: 'APPROVED',
              ...(category && { category: { slug: category as string } }),
              ...(veg === 'true' && { veg: true })
            },
            include: {
              category: true
            },
            take: 10
          }
        }
      });

      // Return all restaurants, even without menu items
      res.json({
        success: true,
        data: restaurants
      });
    } catch (error) {
      next(error);
    }
  }

  // Get single restaurant with full menu
  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const restaurant = await (prisma.restaurants as any).findFirst({
        where: {
          id: id as string,
          isActive: true,
          status: 'APPROVED'
        },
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
          menuItems: {
            where: {
              available: true,
              status: 'APPROVED'
            },
            include: {
              category: true,
              customizations: true
            },
            orderBy: {
              category: {
                sortOrder: 'asc'
              }
            }
          }
        }
      });

      if (!restaurant) {
        res.status(404).json({ message: 'Restaurant not found' });
        return;
      }

      res.json({
        success: true,
        data: restaurant
      });
    } catch (error) {
      next(error);
    }
  }

  // Get menu items by category
  async getMenuByCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { categorySlug } = req.query;

      const menuItems = await (prisma.menu_items as any).findMany({
        where: {
          restaurantId: id as string,
          available: true,
          status: 'APPROVED' as any,
          ...(categorySlug && {
            category: {
              slug: categorySlug as string
            }
          })
        },
        include: {
          category: true,
          customizations: true
        },
        orderBy: {
          popular: 'desc'
        }
      });

      res.json({
        success: true,
        data: menuItems
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new RestaurantsController();

