import { Router } from 'express';
import * as ctrl from '../controllers/billsController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { inquireSchema, payBillSchema } from '../validators/bills.js';

const router = Router();

router.use(requireAuth);

router.post('/inquire', validate(inquireSchema), ctrl.inquire);
router.post('/pay', validate(payBillSchema), ctrl.pay);

export default router;
