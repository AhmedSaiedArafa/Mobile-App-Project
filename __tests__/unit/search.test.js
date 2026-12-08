import { matches } from '../../src/utils/search';

describe('matches', () => {
  const item = { name: 'Ahmed Said', nameAr: 'أحمد سعيد' };

  test('matches English field (case-insensitive)', () => {
    expect(matches(item, 'name', 'ahmed')).toBe(true);
    expect(matches(item, 'name', 'said')).toBe(true);
  });

  test('matches Arabic field', () => {
    expect(matches(item, 'name', 'أحمد')).toBe(true);
  });

  test('returns false for no match', () => {
    expect(matches(item, 'name', 'xyz')).toBe(false);
  });

  test('returns false for missing field', () => {
    expect(matches(item, 'email', 'ahmed')).toBe(false);
  });

  test('partial match works', () => {
    expect(matches(item, 'name', 'ahm')).toBe(true);
  });
});
