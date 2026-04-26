import { Request, Response, NextFunction } from 'express';
import prisma from '../../../../config/database';

export class MenuController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) { res.status(401).json({ message: 'Restaurant not authenticated' }); return; }

      const items = await prisma.menu_items.findMany({
        where: { restaurantId },
        include: { categories: true, menu_customizations: true },
        orderBy: { createdAt: 'desc' }
      });

      res.json({ success: true, data: items });
    } catch (error) { next(error); }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) { res.status(401).json({ message: 'Restaurant not authenticated' }); return; }

      const { name, categoryId, price, description, image, veg, popular, available, isTiffin, mealType, planType, customizations } = req.body;
      if (!name || !categoryId || price === undefined) { res.status(400).json({ message: 'Name, category, and price are required' }); return; }

      const parsedPrice = parseFloat(price);
      if (isNaN(parsedPrice) || parsedPrice < 0) { res.status(400).json({ message: 'Price must be a valid positive number' }); return; }

      const item = await prisma.menu_items.create({
        data: {
          id: crypto.randomUUID(),
          restaurantId, categoryId, name,
          price: parsedPrice,
          description: description || '',
          image: image || '',
          veg: veg !== undefined ? veg : true,
          popular: popular || false,
          available: available !== undefined ? available : true,
          isTiffin: isTiffin || false,
          mealType: mealType || null,
          planType: planType || null,
          status: 'PENDING', // Needs admin approval before visible to customers
          updatedAt: new Date(),
          menu_customizations: customizations?.length ? {
            create: customizations.map((c: any) => ({ id: crypto.randomUUID(), name: c.name, price: parseFloat(c.price), updatedAt: new Date() }))
          } : undefined
        },
        include: { categories: true, menu_customizations: true }
      });

      res.status(201).json({ success: true, message: 'Menu item created successfully', data: item });
    } catch (error) { next(error); }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      if (!restaurantId) { res.status(401).json({ message: 'Restaurant not authenticated' }); return; }
      if (!id) { res.status(400).json({ message: 'Invalid item ID' }); return; }

      const existing = await prisma.menu_items.findFirst({ where: { id, restaurantId } });
      if (!existing) { res.status(404).json({ message: 'Menu item not found' }); return; }

      const { name, categoryId, price, description, image, veg, popular, available, isTiffin, mealType, planType, customizations } = req.body;
      let parsedPrice: number | undefined;
      if (price !== undefined) {
        parsedPrice = parseFloat(price);
        if (isNaN(parsedPrice) || parsedPrice < 0) { res.status(400).json({ message: 'Price must be a valid positive number' }); return; }
      }

      // We'll handle customizations in the nested write
      const updated = await prisma.menu_items.update({
        where: { id },
        data: {
          name, categoryId,
          price: parsedPrice !== undefined ? parsedPrice : existing.price,
          description, image, veg, popular, available, isTiffin, mealType, planType,
          updatedAt: new Date(),
          menu_customizations: customizations ? {
            deleteMany: {
              id: { notIn: customizations.filter((c: any) => c.id).map((c: any) => c.id) }
            },
            create: customizations.filter((c: any) => !c.id).map((c: any) => ({
              id: crypto.randomUUID(), name: c.name, price: parseFloat(c.price), updatedAt: new Date()
            })),
            update: customizations.filter((c: any) => c.id).map((c: any) => ({
              where: { id: c.id },
              data: { name: c.name, price: parseFloat(c.price), updatedAt: new Date() }
            }))
          } : undefined
        },
        include: { categories: true, menu_customizations: true }
      });

      res.json({ success: true, message: 'Menu item updated successfully', data: updated });
    } catch (error) { next(error); }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      if (!restaurantId) { res.status(401).json({ message: 'Restaurant not authenticated' }); return; }
      if (!id) { res.status(400).json({ message: 'Invalid item ID' }); return; }

      const existing = await prisma.menu_items.findFirst({ where: { id, restaurantId } });
      if (!existing) { res.status(404).json({ message: 'Menu item not found' }); return; }

      await prisma.menu_items.delete({ where: { id } });
      res.json({ success: true, message: 'Menu item deleted successfully' });
    } catch (error) { next(error); }
  }

  async toggleAvailability(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      if (!restaurantId) { res.status(401).json({ message: 'Restaurant not authenticated' }); return; }
      if (!id) { res.status(400).json({ message: 'Invalid item ID' }); return; }

      const existing = await prisma.menu_items.findFirst({ where: { id, restaurantId } });
      if (!existing) { res.status(404).json({ message: 'Menu item not found' }); return; }

      const updated = await prisma.menu_items.update({
        where: { id },
        data: { available: !existing.available, updatedAt: new Date() },
        include: { categories: true, menu_customizations: true }
      });

      res.json({ success: true, message: 'Availability updated', data: updated });
    } catch (error) { next(error); }
  }

  async uploadImage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) { res.status(400).json({ message: 'No image file provided' }); return; }
      const imageUrl = `/uploads/menu-items/${req.file.filename}`;
      res.json({ success: true, message: 'Image uploaded successfully', data: { url: imageUrl, filename: req.file.filename } });
    } catch (error) { next(error); }
  }
}

export default new MenuController();
