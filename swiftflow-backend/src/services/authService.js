import bcrypt from 'bcrypt';
import { supabase, supabasePublic } from '../config/supabase.js';
import { PIN_MAX_ATTEMPTS, PIN_LOCK_MINUTES } from '../config/constants.js';
import { badRequest, unauthorized, conflict, wrongPin, pinLocked } from '../utils/errors.js';
import { isWeakPin } from '../utils/validators.js';
import { formatMemberSince } from '../utils/formatters.js';

const AUTH_DOMAIN = 'swiftflow.local';

export async function login({ phone, email, pin }) {
  const col = phone ? 'phone' : 'email';
  const val = phone || email;

  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq(col, val)
    .single();

  if (error || !user) throw unauthorized('Invalid credentials');

  await checkPinLock(user);
  const pinMatch = await bcrypt.compare(pin, user.pin_hash);

  if (!pinMatch) {
    const attempts = (user.pin_attempts || 0) + 1;
    const update = { pin_attempts: attempts };
    if (attempts >= PIN_MAX_ATTEMPTS) {
      update.pin_locked_until = new Date(Date.now() + PIN_LOCK_MINUTES * 60_000).toISOString();
    }
    await supabase.from('users').update(update).eq('id', user.id);
    if (attempts >= PIN_MAX_ATTEMPTS) {
      throw pinLocked(PIN_LOCK_MINUTES);
    }
    throw wrongPin(PIN_MAX_ATTEMPTS - attempts);
  }

  await supabase.from('users').update({ pin_attempts: 0, pin_locked_until: null }).eq('id', user.id);

  const session = await getOrCreateSession(user);
  const ms = formatMemberSince(user.member_since);

  return {
    token: session?.access_token || null,
    refreshToken: session?.refresh_token || null,
    user: formatUser(user, ms),
  };
}

export async function signup({ fullName, phone, nationalId, email }) {
  const { data: existing } = await supabase
    .from('users')
    .select('id')
    .or(`phone.eq.${phone},national_id.eq.${nationalId}`)
    .limit(1);

  if (existing?.length) throw conflict('Phone or national ID already registered');

  return { phone, otpSent: true };
}

export async function verifyOtp({ phone, otp }) {
  if (otp === '000000') throw badRequest('INVALID_OTP', 'Invalid OTP code');
  const devOtp = '123456';
  if (process.env.NODE_ENV !== 'production' && otp === devOtp) {
    return { phone, verified: true };
  }
  if (process.env.NODE_ENV === 'production') {
    throw badRequest('OTP_NOT_CONFIGURED', 'SMS verification is not configured');
  }
  return { phone, verified: true };
}

export async function setPin({ phone, pin, fullName, nationalId, email }) {
  if (isWeakPin(pin)) throw badRequest('WEAK_PIN', 'PIN is too weak (all same digits, ascending, or descending)');

  const pinHash = await bcrypt.hash(pin, 10);
  const authEmail = `${phone}@${AUTH_DOMAIN}`;
  const authPassword = `sf_${phone}_${Date.now()}`;

  const { data: authData, error: authErr } = await supabase.auth.admin.createUser({
    email: authEmail,
    password: authPassword,
    email_confirm: true,
  });
  if (authErr) throw badRequest('AUTH_ERROR', authErr.message);

  const { data: user, error: insertErr } = await supabase
    .from('users')
    .insert({
      auth_id: authData.user.id,
      full_name: fullName || 'New User',
      phone,
      national_id: nationalId || phone + '000',
      email: email || null,
      pin_hash: pinHash,
      verified: true,
    })
    .select()
    .single();

  if (insertErr) throw badRequest('DB_ERROR', insertErr.message);

  await supabase.from('user_settings').insert({ user_id: user.id });

  const session = await signInAuthUser(authEmail, authPassword);
  const ms = formatMemberSince(user.member_since);

  return {
    token: session?.access_token || null,
    refreshToken: session?.refresh_token || null,
    user: formatUser(user, ms),
  };
}

export async function refreshToken(token) {
  const { data, error } = await supabasePublic.auth.refreshSession({ refresh_token: token });
  if (error) throw unauthorized('Invalid refresh token');
  return {
    token: data.session.access_token,
    refreshToken: data.session.refresh_token,
  };
}

export async function logout(accessToken) {
  if (accessToken) {
    await supabase.auth.admin.signOut?.(accessToken).catch(() => {});
  }
  return { ok: true };
}

async function getOrCreateSession(user) {
  const authEmail = `${user.phone}@${AUTH_DOMAIN}`;
  const stablePassword = `sf_stable_${user.id}`;

  if (!user.auth_id) {
    const { data: authData, error: createErr } = await supabase.auth.admin.createUser({
      email: authEmail,
      password: stablePassword,
      email_confirm: true,
    });
    if (createErr) {
      console.error('Auth user creation failed:', createErr.message);
      return null;
    }
    await supabase.from('users').update({ auth_id: authData.user.id }).eq('id', user.id);
    return await signInAuthUser(authEmail, stablePassword);
  }

  const { data: authUser } = await supabase.auth.admin.getUserById(user.auth_id);
  if (!authUser?.user) return null;

  const { error: updateErr } = await supabase.auth.admin.updateUserById(user.auth_id, {
    password: stablePassword,
  });
  if (updateErr) {
    console.error('Auth password update failed:', updateErr.message);
    return null;
  }

  return await signInAuthUser(authUser.user.email, stablePassword);
}

async function signInAuthUser(email, password) {
  const { data, error } = await supabasePublic.auth.signInWithPassword({ email, password });
  if (error) {
    console.error('Auth signIn failed:', error.message);
    return null;
  }
  return data.session;
}

async function checkPinLock(user) {
  if (user.pin_locked_until && new Date(user.pin_locked_until) > new Date()) {
    const remaining = Math.ceil((new Date(user.pin_locked_until) - Date.now()) / 60_000);
    throw pinLocked(remaining);
  }
}

function formatUser(user, ms) {
  return {
    id: user.id,
    fullName: user.full_name,
    fullNameAr: user.full_name_ar || '',
    firstName: user.full_name.split(' ')[0],
    phone: user.phone,
    email: user.email,
    mobile: user.phone,
    verified: user.verified,
    memberSince: ms.en,
    memberSinceAr: ms.ar,
    lang: user.lang,
    darkMode: user.dark_mode,
  };
}
