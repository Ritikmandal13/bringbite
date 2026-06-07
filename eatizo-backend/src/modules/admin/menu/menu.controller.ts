import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import { AppError } from '../../../middlewares/error.middleware';

export class AdminMenuController {
  // GET /api/admin/restaurants/:restaurantId/menu
  async getMenuItems(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { restaurantId } = req.params;

      const restaurant = await (prisma.restaurants as any).findUnique({ where: { id: restaurantId as string } });
      if (!restaurant) throw new AppError('Restaurant not found', 404);

      const items = await prisma.menu_items.findMany({
        where: { restaurantId: restaurantId as string },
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

      const restaurant = await (prisma.restaurants as any).findUnique({ where: { id: restaurantId as string } });
      if (!restaurant) throw new AppError('Restaurant not found', 404);

      if (!name || !categoryId || price === undefined) {
        throw new AppError('name, categoryId, and price are required', 400);
      }

      const parsedPrice = parseFloat(price);
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        throw new AppError('Price must be a valid positive number', 400);
      }

      const category = await prisma.categories.findUnique({ where: { id: categoryId as string } });
      if (!category) throw new AppError('Category not found', 404);

      const item = await prisma.menu_items.create({
        data: {
          id: crypto.randomUUID(),
          restaurantId: restaurantId as string,
          categoryId: categoryId as string,
          name,
          price: parsedPrice,
          description: description || '',
          image: image || '',
          veg: veg !== undefined ? veg : true,
          popular: popular || false,
          available: available !== undefined ? available : true,
          status: 'APPROVED', // Admin-added items are auto-approved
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

      const existing = await (prisma.menu_items as any).findFirst({ where: { id: itemId as string, restaurantId: restaurantId as string } });
      if (!existing) throw new AppError('Menu item not found', 404);

      let parsedPrice: number | undefined;
      if (price !== undefined) {
        parsedPrice = parseFloat(price);
        if (isNaN(parsedPrice) || parsedPrice < 0) throw new AppError('Invalid price', 400);
      }

      if (customizations) {
        await prisma.menu_customizations.deleteMany({ where: { menuItemId: itemId as string } });
      }

      const updated = await prisma.menu_items.update({
        where: { id: itemId as string },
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

  // PATCH /api/admin/restaurants/:restaurantId/menu/:itemId/status
  async updateMenuItemStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { restaurantId, itemId } = req.params;
      const { status } = req.body;

      if (!status || !['PENDING', 'APPROVED', 'REJECTED'].includes(status)) {
        throw new AppError('Valid status is required', 400);
      }

      const existing = await (prisma.menu_items as any).findFirst({ where: { id: itemId as string, restaurantId: restaurantId as string } });
      if (!existing) throw new AppError('Menu item not found', 404);

      const updated = await prisma.menu_items.update({
        where: { id: itemId as string },
        data: { status: status as any, updatedAt: new Date() },
      });

      res.json({ success: true, message: `Menu item status updated to ${status}`, data: updated });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/admin/menu/all
  async getAllMenuItems(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status } = req.query;
      const items = await prisma.menu_items.findMany({
        where: status ? { status: status as any } : {},
        include: {
          restaurants: { select: { businessName: true } },
          categories: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      res.json({ success: true, data: items });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/admin/menu/addons
  async getAllAddons(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const addons = await prisma.menu_customizations.findMany({
        include: {
          menu_items: {
            include: { restaurants: { select: { businessName: true } } }
          }
        },
        orderBy: { createdAt: 'desc' },
      });

      res.json({ success: true, data: addons });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/admin/menu/addons/:id
  async deleteAddon(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await prisma.menu_customizations.delete({ where: { id: id as string } });
      res.json({ success: true, message: 'Addon deleted' });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/admin/restaurants/:restaurantId/menu/:itemId
  async deleteMenuItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { restaurantId, itemId } = req.params;

      const existing = await prisma.menu_items.findFirst({ where: { id: itemId as string, restaurantId: restaurantId as string } });
      if (!existing) throw new AppError('Menu item not found', 404);

      await prisma.menu_items.delete({ where: { id: itemId as string } });
      res.json({ success: true, message: 'Menu item deleted' });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/admin/menu/pending
  async getPendingItems(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const items = await prisma.menu_items.findMany({
        where: { status: 'PENDING' },
        include: {
          restaurants: { select: { id: true, businessName: true } },
          categories: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      // Map to match frontend expectations if necessary, or just send raw
      res.json({ success: true, data: items });
    } catch (error) {
      next(error);
    }
  }

  // GET /api/admin/categories - moved to categories controller
}

export const adminMenuController = new AdminMenuController();
