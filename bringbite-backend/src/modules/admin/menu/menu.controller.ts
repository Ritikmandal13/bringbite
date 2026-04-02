import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import { AppError } from '../../../middlewares/error.middleware';

export class AdminMenuController {
  // GET /api/admin/restaurants/:restaurantId/menu
  async getMenuItems(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { restaurantId } = req.params;

      const restaurant = await prisma.restaurants.findUnique({ where: { id: restaurantId } });
      if (!restaurant) throw new AppError('Restaurant not found', 404);

      const items = await prisma.menu_items.findMany({
        where: { restaurantId },
        include: { categories: true, menu_customizations: true },
        orderBy: { createdAt: 'desc' },
      });

      res.json({ success: true, data: items });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/admin/restaurants/:restaurantId/menu
  async createMenuItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { restaurantId } = req.params;
      const { name, categoryId, price, description, image, veg, popular, available, customizations } = req.body;

      const restaurant = await prisma.restaurants.findUnique({ where: { id: restaurantId } });
      if (!restaurant) throw new AppError('Restaurant not found', 404);

      if (!name || !categoryId || price === undefined) {
        throw new AppError('name, categoryId, and price are required', 400);
      }

      const parsedPrice = parseFloat(price);
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        throw new AppError('Price must be a valid positive number', 400);
      }

      const category = await prisma.categories.findUnique({ where: { id: categoryId } });
      if (!category) throw new AppError('Category not found', 404);

      const item = await prisma.menu_items.create({
        data: {
          id: crypto.randomUUID(),
          restaurantId,
          categoryId,
          name,
          price: parsedPrice,
          description: description || '',
          image: image || '',
          veg: veg !== undefined ? veg : true,
          popular: popular || false,
          available: available !== undefined ? available : true,
          updatedAt: new Date(),
          menu_customizations: customizations?.length
            ? {
                create: customizations.map((c: any) => ({
                  id: crypto.randomUUID(),
                  name: c.name,
                  price: parseFloat(c.price),
                  updatedAt: new Date(),
                })),
              }
            : undefined,
        },
        include: { categories: true, menu_customizations: true },
      });

      res.status(201).json({ success: true, message: 'Menu item created successfully', data: item });
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/admin/restaurants/:restaurantId/menu/:itemId
  async updateMenuItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { restaurantId, itemId } = req.params;
      const { name, categoryId, price, description, image, veg, popular, available, customizations } = req.body;

      const existing = await prisma.menu_items.findFirst({ where: { id: itemId, restaurantId } });
      if (!existing) throw new AppError('Menu item not found', 404);

      let parsedPrice: number | undefined;
      if (price !== undefined) {
        parsedPrice = parseFloat(price);
        if (isNaN(parsedPrice) || parsedPrice < 0) throw new AppError('Invalid price', 400);
      }

      if (customizations) {
        await prisma.menu_customizations.deleteMany({ where: { menuItemId: itemId } });
      }

      const updated = await prisma.menu_items.update({
        where: { id: itemId },
        data: {
          name, categoryId,
          price: parsedPrice !== undefined ? parsedPrice : existing.price,
          description, image, veg, popular, available,
          updatedAt: new Date(),
          menu_customizations: customizations?.length
            ? {
                create: customizations.map((c: any) => ({
                  id: crypto.randomUUID(),
                  name: c.name,
                  price: parseFloat(c.price),
                  updatedAt: new Date(),
                })),
              }
            : undefined,
        },
        include: { categories: true, menu_customizations: true },
      });

      res.json({ success: true, message: 'Menu item updated', data: updated });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/admin/restaurants/:restaurantId/menu/:itemId
  async deleteMenuItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { restaurantId, itemId } = req.params;

      const existing = await prisma.menu_items.findFirst({ where: { id: itemId, restaurantId } });
      if (!existing) throw new AppError('Menu item not found', 404);

      await prisma.menu_items.delete({ where: { id: itemId } });
      res.json({ success: true, message: 'Menu item deleted' });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/admin/categories - moved to categories controller
}

export const adminMenuController = new AdminMenuController();
