import { z } from 'zod';

export const transferSchema = z.object({
  toIPA: z.string().regex(/^[a-z0-9._-]{3,}@swiftflow$/i, 'Invalid IPA format (must be handle@swiftflow)').optional(),
  toMobile: z.string().regex(/^01[0125]\d{8}$/, 'Invalid Egyptian mobile number').optional(),
  toBank: z.string().optional(),
  toBankAccount: z.string().optional(),
  toBeneficiaryName: z.string().optional(),
  amount: z.number().positive('Amount must be positive'),
  fromAccountId: z.string().uuid('Invalid account ID'),
  purpose: z.string().optional(),
  note: z.string().max(60).optional(),
  pin: z.string().regex(/^\d{6}$/, 'PIN must be 6 digits'),
}).refine(
  (d) => d.toIPA || d.toMobile || d.toBankAccount,
  { message: 'Must specify toIPA, toMobile, or toBankAccount' }
);

export const ownTransferSchema = z.object({
  fromAccountId: z.string().uuid('Invalid account ID'),
  toAccountId: z.string().uuid('Invalid account ID'),
  amount: z.number().positive('Amount must be positive'),
  note: z.string().max(60).optional(),
  pin: z.string().regex(/^\d{6}$/, 'PIN must be 6 digits'),
}).refine((d) => d.fromAccountId !== d.toAccountId, { message: 'Choose two different accounts' });
