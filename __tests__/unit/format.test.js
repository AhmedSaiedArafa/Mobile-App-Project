import {
  transferFee,
  billFee,
  formatMoney,
  isValidIPA,
  isValidEgMobile,
  initials,
} from '../../src/utils/format';

describe('transferFee', () => {
  test('returns 0 for zero or falsy amount', () => {
    expect(transferFee(0)).toBe(0);
    expect(transferFee(null)).toBe(0);
    expect(transferFee(undefined)).toBe(0);
  });

  test('enforces 0.50 minimum', () => {
    expect(transferFee(100)).toBe(0.5);
    expect(transferFee(1)).toBe(0.5);
  });

  test('applies 0.1% in the middle range', () => {
    expect(transferFee(5000)).toBe(5);
    expect(transferFee(10000)).toBe(10);
  });

  test('caps at 20 maximum', () => {
    expect(transferFee(50000)).toBe(20);
    expect(transferFee(100000)).toBe(20);
  });
});

describe('billFee', () => {
  test('returns 0 for zero amount', () => {
    expect(billFee(0)).toBe(0);
  });

  test('returns 2.5 for amounts below 1000', () => {
    expect(billFee(500)).toBe(2.5);
    expect(billFee(999)).toBe(2.5);
  });

  test('returns 5 for amounts 1000+', () => {
    expect(billFee(1000)).toBe(5);
    expect(billFee(5000)).toBe(5);
  });
});

describe('formatMoney', () => {
  test('formats with two decimals', () => {
    expect(formatMoney(1000)).toBe('1,000.00');
  });

  test('handles zero', () => {
    expect(formatMoney(0)).toBe('0.00');
  });

  test('formats large amounts with commas', () => {
    expect(formatMoney(1234567.89)).toBe('1,234,567.89');
  });

  test('handles negative as absolute', () => {
    expect(formatMoney(-500)).toBe('500.00');
  });

  test('handles non-numeric input', () => {
    expect(formatMoney('abc')).toBe('0.00');
    expect(formatMoney(null)).toBe('0.00');
  });
});

describe('isValidIPA', () => {
  test('valid IPA addresses', () => {
    expect(isValidIPA('nour.ibrahim@swiftflow')).toBe(true);
    expect(isValidIPA('abc@swiftflow')).toBe(true);
    expect(isValidIPA('user-123@swiftflow')).toBe(true);
  });

  test('invalid IPA addresses', () => {
    expect(isValidIPA('ab@swiftflow')).toBe(false);
    expect(isValidIPA('no-at-sign')).toBe(false);
    expect(isValidIPA('user@gmail.com')).toBe(false);
    expect(isValidIPA('')).toBe(false);
  });

  test('case insensitive suffix', () => {
    expect(isValidIPA('abc@SwiftFlow')).toBe(true);
  });
});

describe('isValidEgMobile', () => {
  test('valid Egyptian mobiles', () => {
    expect(isValidEgMobile('01012345678')).toBe(true);
    expect(isValidEgMobile('01112345678')).toBe(true);
    expect(isValidEgMobile('01212345678')).toBe(true);
    expect(isValidEgMobile('01512345678')).toBe(true);
  });

  test('invalid mobiles', () => {
    expect(isValidEgMobile('01312345678')).toBe(false);
    expect(isValidEgMobile('0101234567')).toBe(false);
    expect(isValidEgMobile('02012345678')).toBe(false);
    expect(isValidEgMobile('')).toBe(false);
  });

  test('strips spaces', () => {
    expect(isValidEgMobile('010 1234 5678')).toBe(true);
  });
});

describe('initials', () => {
  test('returns first letter of first two words', () => {
    expect(initials('Ahmed Said')).toBe('AS');
  });

  test('single name', () => {
    expect(initials('Nour')).toBe('N');
  });

  test('three+ words takes first two', () => {
    expect(initials('Mohamed Ali Hassan')).toBe('MA');
  });

  test('empty string', () => {
    expect(initials('')).toBe('');
  });
});
