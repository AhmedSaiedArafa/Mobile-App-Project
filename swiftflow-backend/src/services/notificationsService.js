import { supabase } from '../config/supabase.js';
import { notFound } from '../utils/errors.js';

export async function getNotifications(userId, { limit = 20, cursor, type }) {
  let q = supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit + 1);

  if (type && type !== 'all') {
    q = q.eq('type', type);
  }
  if (cursor) {
    q = q.lt('created_at', cursor);
  }

  const { data, error } = await q;
  if (error) throw error;

  const hasMore = data.length > limit;
  const items = hasMore ? data.slice(0, limit) : data;

  const unreadRes = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('read', false);

  return {
    data: items.map(formatNotification),
    nextCursor: hasMore ? items[items.length - 1].created_at : null,
    unreadCount: unreadRes.count || 0,
  };
}

export async function markRead(userId, notifId) {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('id', notifId)
    .eq('user_id', userId);

  if (error) throw error;
  return { ok: true };
}

export async function markAllRead(userId) {
  await supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_id', userId)
    .eq('read', false);

  return { ok: true };
}

export async function deleteNotification(userId, notifId) {
  const { error } = await supabase
    .from('notifications')
    .delete()
    .eq('id', notifId)
    .eq('user_id', userId);

  if (error) throw error;
  return { ok: true };
}

function formatNotification(n) {
  const created = new Date(n.created_at);
  const isToday = new Date().toDateString() === created.toDateString();

  return {
    id: n.id,
    type: n.type,
    group: isToday ? 'Today' : 'Earlier',
    read: n.read,
    title: n.title,
    titleAr: n.title_ar || '',
    body: n.body,
    bodyAr: n.body_ar || '',
    time: formatTime(created, 'en'),
    timeAr: formatTime(created, 'ar'),
    link: n.link || null,
    createdAt: n.created_at,
  };
}

function formatTime(d, lang) {
  const isToday = new Date().toDateString() === d.toDateString();
  const h = d.getHours() % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  if (isToday) {
    return lang === 'ar' ? `${h}:${m} ${d.getHours() < 12 ? 'ص' : 'م'}` : `${h}:${m} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
  }
  const months = lang === 'ar'
    ? ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return lang === 'ar'
    ? `${d.getDate()} ${months[d.getMonth()]}`
    : `${months[d.getMonth()]} ${d.getDate()}`;
}
