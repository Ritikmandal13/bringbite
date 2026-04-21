import { Request, Response } from 'express';
import prisma from '../../../config/database';

class CommissionController {
  /**
   * Get all commission rules
   */
  async getAllRules(req: Request, res: Response) {
    try {
      const { search } = req.query;

      const rules = await prisma.delivery_commission_rules.findMany({
        where: search ? {
          name: { contains: String(search) }
        } : {},
        orderBy: {
          minDistance: 'asc'
        }
      });

      res.json({
        success: true,
        data: rules
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch commission rules',
        error: error.message
      });
    }
  }

  /**
   * Create or update a commission rule
   */
  async upsertRule(req: Request, res: Response) {
    try {
      const { id, name, minDistance, maxDistance, commissionPerKm, basePayout, isActive } = req.body;

      if (!name || minDistance === undefined) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields'
        });
      }

      const data = {
        name,
        minDistance: parseFloat(minDistance),
        maxDistance: maxDistance ? parseFloat(maxDistance) : null,
        commissionPerKm: parseFloat(commissionPerKm),
        basePayout: parseFloat(basePayout),
        isActive: isActive !== undefined ? Boolean(isActive) : true
      };

      let rule;
      if (id) {
        rule = await prisma.delivery_commission_rules.update({
          where: { id },
          data
        });
      } else {
        rule = await prisma.delivery_commission_rules.create({
          data
        });
      }

      res.json({
        success: true,
        message: `Commission rule ${id ? 'updated' : 'created'} successfully`,
        data: rule
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to save commission rule',
        error: error.message
      });
    }
  }

  /**
   * Toggle rule status
   */
  async toggleStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { isActive } = req.body;

      const rule = await prisma.delivery_commission_rules.update({
        where: { id: id as string },
        data: { isActive: Boolean(isActive) }
      });

      res.json({
        success: true,
        message: 'Rule status updated',
        data: rule
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to toggle status',
        error: error.message
      });
    }
  }

  /**
   * Delete a rule
   */
  async deleteRule(req: Request, res: Response) {
    try {
      const { id } = req.params;

      await prisma.delivery_commission_rules.delete({
        where: { id: id as string }
      });

      res.json({
        success: true,
        message: 'Commission rule deleted successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to delete rule',
        error: error.message
      });
    }
  }
}

export default new CommissionController();
