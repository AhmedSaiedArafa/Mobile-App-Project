import { supabase } from '../config/supabase.js';
import { notFound, conflict } from '../utils/errors.js';

export async function getAccounts(userId) {
  const { data, error } = await supabase
    .from('linked_accounts')
    .select('*, banks!inner(name, name_ar, short, color)')
    .eq('user_id', userId)
    .order('linked_on', { ascending: false });

  if (error) throw error;

  return data.map(formatAccount);
}

export async function getAccountById(userId, accountId) {
  const { data, error } = await supabase
    .from('linked_accounts')
    .select('*, banks!inner(name, name_ar, short, color)')
    .eq('id', accountId)
    .eq('user_id', userId)
    .single();

  if (error || !data) throw notFound('Account not found');
  return formatAccount(data);
}

export async function addAccount(userId, { bankId, holderName, accountNumber, accountType }) {
  const { data: existing } = await supabase
    .from('linked_accounts')
    .select('id')
    .eq('user_id', userId)
    .eq('account_number', accountNumber)
    .limit(1);

  if (existing?.length) throw conflict('This account number is already linked');

  const { data: bank } = await supabase.from('banks').select('*').eq('id', bankId).single();
  if (!bank) throw notFound('Bank not found');

  const masked = '•••• ' + accountNumber.slice(-4);
  const accountName = `${bank.name} ${accountType}`;
  const accountNameAr = bank.name_ar ? `${accountType === 'Savings' ? 'حساب توفير' : 'الحساب الجاري'} - ${bank.name_ar}` : null;

  const { data, error } = await supabase
    .from('linked_accounts')
    .insert({
      user_id: userId,
      bank_id: bankId,
      account_name: accountName,
      account_name_ar: accountNameAr,
      account_number: accountNumber,
      masked_number: masked,
      holder_name: holderName,
      account_type: accountType,
      balance: 0,
      logo: bank.short,
      logo_bg: '#EEEEEE',
      logo_fg: bank.color || '#333333',
    })
    .select('*, banks!inner(name, name_ar, short, color)')
    .single();

  if (error) throw error;
  return formatAccount(data);
}

function formatAccount(row) {
  return {
    id: row.id,
    bank: row.banks?.name || row.bank_id,
    bankAr: row.banks?.name_ar || '',
    name: row.account_name,
    nameAr: row.account_name_ar || '',
    number: row.masked_number,
    fullNumber: row.account_number,
    holder: row.holder_name,
    type: row.account_type,
    balance: parseFloat(row.balance),
    currency: row.currency,
    status: row.status,
    linkedOn: formatDateSimple(row.linked_on),
    linkedOnAr: formatDateSimpleAr(row.linked_on),
    logo: row.logo,
    logoBg: row.logo_bg,
    logoFg: row.logo_fg,
  };
}

function formatDateSimple(d) {
  if (!d) return '';
  const date = new Date(d);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function formatDateSimpleAr(d) {
  if (!d) return '';
  const date = new Date(d);
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}
