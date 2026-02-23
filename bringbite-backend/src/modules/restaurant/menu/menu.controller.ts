import { Request, Response, NextFunction } from 'express';

export class MenuController {
  // TODO: Implement getAll method
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(501).json({ message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  }

  // TODO: Implement create method
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(501).json({ message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  }

  // TODO: Implement update method
  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(501).json({ message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  }

  // TODO: Implement delete method
  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(501).json({ message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  }

  // TODO: Implement toggleAvailability method
  async toggleAvailability(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(501).json({ message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  }
}

export default new MenuController();
