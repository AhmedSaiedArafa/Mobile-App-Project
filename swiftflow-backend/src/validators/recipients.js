import { z } from 'zod';

export const addRecipientSchema = z.object({
  name: z.string().min(2),
  nameAr: z.string().optional(),
  ipa: z.string().optional(),
  mobile: z.string().optional(),
  bankCode: z.string().optional(),
  bankAccountNumber: z.string().optional(),
  accent: z.string().optional(),
});

export const updateFavoriteSchema = z.object({
  favorite: z.boolean(),
});
