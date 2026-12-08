import { Router } from 'express';
import * as ctrl from '../controllers/recipientsController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { addRecipientSchema, updateFavoriteSchema } from '../validators/recipients.js';

const router = Router();

router.use(requireAuth);

router.get('/', ctrl.getRecipients);
router.post('/', validate(addRecipientSchema), ctrl.addRecipient);
router.patch('/:id/favorite', validate(updateFavoriteSchema), ctrl.updateFavorite);

export default router;
