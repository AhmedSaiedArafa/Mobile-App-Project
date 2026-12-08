import { Platform } from 'react-native';

jest.mock('expo-calendar/legacy', () => ({
  EntityTypes: { EVENT: 'event' },
  CalendarAccessLevel: { OWNER: 'owner' },
  AlarmMethod: { ALERT: 'alert' },
  createCalendarAsync: jest.fn(async () => 'local-1'),
  requestCalendarPermissionsAsync: jest.fn(async () => ({ granted: true })),
  getDefaultCalendarAsync: jest.fn(async () => ({ id: 'ios-default' })),
  getCalendarsAsync: jest.fn(async () => []),
  createEventAsync: jest.fn(async () => 'evt-1'),
}));

const Calendar = require('expo-calendar/legacy');
const { addBillReminder, endOfMonthReminderDate, parseDueDate } = require('../../src/services/calendar');

describe('calendar service (Expo Calendar)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('picks the last day of the month at 10:00', () => {
    const d = endOfMonthReminderDate(new Date(2026, 1, 10)); // Feb 2026
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 1, 28, 10]);
  });

  it('reads the bill inquiry due date, or returns null', () => {
    const d = parseDueDate('Dec 18, 2026');
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 11, 18, 10]);
    expect(parseDueDate('')).toBeNull();
    expect(parseDueDate('18 ديسمبر 2026')).toBeNull();
  });

  it('on iOS creates an event in the default calendar with a one-day-before alarm', async () => {
    Platform.OS = 'ios';
    const dueDate = new Date(2026, 11, 31, 10);
    const res = await addBillReminder({ title: 'Bills due', amount: 250, dueDate });
    expect(res).toEqual({ ok: true, eventId: 'evt-1' });
    expect(Calendar.createEventAsync).toHaveBeenCalledWith('ios-default', expect.objectContaining({
      title: 'Bills due', startDate: dueDate, alarms: [{ relativeOffset: -1440, method: 'alert' }],
    }));
  });

  it('returns denied when permission is refused', async () => {
    Calendar.requestCalendarPermissionsAsync.mockResolvedValueOnce({ granted: false });
    expect(await addBillReminder({ title: 'x', amount: 1 })).toEqual({ ok: false, reason: 'denied' });
    expect(Calendar.createEventAsync).not.toHaveBeenCalled();
  });

  it('on Android uses the primary writable calendar', async () => {
    Platform.OS = 'android';
    Calendar.getCalendarsAsync.mockResolvedValueOnce([
      { id: 'ro', allowsModifications: false },
      { id: 'other', allowsModifications: true },
      { id: 'primary', allowsModifications: true, isPrimary: true },
    ]);
    expect((await addBillReminder({ title: 'x', amount: 1 })).ok).toBe(true);
    expect(Calendar.createEventAsync).toHaveBeenCalledWith('primary', expect.any(Object));

    expect(Calendar.createCalendarAsync).not.toHaveBeenCalled();
  });

  it('on Android creates a local SwiftFlow calendar when none is writable', async () => {
    Platform.OS = 'android';
    Calendar.getCalendarsAsync.mockResolvedValueOnce([{ id: 'ro', allowsModifications: false }]);
    expect(await addBillReminder({ title: 'x', amount: 1 })).toEqual({ ok: true, eventId: 'evt-1' });
    expect(Calendar.createCalendarAsync).toHaveBeenCalledWith(expect.objectContaining({
      name: 'swiftflow', source: { isLocalAccount: true, name: 'SwiftFlow' }, accessLevel: 'owner',
    }));
    expect(Calendar.createEventAsync).toHaveBeenCalledWith('local-1', expect.objectContaining({ timeZone: expect.any(String) }));
  });

  it('on Android reuses the SwiftFlow calendar instead of making another', async () => {
    Platform.OS = 'android';
    Calendar.getCalendarsAsync.mockResolvedValueOnce([{ id: 'own', name: 'swiftflow', allowsModifications: true }]);
    await addBillReminder({ title: 'x', amount: 1 });
    expect(Calendar.createCalendarAsync).not.toHaveBeenCalled();
    expect(Calendar.createEventAsync).toHaveBeenCalledWith('own', expect.any(Object));
  });
});
