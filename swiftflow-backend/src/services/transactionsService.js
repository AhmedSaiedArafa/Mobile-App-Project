import { supabase } from '../config/supabase.js';
import { notFound } from '../utils/errors.js';

export async function getTransactions(userId, { limit = 20, cursor, type }) {
  let q = supabase
    .from('transactions')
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
  const nextCursor = hasMore ? items[items.length - 1].created_at : null;

  return {
    data: items.map(formatTransaction),
    nextCursor,
  };
}

export async function getTransactionById(userId, txId) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('id', txId)
    .eq('user_id', userId)
    .single();

  if (error || !data) throw notFound('Transaction not found');
  return formatTransaction(data);
}

function formatTransaction(t) {
  const created = new Date(t.created_at);
  const isToday = new Date().toDateString() === created.toDateString();

  return {
    id: t.id,
    type: t.type,
    group: isToday ? 'Today' : 'Earlier',
    title: t.title,
    titleAr: t.title_ar || '',
    subtitle: formatSubtitle(t),
    subtitleAr: formatSubtitleAr(t),
    amount: parseFloat(t.amount),
    fee: parseFloat(t.fee),
    reference: t.reference,
    status: t.status,
    date: formatDateFull(created, 'en'),
    dateAr: formatDateFull(created, 'ar'),
    from: t.from_label || '',
    to: t.to_label || '',
    method: t.method || '',
    methodAr: t.method_ar || '',
    fromAccount: t.from_label || '',
    createdAt: t.created_at,
  };
}

function formatSubtitle(t) {
  const d = new Date(t.created_at);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const isToday = new Date().toDateString() === d.toDateString();
  const h = d.getHours() % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  const ampm = d.getHours() < 12 ? 'AM' : 'PM';
  if (isToday) return `${h}:${m} ${ampm}`;
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} • ${t.method || ''}`;
}

function formatSubtitleAr(t) {
  const d = new Date(t.created_at);
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const isToday = new Date().toDateString() === d.toDateString();
  const h = d.getHours() % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  const ampm = d.getHours() < 12 ? 'ص' : 'م';
  if (isToday) return `${h}:${m} ${ampm}`;
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()} • ${t.method_ar || t.method || ''}`;
}

function formatDateFull(d, lang) {
  const h = d.getHours() % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  if (lang === 'ar') {
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const ampm = d.getHours() < 12 ? 'ص' : 'م';
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()} • ${h}:${m} ${ampm}`;
  }
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const ampm = d.getHours() < 12 ? 'AM' : 'PM';
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} • ${h}:${m} ${ampm}`;
}
