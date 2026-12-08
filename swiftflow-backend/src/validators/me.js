import { z } from 'zod';

export const updateSettingsSchema = z.object({
  lang: z.enum(['en', 'ar']).optional(),
  darkMode: z.boolean().optional(),
  biometric: z.boolean().optional(),
  hideBalance: z.boolean().optional(),
  loginAlerts: z.boolean().optional(),
  push: z.boolean().optional(),
  transactionAlerts: z.boolean().optional(),
  billReminders: z.boolean().optional(),
  offers: z.boolean().optional(),
});

export const changePinSchema = z.object({
  currentPin: z.string().regex(/^\d{6}$/, 'PIN must be 6 digits'),
  newPin: z.string().regex(/^\d{6}$/, 'PIN must be 6 digits'),
});
