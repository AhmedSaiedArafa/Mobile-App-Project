import { supabase } from '../config/supabase.js';
import { notFound } from '../utils/errors.js';

export async function getDevices(userId) {
  const { data, error } = await supabase
    .from('trusted_devices')
    .select('*')
    .eq('user_id', userId)
    .order('is_current', { ascending: false })
    .order('last_active_at', { ascending: false });

  if (error) throw error;
  return data.map(formatDevice);
}

export async function removeDevice(userId, deviceId) {
  const { data: device } = await supabase
    .from('trusted_devices')
    .select('is_current')
    .eq('id', deviceId)
    .eq('user_id', userId)
    .single();

  if (!device) throw notFound('Device not found');
  if (device.is_current) throw new (await import('../utils/errors.js')).AppError(400, 'CANNOT_REMOVE_CURRENT', 'Cannot remove the current device');

  await supabase.from('trusted_devices').delete().eq('id', deviceId).eq('user_id', userId);
  return { ok: true };
}

export async function removeOtherDevices(userId) {
  await supabase
    .from('trusted_devices')
    .delete()
    .eq('user_id', userId)
    .eq('is_current', false);

  return { ok: true };
}

function formatDevice(d) {
  return {
    id: d.id,
    name: d.device_name,
    os: d.os || '',
    icon: d.icon || 'phone-portrait',
    location: d.location || '',
    locationAr: d.location_ar || '',
    lastActive: d.is_current ? 'Active now' : formatDateShort(d.last_active_at),
    lastActiveAr: d.is_current ? 'نشط الآن' : formatDateShortAr(d.last_active_at),
    addedOn: formatDateShort(d.added_on),
    addedOnAr: formatDateShortAr(d.added_on),
    current: d.is_current,
  };
}

function formatDateShort(d) {
  if (!d) return '';
  const date = new Date(d);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[date.getMonth()]} ${String(date.getDate()).padStart(2, '0')}, ${date.getFullYear()}`;
}

function formatDateShortAr(d) {
  if (!d) return '';
  const date = new Date(d);
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}
