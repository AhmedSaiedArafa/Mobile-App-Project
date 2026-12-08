import { Router } from 'express';
import * as ctrl from '../controllers/catalogController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { savedBillerSchema, ticketSchema } from '../validators/common.js';

const router = Router();

router.get('/config', ctrl.getConfig);
router.get('/banks', ctrl.getBanks);
router.get('/bill-categories', ctrl.getBillCategories);
router.get('/bill-categories/:categoryId/providers', ctrl.getProviders);
router.get('/faqs', ctrl.getFAQs);

router.use(requireAuth);

router.get('/saved-billers', ctrl.getSavedBillers);
router.post('/saved-billers', validate(savedBillerSchema), ctrl.addSavedBiller);
router.delete('/saved-billers/:id', ctrl.deleteSavedBiller);
router.post('/support-tickets', validate(ticketSchema), ctrl.createTicket);

export default router;
