import { describe, it, expect } from '@jest/globals';
import { transferFee, billFee } from '../src/utils/fees.js';

describe('transferFee', () => {
  it('returns 0 for zero or negative amounts', () => {
    expect(transferFee(0)).toBe(0);
    expect(transferFee(-100)).toBe(0);
    expect(transferFee(null)).toBe(0);
  });

  it('applies 0.1% rate', () => {
    expect(transferFee(5000)).toBe(5);
    expect(transferFee(10000)).toBe(10);
  });

  it('enforces minimum fee of 0.50 EGP', () => {
    expect(transferFee(100)).toBe(0.5);
    expect(transferFee(1)).toBe(0.5);
  });

  it('enforces maximum fee of 20 EGP', () => {
    expect(transferFee(50000)).toBe(20);
    expect(transferFee(100000)).toBe(20);
  });

  it('rounds to 2 decimal places', () => {
    const fee = transferFee(7777);
    expect(fee).toBe(7.78);
  });
});

describe('billFee', () => {
  it('returns 0 for zero or negative amounts', () => {
    expect(billFee(0)).toBe(0);
    expect(billFee(-50)).toBe(0);
  });

  it('returns 2.5 for amounts under 1000', () => {
    expect(billFee(100)).toBe(2.5);
    expect(billFee(999)).toBe(2.5);
  });

  it('returns 5 for amounts 1000 and above', () => {
    expect(billFee(1000)).toBe(5);
    expect(billFee(5000)).toBe(5);
  });
});
