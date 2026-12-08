import { z } from 'zod';

export const addAccountSchema = z.object({
  bankId: z.string().min(1, 'Bank is required'),
  holderName: z.string().min(3, 'Holder name must be at least 3 characters'),
  accountNumber: z.string().regex(/^\d{10,16}$/, 'Account number must be 10-16 digits'),
  accountType: z.enum(['Savings', 'Current'], { message: 'Must be Savings or Current' }),
});
