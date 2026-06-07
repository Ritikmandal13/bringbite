import { Router } from 'express';
import deliveryRoutes from './delivery/delivery.routes';
import restaurantRoutes from './restaurant/restaurant.routes';
import commissionRoutes from './commission/commission.routes';
import menuRoutes from './menu/menu.routes';
import categoriesRoutes from './categories/categories.routes';
import orderRoutes from './orders/orders.routes';
import authRoutes from './auth/auth.routes';
import { adminSettingsRoutes } from './settings/settings.routes';
import zonesRoutes from './zones/zones.routes';
import promotionsRoutes from './promotions/promotions.routes';
import addonsRoutes from './addons/addons.routes';


const router = Router();

// Admin routes
router.use('/auth', authRoutes);
router.use('/orders', orderRoutes);
router.use('/delivery', deliveryRoutes);
router.use('/restaurants', restaurantRoutes);
router.use('/commission', commissionRoutes);
router.use('/categories', categoriesRoutes);
router.use('/menu', menuRoutes);
router.use('/settings', adminSettingsRoutes);
router.use('/zones', zonesRoutes);
router.use('/promotions', promotionsRoutes);
router.use('/addons', addonsRoutes);


export default router;
