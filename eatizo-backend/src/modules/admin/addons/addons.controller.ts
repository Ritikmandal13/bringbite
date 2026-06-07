import { Request, Response, NextFunction } from 'express';
import prisma from '../../../config/database';

export class AddonsController {
  // Fetch all customizations, optionally grouped or filtered by status
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status } = req.query;
      
      const filter: any = {};
      if (status && typeof status === 'string') {
        filter.status = status.toUpperCase();
      }

      const addons = await prisma.menu_customizations.findMany({
        where: filter,
        include: {
          menu_items: {
            include: {
              restaurant: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      // Map to a cleaner format for the frontend
      const formattedAddons = addons.map((addon: any) => ({
        id: addon.id,
        name: addon.name,
        price: addon.price,
        status: addon.status,
        createdAt: addon.createdAt,
        menuItem: addon.menu_items?.name || 'Unknown',
        restaurantName: addon.menu_items?.restaurant?.businessName || 'Unknown',
        restaurantId: addon.menu_items?.restaurantId || null
      }));

      res.json({ success: true, data: formattedAddons });
    } catch (error) {
      next(error);
    }
  }

  // Update status (Approve or Reject)
  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { status } = req.body;

      if (!id) {
        res.status(400).json({ message: 'Invalid addon ID' });
        return;
      }

      if (!status || !['PENDING', 'APPROVED', 'REJECTED'].includes(status.toUpperCase())) {
        res.status(400).json({ message: 'Invalid status' });
        return;
      }

      const addon = await prisma.menu_customizations.findUnique({ where: { id } });
      if (!addon) {
        res.status(404).json({ message: 'Addon not found' });
        return;
      }

      const updated = await prisma.menu_customizations.update({
        where: { id },
        data: { status: status.toUpperCase(), updatedAt: new Date() }
      });

      res.json({ success: true, message: `Addon status updated to ${updated.status}`, data: updated });
    } catch (error) {
      next(error);
    }
  }
}

export default new AddonsController();
