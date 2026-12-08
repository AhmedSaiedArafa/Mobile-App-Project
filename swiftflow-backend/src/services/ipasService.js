import { supabase } from '../config/supabase.js';
import { notFound, conflict, badRequest } from '../utils/errors.js';

const SUFFIX = '@swiftflow';

export async function getIPAs(userId) {
  const { data, error } = await supabase
    .from('ipa_addresses')
    .select('*')
    .eq('user_id', userId)
    .order('created_at');

  if (error) throw error;
  return data.map(formatIPA);
}

export async function createIPA(userId, { handle, accountId }) {
  const address = handle.toLowerCase() + SUFFIX;

  const { data: accountCheck } = await supabase
    .from('linked_accounts')
    .select('id')
    .eq('id', accountId)
    .eq('user_id', userId)
    .single();

  if (!accountCheck) throw badRequest('INVALID_ACCOUNT', 'Account not found or not yours');

  const { data: existing } = await supabase
    .from('ipa_addresses')
    .select('id')
    .eq('address', address)
    .limit(1);

  if (existing?.length) throw conflict('This IPA address is already taken');

  const { data: userIPAs } = await supabase
    .from('ipa_addresses')
    .select('id')
    .eq('user_id', userId);

  const isFirst = !userIPAs?.length;

  const { data, error } = await supabase
    .from('ipa_addresses')
    .insert({
      user_id: userId,
      address,
      account_id: accountId,
      is_default: isFirst,
    })
    .select()
    .single();

  if (error) throw error;
  return formatIPA(data);
}

export async function setDefaultIPA(userId, ipaId) {
  await supabase
    .from('ipa_addresses')
    .update({ is_default: false })
    .eq('user_id', userId);

  const { error } = await supabase
    .from('ipa_addresses')
    .update({ is_default: true })
    .eq('id', ipaId)
    .eq('user_id', userId);

  if (error) throw error;
  return { ok: true };
}

export async function deleteIPA(userId, ipaId) {
  const { data: ipa } = await supabase
    .from('ipa_addresses')
    .select('*')
    .eq('id', ipaId)
    .eq('user_id', userId)
    .single();

  if (!ipa) throw notFound('IPA not found');

  await supabase.from('ipa_addresses').delete().eq('id', ipaId);

  if (ipa.is_default) {
    const { data: remaining } = await supabase
      .from('ipa_addresses')
      .select('id')
      .eq('user_id', userId)
      .order('created_at')
      .limit(1);

    if (remaining?.length) {
      await supabase.from('ipa_addresses').update({ is_default: true }).eq('id', remaining[0].id);
    }
  }

  return { ok: true };
}

export async function checkAvailability(handle) {
  const address = handle.toLowerCase() + SUFFIX;
  const { data } = await supabase
    .from('ipa_addresses')
    .select('id')
    .eq('address', address)
    .limit(1);

  return { available: !data?.length, address };
}

export async function resolveIPA(address) {
  const { data } = await supabase
    .from('ipa_addresses')
    .select('user_id, users!inner(full_name, full_name_ar)')
    .eq('address', address.toLowerCase())
    .single();

  if (!data) throw notFound('IPA address not found');

  return {
    name: data.users.full_name,
    nameAr: data.users.full_name_ar || '',
    accent: 'blue',
  };
}

function formatIPA(row) {
  return {
    id: row.id,
    address: row.address,
    accountId: row.account_id,
    isDefault: row.is_default,
    createdAt: formatDateShort(row.created_at),
    createdAtAr: formatDateShortAr(row.created_at),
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
