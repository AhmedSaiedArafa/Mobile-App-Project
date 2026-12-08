import { api } from './client';

export async function getRecipients(q) {
  const qs = q ? `?q=${encodeURIComponent(q)}` : '';
  return api(`/recipients${qs}`);
}

export async function addRecipient(data) {
  return api('/recipients', { method: 'POST', body: data });
}

export async function toggleFavorite(id, favorite) {
  return api(`/recipients/${id}/favorite`, { method: 'PATCH', body: { favorite } });
}
