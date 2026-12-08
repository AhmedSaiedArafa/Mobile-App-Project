import { Router } from 'express';
import * as ctrl from '../controllers/transfersController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { ownTransferSchema, transferSchema } from '../validators/transfers.js';

const router = Router();

router.use(requireAuth);

router.post('/', validate(transferSchema), ctrl.transfer);
router.post('/own', validate(ownTransferSchema), ctrl.ownTransfer);
router.get('/resolve-mobile', ctrl.resolveMobile);

export default router;
