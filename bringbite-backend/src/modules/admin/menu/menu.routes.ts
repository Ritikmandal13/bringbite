import { Router } from 'express';
import { adminMenuController } from './menu.controller';
import { authenticate, authorize } from '../../../middlewares/auth.middleware';

const router = Router();

// All routes require admin auth
router.use(authenticate, authorize('ADMIN'));

// Menu items per restaurant
router.get('/restaurants/:restaurantId/menu', adminMenuController.getMenuItems);
router.post('/restaurants/:restaurantId/menu', adminMenuController.createMenuItem);
router.patch('/restaurants/:restaurantId/menu/:itemId', adminMenuController.updateMenuItem);
router.delete('/restaurants/:restaurantId/menu/:itemId', adminMenuController.deleteMenuItem);

export default router;
