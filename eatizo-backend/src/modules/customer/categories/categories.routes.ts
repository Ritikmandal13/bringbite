import { Router } from 'express';
import categoriesController from './categories.controller';

const router = Router();

// Public routes
router.get('/', categoriesController.getAll.bind(categoriesController));
router.get('/:slug', categoriesController.getById.bind(categoriesController));

export default router;
