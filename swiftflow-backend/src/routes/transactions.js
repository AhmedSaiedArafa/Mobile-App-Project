import { Router } from 'express';
import * as ctrl from '../controllers/transactionsController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateQuery } from '../middleware/validate.js';
import { paginationSchema } from '../validators/common.js';

const router = Router();

router.use(requireAuth);

router.get('/', validateQuery(paginationSchema), ctrl.getTransactions);
router.get('/:id', ctrl.getTransaction);
router.get('/:id/receipt', ctrl.getReceipt);
router.post('/:id/receipt', ctrl.saveReceipt);

export default router;
