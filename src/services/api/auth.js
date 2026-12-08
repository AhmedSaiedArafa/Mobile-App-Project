import { api, setTokens, clearTokens } from './client';

export async function login({ phone, email, pin }) {
  const body = { pin };
  if (phone) body.phone = phone;
  if (email) body.email = email;
  const data = await api('/auth/login', { method: 'POST', body, auth: false });
  await setTokens(data.token, data.refreshToken);
  return data;
}

export async function signup({ fullName, phone, nationalId, email }) {
  const body = { fullName, phone, nationalId };
  if (email) body.email = email;
  return api('/auth/signup', { method: 'POST', body, auth: false });
}

export async function verifyOtp({ phone, otp }) {
  return api('/auth/verify-otp', { method: 'POST', body: { phone, otp }, auth: false });
}

export async function setPin({ phone, pin, fullName, nationalId, email }) {
  const body = { phone, pin };
  if (fullName) body.fullName = fullName;
  if (nationalId) body.nationalId = nationalId;
  if (email) body.email = email;
  const data = await api('/auth/set-pin', { method: 'POST', body, auth: false });
  await setTokens(data.token, data.refreshToken);
  return data;
}

export async function logout() {
  try {
    await api('/auth/logout', { method: 'POST' });
  } catch {
    // ignore logout errors
  }
  await clearTokens();
}
