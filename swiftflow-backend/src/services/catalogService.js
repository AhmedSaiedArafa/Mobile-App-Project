import { supabase } from '../config/supabase.js';
import { DAILY_TRANSFER_LIMIT, SUPPORT_PHONE, SUPPORT_EMAIL, SUPPORT_HOURS, SUPPORT_HOURS_AR, FAQ_CATEGORIES } from '../config/constants.js';

export async function getBanks() {
  const { data, error } = await supabase.from('banks').select('*').order('name');
  if (error) throw error;
  return (data || []).map((b) => ({
    id: b.id,
    name: b.name,
    nameAr: b.name_ar || '',
    short: b.short,
    color: b.color,
  }));
}

export async function getBillCategories() {
  const { data, error } = await supabase.from('bill_categories').select('*').order('id');
  if (error) throw error;
  return (data || []).map(formatCategory);
}

export async function getProvidersByCategory(categoryId) {
  const { data, error } = await supabase
    .from('providers')
    .select('*')
    .eq('category_id', categoryId)
    .order('name');
  if (error) throw error;
  return (data || []).map(formatProvider);
}

export async function getAllProviders() {
  const { data, error } = await supabase.from('providers').select('*').order('category_id, name');
  if (error) throw error;
  const grouped = {};
  for (const p of data) {
    if (!grouped[p.category_id]) grouped[p.category_id] = [];
    grouped[p.category_id].push(formatProvider(p));
  }
  return grouped;
}

export async function getFAQs() {
  const { data, error } = await supabase.from('faqs').select('*').order('sort_order');
  if (error) throw error;
  return {
    categories: FAQ_CATEGORIES,
    faqs: data.map((f) => ({
      id: f.id,
      category: f.category,
      q: f.question,
      qAr: f.question_ar || '',
      a: f.answer,
      aAr: f.answer_ar || '',
    })),
  };
}

export function getConfig() {
  return {
    dailyTransferLimit: DAILY_TRANSFER_LIMIT,
    perTransactionLimit: DAILY_TRANSFER_LIMIT,
    transferFee: { rate: 0.001, min: 0.5, max: 20 },
    billFee: { under1000: 2.5, from1000: 5 },
    support: {
      phone: SUPPORT_PHONE,
      email: SUPPORT_EMAIL,
      hours: SUPPORT_HOURS,
      hoursAr: SUPPORT_HOURS_AR,
    },
    accountTypes: ['Savings', 'Current'],
  };
}

export async function getSavedBillers(userId) {
  const { data, error } = await supabase
    .from('saved_billers')
    .select('*, providers!inner(name, name_ar, short, color), bill_categories!inner(name, name_ar, icon, accent)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data.map((b) => ({
    id: b.id,
    nickname: b.nickname,
    nicknameAr: b.nickname_ar || '',
    categoryId: b.category_id,
    providerId: b.provider_id,
    reference: b.reference,
    due: null,
  }));
}

export async function addSavedBiller(userId, body) {
  const { data, error } = await supabase
    .from('saved_billers')
    .insert({
      user_id: userId,
      nickname: body.nickname,
      nickname_ar: body.nicknameAr || null,
      category_id: body.categoryId,
      provider_id: body.providerId,
      reference: body.reference,
    })
    .select()
    .single();

  if (error) throw error;
  return {
    id: data.id,
    nickname: data.nickname,
    nicknameAr: data.nickname_ar || '',
    categoryId: data.category_id,
    providerId: data.provider_id,
    reference: data.reference,
    due: null,
  };
}

export async function deleteSavedBiller(userId, billerId) {
  await supabase.from('saved_billers').delete().eq('id', billerId).eq('user_id', userId);
  return { ok: true };
}

export async function createTicket(userId, body) {
  const ticketNumber = `TK-${Date.now().toString().slice(-6)}`;
  const { data, error } = await supabase
    .from('support_tickets')
    .insert({
      user_id: userId,
      ticket_number: ticketNumber,
      issue_type: body.issueType,
      reference: body.reference || null,
      details: body.details,
    })
    .select()
    .single();

  if (error) throw error;
  return { ticketNumber: data.ticket_number };
}

function formatCategory(c) {
  return {
    id: c.id,
    name: c.name,
    nameAr: c.name_ar || '',
    icon: c.icon,
    accent: c.accent,
    mode: c.mode,
    field: {
      label: c.field_label,
      labelAr: c.field_label_ar || '',
      placeholder: c.field_placeholder,
      placeholderAr: c.field_placeholder_ar || '',
      keyboard: c.field_keyboard,
      min: c.field_min,
      max: c.field_max,
    },
  };
}

function formatProvider(p) {
  return {
    id: p.id,
    name: p.name,
    nameAr: p.name_ar || '',
    short: p.short,
    color: p.color,
    services: p.services || null,
  };
}
