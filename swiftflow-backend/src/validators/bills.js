import { z } from 'zod';

export const inquireSchema = z.object({
  categoryId: z.string().min(1),
  providerId: z.string().min(1),
  reference: z.string().min(1, 'Reference is required'),
});

export const payBillSchema = z.object({
  categoryId: z.string().min(1),
  providerId: z.string().min(1),
  reference: z.string().min(1),
  amount: z.number().positive(),
  fromAccountId: z.string().uuid(),
  pin: z.string().regex(/^\d{6}$/),
  service: z.string().optional(),
});
