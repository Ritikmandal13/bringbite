import { Router } from 'express';
import { adminRestaurantController } from './restaurant.controller';

const router = Router();

// Create new restaurant
router.post('/', adminRestaurantController.create);

// Get all restaurants
router.get('/', adminRestaurantController.getAll);

// Get single restaurant
router.get('/:id', adminRestaurantController.getById);

// Update restaurant status
router.patch('/:id/status', adminRestaurantController.updateStatus);

// Delete restaurant
router.delete('/:id', adminRestaurantController.delete);

export default router;
