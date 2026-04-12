import { Request, Response, NextFunction } from 'express';
import prisma from '../../../../config/database';

export class CategoryController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categories = await prisma.categories.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' }
      });
      res.json({ success: true, data: categories });
    } catch (error) { next(error); }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, description } = req.body;
      if (!name) { res.status(400).json({ message: 'Category name is required' }); return; }

      const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
      const existing = await prisma.categories.findFirst({ where: { slug } });
      if (existing) { res.status(400).json({ message: 'Category already exists' }); return; }

      const category = await prisma.categories.create({
        data: { id: crypto.randomUUID(), name, slug, description: description || null, updatedAt: new Date() }
      });

      res.status(201).json({ success: true, message: 'Category created', data: category });
    } catch (error) { next(error); }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { name, description } = req.body;
      if (!id) { res.status(400).json({ message: 'Invalid category ID' }); return; }

      const existing = await prisma.categories.findFirst({ where: { id } });
      if (!existing) { res.status(404).json({ message: 'Category not found' }); return; }

      const slug = name ? name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '') : existing.slug;
      const updated = await prisma.categories.update({
        where: { id },
        data: { name: name || existing.name, slug, description: description !== undefined ? description : existing.description, updatedAt: new Date() }
      });

      res.json({ success: true, message: 'Category updated', data: updated });
    } catch (error) { next(error); }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      if (!id) { res.status(400).json({ message: 'Invalid category ID' }); return; }

      const count = await prisma.menu_items.count({ where: { categoryId: id } });
      if (count > 0) { res.status(400).json({ message: 'Cannot delete category with existing menu items' }); return; }

      await prisma.categories.delete({ where: { id } });
      res.json({ success: true, message: 'Category deleted' });
    } catch (error) { next(error); }
  }
}

export default new CategoryController();
