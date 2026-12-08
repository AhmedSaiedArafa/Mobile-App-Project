import { Router } from 'express';
import * as ctrl from '../controllers/devicesController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);

router.get('/', ctrl.getDevices);
router.delete('/others', ctrl.removeOtherDevices);
router.delete('/:id', ctrl.removeDevice);

export default router;
