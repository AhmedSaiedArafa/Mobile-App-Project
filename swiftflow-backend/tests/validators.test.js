import { describe, it, expect } from '@jest/globals';
import { isValidIPA, isValidIPAHandle, isValidEgMobile, isValidNationalId, isValidPin, isWeakPin } from '../src/utils/validators.js';

describe('isValidIPA', () => {
  it('accepts valid IPA addresses', () => {
    expect(isValidIPA('ahmed@swiftflow')).toBe(true);
    expect(isValidIPA('a.b-c@swiftflow')).toBe(true);
  });

  it('rejects invalid IPA addresses', () => {
    expect(isValidIPA('ab@swiftflow')).toBe(false);
    expect(isValidIPA('ahmed@gmail.com')).toBe(false);
    expect(isValidIPA('')).toBe(false);
  });
});

describe('isValidIPAHandle', () => {
  it('accepts valid handles', () => {
    expect(isValidIPAHandle('ahmed')).toBe(true);
    expect(isValidIPAHandle('a.b-c_d')).toBe(true);
  });

  it('rejects handles starting with special chars', () => {
    expect(isValidIPAHandle('.ahmed')).toBe(false);
    expect(isValidIPAHandle('-test')).toBe(false);
  });

  it('rejects too short handles', () => {
    expect(isValidIPAHandle('ab')).toBe(false);
  });
});

describe('isValidEgMobile', () => {
  it('accepts valid Egyptian mobile numbers', () => {
    expect(isValidEgMobile('01012345678')).toBe(true);
    expect(isValidEgMobile('01112345678')).toBe(true);
    expect(isValidEgMobile('01212345678')).toBe(true);
    expect(isValidEgMobile('01512345678')).toBe(true);
  });

  it('rejects invalid numbers', () => {
    expect(isValidEgMobile('01312345678')).toBe(false);
    expect(isValidEgMobile('0101234567')).toBe(false);
    expect(isValidEgMobile('12345678901')).toBe(false);
  });
});

describe('isValidNationalId', () => {
  it('accepts 14-digit national IDs', () => {
    expect(isValidNationalId('29901011234567')).toBe(true);
  });

  it('rejects non-14-digit strings', () => {
    expect(isValidNationalId('1234567890123')).toBe(false);
    expect(isValidNationalId('abc')).toBe(false);
  });
});

describe('isValidPin', () => {
  it('accepts 6-digit PINs', () => {
    expect(isValidPin('123456')).toBe(true);
    expect(isValidPin('000000')).toBe(true);
  });

  it('rejects non-6-digit strings', () => {
    expect(isValidPin('12345')).toBe(false);
    expect(isValidPin('1234567')).toBe(false);
    expect(isValidPin('abcdef')).toBe(false);
  });
});

describe('isWeakPin', () => {
  it('detects all same digits', () => {
    expect(isWeakPin('111111')).toBe(true);
    expect(isWeakPin('999999')).toBe(true);
  });

  it('detects ascending sequence', () => {
    expect(isWeakPin('012345')).toBe(true);
    expect(isWeakPin('123456')).toBe(true);
  });

  it('detects descending sequence', () => {
    expect(isWeakPin('987654')).toBe(true);
    expect(isWeakPin('654321')).toBe(true);
  });

  it('allows strong PINs', () => {
    expect(isWeakPin('294710')).toBe(false);
    expect(isWeakPin('837162')).toBe(false);
  });
});
