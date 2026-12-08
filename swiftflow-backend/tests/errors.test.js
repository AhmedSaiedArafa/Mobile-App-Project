import { describe, it, expect } from '@jest/globals';
import { AppError, unauthorized, wrongPin, pinLocked } from '../src/utils/errors.js';

describe('PIN error responses', () => {
  it('wrongPin returns 422 with WRONG_PIN code and attemptsLeft', () => {
    const err = wrongPin(3);
    expect(err).toBeInstanceOf(AppError);
    expect(err.statusCode).toBe(422);
    expect(err.code).toBe('WRONG_PIN');
    expect(err.message).toBe('Wrong PIN');
    expect(err.extra).toEqual({ attemptsLeft: 3 });
  });

  it('pinLocked returns 423 with PIN_LOCKED code and minutesRemaining', () => {
    const err = pinLocked(25);
    expect(err).toBeInstanceOf(AppError);
    expect(err.statusCode).toBe(423);
    expect(err.code).toBe('PIN_LOCKED');
    expect(err.message).toContain('25 minutes');
    expect(err.extra).toEqual({ minutesRemaining: 25 });
  });

  it('unauthorized returns 401 (reserved for token issues)', () => {
    const err = unauthorized();
    expect(err.statusCode).toBe(401);
    expect(err.code).toBe('UNAUTHORIZED');
    expect(err.extra).toBeUndefined();
  });

  it('wrongPin with 0 attemptsLeft (next attempt locks)', () => {
    const err = wrongPin(0);
    expect(err.statusCode).toBe(422);
    expect(err.extra.attemptsLeft).toBe(0);
  });
});
