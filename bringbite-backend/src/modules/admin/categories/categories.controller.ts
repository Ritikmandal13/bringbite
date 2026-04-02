import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';
import { AppError } from '../../../middlewares/error.middleware';

export class AdminCategoriesController {
  // GET /api/admin/categories
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categories = await prisma.categories.findMany({
        orderBy: { sortOrder: 'asc' },
      });
      // Get menu item counts separately
      const counts = await prisma.menu_items.groupBy({
        by: ['categoryId'],
        _count: { id: true },
      });
      const countMap = Object.fromEntries(counts.map((c) => [c.categoryId, c._count.id]));
      const data = categories.map((cat) => ({ ...cat, menuItemCount: countMap[cat.id] ?? 0 }));
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/admin/categories
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, description, image, sortOrder } = req.body;
      if (!name?.trim()) throw new AppError('Category name is required', 400);

      const slug = name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

      const existing = await prisma.categories.findFirst({ where: { slug } });
      if (existing) throw new AppError('Category with this name already exists', 409);

      const category = await prisma.categories.create({
        data: {
          id: crypto.randomUUID(),
          name: name.trim(),
          slug,
          description: description || null,
          image: image || null,
          sortOrder: sortOrder ?? 0,
          isActive: true,
          updatedAt: new Date(),
        },
      });

      res.status(201).json({ success: true, message: 'Category created', data: category });
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/admin/categories/:id
  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const { name, description, image, sortOrder } = req.body;

      const existing = await prisma.categories.findUnique({ where: { id } });
      if (!existing) throw new AppError('Category not found', 404);

      const slug = name
        ? name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '')
        : existing.slug;

      if (name) {
        const conflict = await prisma.categories.findFirst({ where: { slug, NOT: { id } } });
        if (conflict) throw new AppError('Category with this name already exists', 409);
      }

      const updated = await prisma.categories.update({
        where: { id },
        data: {
          name: name?.trim() ?? existing.name,
          slug,
          description: description !== undefined ? description : existing.description,
          image: image !== undefined ? image : existing.image,
          sortOrder: sortOrder !== undefined ? sortOrder : existing.sortOrder,
          updatedAt: new Date(),
        },
      });

      res.json({ success: true, message: 'Category updated', data: updated });
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/admin/categories/:id/toggle
  async toggleStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const existing = await prisma.categories.findUnique({ where: { id } });
      if (!existing) throw new AppError('Category not found', 404);

      const updated = await prisma.categories.update({
        where: { id },
        data: { isActive: !existing.isActive, updatedAt: new Date() },
      });

      res.json({ success: true, message: `Category ${updated.isActive ? 'activated' : 'deactivated'}`, data: updated });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/admin/categories/:id
  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const existing = await prisma.categories.findUnique({ where: { id } });
      if (!existing) throw new AppError('Category not found', 404);

      const menuItemCount = await prisma.menu_items.count({ where: { categoryId: id } });
      if (menuItemCount > 0) {
        throw new AppError(`Cannot delete: ${menuItemCount} menu items use this category`, 400);
      }

      await prisma.categories.delete({ where: { id } });
      res.json({ success: true, message: 'Category deleted' });
    } catch (error) {
      next(error);
    }
  }
}

export const adminCategoriesController = new AdminCategoriesController();
