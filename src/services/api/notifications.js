import { api } from './client';

export async function getNotifications({ limit = 20, cursor, type } = {}) {
  const params = new URLSearchParams();
  if (limit) params.set('limit', limit);
  if (cursor) params.set('cursor', cursor);
  if (type) params.set('type', type);
  const qs = params.toString();
  return api(`/notifications${qs ? `?${qs}` : ''}`);
}

export async function markRead(id) {
  return api(`/notifications/${id}/read`, { method: 'PATCH' });
}

export async function markAllRead() {
  return api('/notifications/read-all', { method: 'PATCH' });
}

export async function deleteNotification(id) {
  return api(`/notifications/${id}`, { method: 'DELETE' });
}
