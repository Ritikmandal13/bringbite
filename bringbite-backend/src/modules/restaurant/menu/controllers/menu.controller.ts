import { Request, Response, NextFunction } from 'express';
import prisma from '../../../../config/database';

export class MenuController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      const items = await prisma.menu_items.findMany({
        where: { restaurantId },
        include: { category: true, customizations: true },
        orderBy: { createdAt: 'desc' }
      });

      res.json({ success: true, data: items });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      if (!restaurantId) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      const { name, categoryId, price, description, image, veg, popular, available, isTiffin, mealType, planType, customizations } = req.body;

      if (!name || !categoryId || price === undefined) {
        res.status(400).json({ message: 'Name, category, and price are required' });
        return;
      }

      const parsedPrice = parseFloat(price);
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        res.status(400).json({ message: 'Price must be a valid positive number' });
        return;
      }

      // Validate customizations if provided
      if (customizations?.length) {
        for (const c of customizations) {
          const cPrice = parseFloat(c.price);
          if (isNaN(cPrice) || cPrice < 0) {
            res.status(400).json({ message: 'Customization prices must be valid positive numbers' });
            return;
          }
        }
      }

      const item = await prisma.menu_items.create({
        data: {
          restaurantId,
          categoryId,
          name,
          price: parsedPrice,
          description: description || '',
          image: image || '',
          veg: veg !== undefined ? veg : true,
          popular: popular || false,
          available: available !== undefined ? available : true,
          isTiffin: isTiffin || false,
          mealType: mealType || null,
          planType: planType || null,
          customizations: customizations?.length ? {
            create: customizations.map((c: any) => ({ name: c.name, price: parseFloat(c.price) }))
          } : undefined
        },
        include: { category: true, customizations: true }
      });

      res.status(201).json({ success: true, message: 'Menu item created successfully', data: item });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      if (!restaurantId) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      if (!id) {
        res.status(400).json({ message: 'Invalid item ID' });
        return;
      }

      const existing = await prisma.menu_items.findFirst({ where: { id, restaurantId } });
      if (!existing) {
        res.status(404).json({ message: 'Menu item not found' });
        return;
      }

      const { name, categoryId, price, description, image, veg, popular, available, isTiffin, mealType, planType, customizations } = req.body;

      let parsedPrice: number | undefined;
      if (price !== undefined) {
        parsedPrice = parseFloat(price);
        if (isNaN(parsedPrice) || parsedPrice < 0) {
          res.status(400).json({ message: 'Price must be a valid positive number' });
          return;
        }
      }

      // Validate customizations if provided
      if (customizations?.length) {
        for (const c of customizations) {
          const cPrice = parseFloat(c.price);
          if (isNaN(cPrice) || cPrice < 0) {
            res.status(400).json({ message: 'Customization prices must be valid positive numbers' });
            return;
          }
        }
      }

      // TODO: maybe batch this operation?
      if (customizations) {
        await prisma.menuCustomization.deleteMany({ where: { menuItemId: id } });
      }

      const updated = await prisma.menu_items.update({
        where: { id },
        data: {
          name, categoryId,
          price: parsedPrice !== undefined ? parsedPrice : existing.price,
          description, image, veg, popular, available, isTiffin, mealType, planType,
          customizations: customizations?.length ? {
            create: customizations.map((c: any) => ({ name: c.name, price: parseFloat(c.price) }))
          } : undefined
        },
        include: { category: true, customizations: true }
      });

      res.json({ success: true, message: 'Menu item updated successfully', data: updated });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      if (!restaurantId) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      if (!id) {
        res.status(400).json({ message: 'Invalid item ID' });
        return;
      }

      const existing = await prisma.menu_items.findFirst({ where: { id, restaurantId } });
      if (!existing) {
        res.status(404).json({ message: 'Menu item not found' });
        return;
      }

      await prisma.menu_items.delete({ where: { id } });
      res.json({ success: true, message: 'Menu item deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  async toggleAvailability(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = req.user?.id;
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      if (!restaurantId) {
        res.status(401).json({ message: 'Restaurant not authenticated' });
        return;
      }

      if (!id) {
        res.status(400).json({ message: 'Invalid item ID' });
        return;
      }

      const existing = await prisma.menu_items.findFirst({ where: { id, restaurantId } });
      if (!existing) {
        res.status(404).json({ message: 'Menu item not found' });
        return;
      }

      const updated = await prisma.menu_items.update({
        where: { id },
        data: { available: !existing.available },
        include: { category: true, customizations: true }
      });

      res.json({ success: true, message: 'Availability updated', data: updated });
    } catch (error) {
      next(error);
    }
  }

  async uploadImage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({ message: 'No image file provided' });
        return;
      }

      const imageUrl = `/uploads/menu-items/${req.file.filename}`;
      res.json({
        success: true,
        message: 'Image uploaded successfully',
        data: { url: imageUrl, filename: req.file.filename }
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new MenuController();

