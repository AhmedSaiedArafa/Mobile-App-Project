import { z } from 'zod';

export const loginSchema = z.object({
  phone: z.string().regex(/^01[0125]\d{8}$/, 'Invalid Egyptian mobile number').optional(),
  email: z.string().email('Invalid email').optional(),
  pin: z.string().regex(/^\d{6}$/, 'PIN must be exactly 6 digits'),
}).refine((d) => d.phone || d.email, { message: 'Phone or email is required' });

export const signupSchema = z.object({
  fullName: z.string().min(3, 'Full name required (first + last)'),
  phone: z.string().regex(/^01[0125]\d{8}$/, 'Invalid Egyptian mobile number'),
  nationalId: z.string().regex(/^\d{14}$/, 'National ID must be 14 digits'),
  email: z.string().email().optional(),
});

export const verifyOtpSchema = z.object({
  phone: z.string().regex(/^01[0125]\d{8}$/),
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

export const setPinSchema = z.object({
  phone: z.string().regex(/^01[0125]\d{8}$/),
  pin: z.string().regex(/^\d{6}$/, 'PIN must be exactly 6 digits'),
  fullName: z.string().min(3).optional(),
  nationalId: z.string().regex(/^\d{14}$/).optional(),
  email: z.string().email().optional(),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});
