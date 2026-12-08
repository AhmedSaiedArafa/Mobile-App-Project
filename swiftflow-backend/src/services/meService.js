import bcrypt from 'bcrypt';
import { supabase } from '../config/supabase.js';
import { badRequest, wrongPin, pinLocked } from '../utils/errors.js';
import { isWeakPin } from '../utils/validators.js';
import { formatMemberSince } from '../utils/formatters.js';
import { PIN_MAX_ATTEMPTS, PIN_LOCK_MINUTES } from '../config/constants.js';

export async function getProfile(userId) {
  const { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  const { data: settings } = await supabase
    .from('user_settings')
    .select('*')
    .eq('user_id', userId)
    .single();

  const ms = formatMemberSince(user.member_since);

  return {
    id: user.id,
    fullName: user.full_name,
    fullNameAr: user.full_name_ar || '',
    firstName: user.full_name.split(' ')[0],
    phone: user.phone,
    email: user.email,
    mobile: user.phone,
    ipa: null,
    verified: user.verified,
    memberSince: ms.en,
    memberSinceAr: ms.ar,
    lang: user.lang,
    darkMode: user.dark_mode,
    settings: settings ? {
      biometric: settings.biometric,
      hideBalance: settings.hide_balance,
      loginAlerts: settings.login_alerts,
      push: settings.push,
      transactionAlerts: settings.transaction_alerts,
      billReminders: settings.bill_reminders,
      offers: settings.offers,
    } : null,
  };
}

export async function updateSettings(userId, data) {
  const userUpdate = {};
  const settingsUpdate = {};

  if (data.lang !== undefined) userUpdate.lang = data.lang;
  if (data.darkMode !== undefined) userUpdate.dark_mode = data.darkMode;
  if (Object.keys(userUpdate).length) {
    userUpdate.updated_at = new Date().toISOString();
    await supabase.from('users').update(userUpdate).eq('id', userId);
  }

  for (const key of ['biometric', 'hideBalance', 'loginAlerts', 'push', 'transactionAlerts', 'billReminders', 'offers']) {
    if (data[key] !== undefined) {
      const dbKey = key.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase());
      settingsUpdate[dbKey] = data[key];
    }
  }
  if (Object.keys(settingsUpdate).length) {
    await supabase.from('user_settings').upsert({ user_id: userId, ...settingsUpdate });
  }

  return getProfile(userId);
}

export async function changePin(userId, { currentPin, newPin }) {
  const { data: user } = await supabase
    .from('users')
    .select('pin_hash, pin_attempts, pin_locked_until')
    .eq('id', userId)
    .single();

  if (user.pin_locked_until && new Date(user.pin_locked_until) > new Date()) {
    const remaining = Math.ceil((new Date(user.pin_locked_until) - Date.now()) / 60_000);
    throw pinLocked(remaining);
  }

  const match = await bcrypt.compare(currentPin, user.pin_hash);
  if (!match) {
    const attempts = (user.pin_attempts || 0) + 1;
    const update = { pin_attempts: attempts };
    if (attempts >= PIN_MAX_ATTEMPTS) {
      update.pin_locked_until = new Date(Date.now() + PIN_LOCK_MINUTES * 60_000).toISOString();
    }
    await supabase.from('users').update(update).eq('id', userId);
    if (attempts >= PIN_MAX_ATTEMPTS) {
      throw pinLocked(PIN_LOCK_MINUTES);
    }
    throw wrongPin(PIN_MAX_ATTEMPTS - attempts);
  }

  if (currentPin === newPin) throw badRequest('SAME_PIN', 'New PIN must be different from current PIN');
  if (isWeakPin(newPin)) throw badRequest('WEAK_PIN', 'PIN is too weak');

  const hash = await bcrypt.hash(newPin, 10);
  await supabase.from('users').update({
    pin_hash: hash,
    pin_attempts: 0,
    pin_locked_until: null,
    updated_at: new Date().toISOString(),
  }).eq('id', userId);

  return { ok: true };
}
