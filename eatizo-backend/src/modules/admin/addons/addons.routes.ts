import { Router } from 'express';
import addonsController from './addons.controller';

const router = Router();

router.get('/', addonsController.getAll);
router.patch('/:id/status', addonsController.updateStatus);

export default router;
