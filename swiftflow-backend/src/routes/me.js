import { Router } from 'express';
import * as ctrl from '../controllers/meController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { updateSettingsSchema, changePinSchema } from '../validators/me.js';

const router = Router();

router.use(requireAuth);

router.get('/', ctrl.getProfile);
router.patch('/settings', validate(updateSettingsSchema), ctrl.updateSettings);
router.post('/change-pin', validate(changePinSchema), ctrl.changePin);

export default router;
