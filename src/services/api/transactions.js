import { api } from './client';

export async function getTransactions({ limit = 20, cursor, type } = {}) {
  const params = new URLSearchParams();
  if (limit) params.set('limit', limit);
  if (cursor) params.set('cursor', cursor);
  if (type && type !== 'all') params.set('type', type);
  const qs = params.toString();
  return api(`/transactions${qs ? `?${qs}` : ''}`);
}

export async function getTransaction(id) {
  return api(`/transactions/${id}`);
}

// Receipts (saved in Supabase Storage). Both return { url } with a link to the PDF.
export async function saveReceipt(id) {
  return api(`/transactions/${id}/receipt`, { method: 'POST' });
}

export async function getReceipt(id) {
  return api(`/transactions/${id}/receipt`);
}
