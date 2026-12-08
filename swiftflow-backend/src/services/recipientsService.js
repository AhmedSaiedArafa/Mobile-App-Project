import { supabase } from '../config/supabase.js';
import { notFound } from '../utils/errors.js';

export async function getRecipients(userId, query) {
  let q = supabase
    .from('recipients')
    .select('*')
    .eq('user_id', userId)
    .order('is_favorite', { ascending: false })
    .order('name');

  if (query) {
    q = q.or(`name.ilike.%${query}%,name_ar.ilike.%${query}%,ipa.ilike.%${query}%,mobile.ilike.%${query}%`);
  }

  const { data, error } = await q;
  if (error) throw error;
  return data.map(formatRecipient);
}

export async function addRecipient(userId, body) {
  const { data, error } = await supabase
    .from('recipients')
    .insert({
      user_id: userId,
      name: body.name,
      name_ar: body.nameAr || null,
      ipa: body.ipa || null,
      mobile: body.mobile || null,
      bank_code: body.bankCode || null,
      bank_account_number: body.bankAccountNumber || null,
      accent: body.accent || 'blue',
    })
    .select()
    .single();

  if (error) throw error;
  return formatRecipient(data);
}

export async function updateFavorite(userId, recipientId, favorite) {
  const { data, error } = await supabase
    .from('recipients')
    .update({ is_favorite: favorite })
    .eq('id', recipientId)
    .eq('user_id', userId)
    .select()
    .single();

  if (error || !data) throw notFound('Recipient not found');
  return { ok: true };
}

function formatRecipient(r) {
  return {
    id: r.id,
    name: r.name,
    nameAr: r.name_ar || '',
    ipa: r.ipa || '',
    mobile: r.mobile || '',
    bank: r.bank_code || '',
    bankAccountNumber: r.bank_account_number || '',
    favorite: r.is_favorite,
    accent: r.accent || 'blue',
  };
}
