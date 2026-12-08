import { api } from './client';

export async function transfer(data) {
  return api('/transfers', { method: 'POST', body: data });
}

export async function resolveMobile(mobile) {
  return api(`/transfers/resolve-mobile?mobile=${encodeURIComponent(mobile)}`);
}

// Transfer between the user's own accounts
export async function ownTransfer(data) {
  return api('/transfers/own', { method: 'POST', body: data });
}
