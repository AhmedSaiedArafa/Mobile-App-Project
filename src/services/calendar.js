// Bill reminders using Expo Calendar (used instead of the Google Calendar API).
import { Platform } from 'react-native';
// legacy API: the newer one doesn't work in Expo Go
import * as Calendar from 'expo-calendar/legacy';

// Default reminder: last day of the month at 10:00
export function endOfMonthReminderDate(from = new Date()) {
  return new Date(from.getFullYear(), from.getMonth() + 1, 0, 10, 0, 0, 0);
}

// Parses due dates like "Dec 18, 2026". Returns null if the format doesn't match.
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
export function parseDueDate(text) {
  const m = /^([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})$/.exec(String(text || '').trim());
  if (!m) return null;
  const month = MONTHS.indexOf(m[1].toLowerCase());
  if (month < 0) return null;
  return new Date(Number(m[3]), month, Number(m[2]), 10, 0, 0, 0);
}

const OWN_CALENDAR_NAME = 'swiftflow';

// Android has no default calendar: use the primary writable one, or create a local one
async function getAndroidCalendar() {
  const calendars = await Calendar.getCalendarsAsync();
  const writable = calendars.filter((c) => c.allowsModifications);
  const found =
    writable.find((c) => c.isPrimary) ||
    writable.find((c) => c.name === OWN_CALENDAR_NAME) ||
    writable[0];
  if (found) return found;

  const id = await Calendar.createCalendarAsync({
    title: 'SwiftFlow',
    name: OWN_CALENDAR_NAME,
    color: '#3D5AFE',
    entityType: Calendar.EntityTypes.EVENT,
    source: { isLocalAccount: true, name: 'SwiftFlow' },
    ownerAccount: 'SwiftFlow',
    accessLevel: Calendar.CalendarAccessLevel.OWNER,
  });
  return id ? { id } : null;
}

async function getWritableCalendar() {
  if (Platform.OS === 'ios') return Calendar.getDefaultCalendarAsync();
  return getAndroidCalendar();
}

// Adds the reminder with an alert one day before.
// Returns { ok: true, eventId } or { ok: false, reason: 'denied' | 'noCalendar' }
export async function addBillReminder({ title, amount, notes = '', dueDate = endOfMonthReminderDate() }) {
  const { granted } = await Calendar.requestCalendarPermissionsAsync();
  if (!granted) return { ok: false, reason: 'denied' };

  const calendar = await getWritableCalendar();
  if (!calendar) return { ok: false, reason: 'noCalendar' };

  const endDate = new Date(dueDate.getTime() + 30 * 60 * 1000);
  const eventId = await Calendar.createEventAsync(calendar.id, {
    title,
    notes: notes || `Amount due: ${amount} EGP. Pay it in SwiftFlow.`,
    startDate: dueDate,
    endDate,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    alarms: [{ relativeOffset: -24 * 60, method: Calendar.AlarmMethod.ALERT }],
  });
  return { ok: true, eventId };
}
