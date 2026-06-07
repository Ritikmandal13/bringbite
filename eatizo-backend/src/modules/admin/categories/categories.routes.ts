import { Router } from 'express';
import { adminCategoriesController } from './categories.controller';
import { authenticate, authorize } from '../../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/', adminCategoriesController.getAll);
router.post('/', adminCategoriesController.create);
router.patch('/:id', adminCategoriesController.update);
router.patch('/:id/toggle', adminCategoriesController.toggleStatus);
router.delete('/:id', adminCategoriesController.delete);

export default router;
