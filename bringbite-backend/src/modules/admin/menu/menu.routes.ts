import { Router } from 'express';
import { adminMenuController } from './menu.controller';
import { authenticate, authorize } from '../../../middlewares/auth.middleware';

const router = Router();

// All routes require admin auth
router.use(authenticate, authorize('ADMIN'));

// Menu items per restaurant
router.get('/restaurants/:restaurantId/menu', adminMenuController.getMenuItems);
router.get('/pending', adminMenuController.getPendingItems);
router.get('/all', adminMenuController.getAllMenuItems);
router.get('/addons', adminMenuController.getAllAddons);
router.delete('/addons/:id', adminMenuController.deleteAddon);
router.post('/restaurants/:restaurantId/menu', adminMenuController.createMenuItem);
router.patch('/restaurants/:restaurantId/menu/:itemId', adminMenuController.updateMenuItem);
router.patch('/restaurants/:restaurantId/menu/:itemId/status', adminMenuController.updateMenuItemStatus);
router.delete('/restaurants/:restaurantId/menu/:itemId', adminMenuController.deleteMenuItem);

export default router;
