import { Router } from 'express';
import * as ctrl from '../controllers/notificationsController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateQuery } from '../middleware/validate.js';
import { paginationSchema } from '../validators/common.js';

const router = Router();

router.use(requireAuth);

router.get('/', validateQuery(paginationSchema), ctrl.getNotifications);
router.patch('/read-all', ctrl.markAllRead);
router.patch('/:id/read', ctrl.markRead);
router.delete('/:id', ctrl.deleteNotification);

export default router;
