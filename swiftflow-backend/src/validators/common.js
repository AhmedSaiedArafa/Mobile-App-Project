import { z } from 'zod';

export const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
  type: z.string().optional(),
});

export const ticketSchema = z.object({
  issueType: z.string().min(1),
  reference: z.string().optional(),
  details: z.string().min(10, 'Details must be at least 10 characters').max(500),
});

export const savedBillerSchema = z.object({
  nickname: z.string().min(1),
  nicknameAr: z.string().optional(),
  categoryId: z.string().min(1),
  providerId: z.string().min(1),
  reference: z.string().min(1),
});
