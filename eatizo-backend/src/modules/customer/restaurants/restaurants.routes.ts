import { Router } from 'express';
import restaurantsController from './restaurants.controller';

const router = Router();

// Public routes - no auth required
router.get('/deals', restaurantsController.getDeals.bind(restaurantsController));
router.get('/', restaurantsController.getAll.bind(restaurantsController));
router.get('/:id', restaurantsController.getById.bind(restaurantsController));
router.get('/:id/menu', restaurantsController.getMenuByCategory.bind(restaurantsController));

export default router;
