import { Router } from 'express';
import * as ctrl from '../controllers/accountsController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { addAccountSchema } from '../validators/accounts.js';

const router = Router();

router.use(requireAuth);

router.get('/', ctrl.getAccounts);
router.get('/:id', ctrl.getAccount);
router.post('/', validate(addAccountSchema), ctrl.addAccount);

export default router;
