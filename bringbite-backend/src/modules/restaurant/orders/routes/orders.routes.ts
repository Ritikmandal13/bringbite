import { Router } from 'express';
import ordersController from '../controllers/orders.controller';
import { validate } from '../../../../middlewares/validate.middleware';
import { validateCreateOrder, validateUpdateStatus, validateGetAllOrders } from '../validators/orders.validator';

const router = Router();

router.get('/', validateGetAllOrders, validate, ordersController.getAll);
router.post('/', validateCreateOrder, validate, ordersController.create);
router.get('/stats', ordersController.getStats);
router.get('/:id', ordersController.getById);
router.patch('/:id/status', validateUpdateStatus, validate, ordersController.updateStatus);

export default router;
