import { api } from './client';

export async function getDevices() {
  return api('/devices');
}

export async function removeDevice(id) {
  return api(`/devices/${id}`, { method: 'DELETE' });
}

export async function removeOtherDevices() {
  return api('/devices/others', { method: 'DELETE' });
}
