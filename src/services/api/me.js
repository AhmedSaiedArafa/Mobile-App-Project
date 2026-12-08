import { api } from './client';

export async function getProfile() {
  return api('/me');
}

export async function updateSettings(settings) {
  return api('/me/settings', { method: 'PATCH', body: settings });
}

export async function changePin({ currentPin, newPin }) {
  return api('/me/change-pin', { method: 'POST', body: { currentPin, newPin } });
}
