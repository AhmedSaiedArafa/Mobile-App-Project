import { Router } from 'express';
import * as ctrl from '../controllers/authController.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, signupSchema, verifyOtpSchema, setPinSchema, refreshSchema } from '../validators/auth.js';

const router = Router();

router.post('/login', validate(loginSchema), ctrl.login);
router.post('/signup', validate(signupSchema), ctrl.signup);
router.post('/verify-otp', validate(verifyOtpSchema), ctrl.verifyOtp);
router.post('/set-pin', validate(setPinSchema), ctrl.setPin);
router.post('/refresh', validate(refreshSchema), ctrl.refresh);
router.post('/logout', ctrl.logout);

export default router;
