import { api } from './client';

export async function getIPAs() {
  return api('/ipas');
}

export async function createIPA({ handle, accountId }) {
  return api('/ipas', { method: 'POST', body: { handle, accountId } });
}

export async function setDefault(id) {
  return api(`/ipas/${id}/default`, { method: 'PATCH' });
}

export async function deleteIPA(id) {
  return api(`/ipas/${id}`, { method: 'DELETE' });
}

export async function checkHandle(handle) {
  return api(`/ipas/check?handle=${encodeURIComponent(handle)}`);
}

export async function resolveAddress(address) {
  return api(`/ipas/resolve?address=${encodeURIComponent(address)}`);
}
