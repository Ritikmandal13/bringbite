import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';

export class CategoriesController {
  // Get all active categories
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categories = await prisma.category.findMany({
        where: {
          isActive: true
        },
        orderBy: {
          sortOrder: 'asc'
        },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          image: true,
          sortOrder: true
        }
      });

      res.json({
        success: true,
        data: categories
      });
    } catch (error) {
      next(error);
    }
  }

  // Get category with restaurants that have items in this category
  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { slug } = req.params;

      const category = await prisma.category.findFirst({
        where: {
          slug: slug as string,
          isActive: true
        },
        include: {
          menuItems: {
            where: {
              available: true,
              restaurant: {
                isActive: true,
                status: 'APPROVED'
              }
            },
            include: {
              restaurant: {
                select: {
                  id: true,
                  businessName: true,
                  address: true,
                  city: true
                }
              }
            },
            take: 50
          }
        }
      });

      if (!category) {
        res.status(404).json({ message: 'Category not found' });
        return;
      }

      res.json({
        success: true,
        data: category
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new CategoriesController();
