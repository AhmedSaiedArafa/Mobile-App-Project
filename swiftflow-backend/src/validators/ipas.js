import { z } from 'zod';

export const createIpaSchema = z.object({
  handle: z.string().regex(/^[a-z0-9][a-z0-9._-]{2,19}$/, 'Handle: 3-20 chars, start with alphanumeric, only a-z 0-9 . _ -'),
  accountId: z.string().uuid('Invalid account ID'),
});
