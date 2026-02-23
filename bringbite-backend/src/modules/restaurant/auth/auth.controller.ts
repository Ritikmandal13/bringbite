import { Request, Response, NextFunction } from 'express';

export class AuthController {
  // TODO: Implement register method
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(501).json({ message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  }

  // TODO: Implement login method
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(501).json({ message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  }
}

export default new AuthController();
