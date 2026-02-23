import { Router } from 'express';
import menuController from './menu.controller';

const router = Router();

router.get('/', menuController.getAll);
router.post('/', menuController.create);
router.put('/:id', menuController.update);
router.delete('/:id', menuController.delete);
router.patch('/:id/toggle', menuController.toggleAvailability);

export default router;
