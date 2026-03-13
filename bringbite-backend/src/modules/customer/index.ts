import { Router } from 'express';
import { restaurantsRoutes } from './restaurants';
import { categoriesRoutes } from './categories';

const router = Router();

router.use('/restaurants', restaurantsRoutes);
router.use('/categories', categoriesRoutes);

export default router;
