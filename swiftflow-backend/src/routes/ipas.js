import { Router } from 'express';
import * as ctrl from '../controllers/ipasController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { createIpaSchema } from '../validators/ipas.js';

const router = Router();

router.get('/check', requireAuth, ctrl.checkAvailability);
router.get('/resolve', requireAuth, ctrl.resolveIPA);

router.use(requireAuth);

router.get('/', ctrl.getIPAs);
router.post('/', validate(createIpaSchema), ctrl.createIPA);
router.patch('/:id/default', ctrl.setDefault);
router.delete('/:id', ctrl.deleteIPA);

export default router;
