import { Request, Response, NextFunction } from 'express';
import prisma from '../../../../config/database';

export class CategoryController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = (req as any).user?.id;
      
      if (!restaurantId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      const categories = await prisma.category.findMany({
        where: { restaurantId, isActive: true },
        include: { _count: { select: { menuItems: true } } },
        orderBy: { sortOrder: 'asc' }
      });

      res.json({ success: true, data: categories });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = (req as any).user?.id;
      const { name, description } = req.body;

      if (!restaurantId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      if (!name) {
        res.status(400).json({ message: 'Category name is required' });
        return;
      }

      const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
      
      const existing = await prisma.category.findFirst({
        where: { restaurantId, slug }
      });
      
      if (existing) {
        res.status(400).json({ message: 'Category already exists' });
        return;
      }

      const category = await prisma.category.create({
        data: { 
          name, 
          slug, 
          description: description || null,
          restaurantId
        }
      });

      res.status(201).json({ success: true, message: 'Category created', data: category });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = (req as any).user?.id;
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { name, description } = req.body;

      if (!restaurantId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      if (!id) {
        res.status(400).json({ message: 'Invalid category ID' });
        return;
      }

      const existing = await prisma.category.findFirst({ 
        where: { id, restaurantId } 
      });
      
      if (!existing) {
        res.status(404).json({ message: 'Category not found' });
        return;
      }

      const slug = name ? name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '') : existing.slug;

      const updated = await prisma.category.update({
        where: { id },
        data: { name: name || existing.name, slug, description: description !== undefined ? description : existing.description }
      });

      res.json({ success: true, message: 'Category updated', data: updated });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const restaurantId = (req as any).user?.id;
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      if (!restaurantId) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }

      if (!id) {
        res.status(400).json({ message: 'Invalid category ID' });
        return;
      }

      const existing = await prisma.category.findFirst({
        where: { id, restaurantId },
        include: { _count: { select: { menuItems: true } } }
      });

      if (!existing) {
        res.status(404).json({ message: 'Category not found' });
        return;
      }

      if (existing._count.menuItems > 0) {
        res.status(400).json({ message: 'Cannot delete category with existing menu items' });
        return;
      }

      await prisma.category.delete({ where: { id } });
      res.json({ success: true, message: 'Category deleted' });
    } catch (error) {
      next(error);
    }
  }
}

export default new CategoryController();
