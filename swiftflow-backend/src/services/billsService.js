import bcrypt from 'bcrypt';
import { supabase } from '../config/supabase.js';
import { PIN_MAX_ATTEMPTS, PIN_LOCK_MINUTES } from '../config/constants.js';
import { unprocessable, notFound, wrongPin, pinLocked } from '../utils/errors.js';
import { billFee } from '../utils/fees.js';

// Fake bill inquiry for the demo: the same reference always gives the same amount.
// Replace with a real biller API later.
export async function inquireBill({ categoryId, providerId, reference }) {
  const { data: provider } = await supabase
    .from('providers')
    .select('name, name_ar')
    .eq('id', providerId)
    .eq('category_id', categoryId)
    .single();

  if (!provider) throw notFound('Provider not found');

  // Deterministic fake amount based on reference hash
  let hash = 0;
  for (let i = 0; i < reference.length; i++) {
    hash = ((hash << 5) - hash + reference.charCodeAt(i)) | 0;
  }
  const due = 150 + Math.abs(hash % 900);

  const now = new Date();
  const dueDate = new Date(now);
  dueDate.setDate(dueDate.getDate() + 10);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  return {
    customer: 'Ahmed Saied',
    customerAr: 'أحمد سعيد',
    period: `${months[now.getMonth()]} ${now.getFullYear()}`,
    periodAr: `${monthsAr[now.getMonth()]} ${now.getFullYear()}`,
    dueDate: `${months[dueDate.getMonth()]} ${String(dueDate.getDate()).padStart(2, '0')}, ${dueDate.getFullYear()}`,
    dueDateAr: `${dueDate.getDate()} ${monthsAr[dueDate.getMonth()]} ${dueDate.getFullYear()}`,
    due,
    _simulation: true,
  };
}

export async function payBill(userId, body) {
  const user = await getUser(userId);
  await verifyPin(user, body.pin);

  const { data: provider } = await supabase
    .from('providers')
    .select('name, name_ar')
    .eq('id', body.providerId)
    .eq('category_id', body.categoryId)
    .single();

  if (!provider) throw notFound('Provider not found');

  const amount = body.amount;
  const fee = billFee(amount);

  const { data: result, error } = await supabase.rpc('pay_bill', {
    p_user_id: userId,
    p_from_account_id: body.fromAccountId,
    p_amount: amount,
    p_fee: fee,
    p_category_id: body.categoryId,
    p_provider_id: body.providerId,
    p_provider_name: provider.name,
    p_provider_name_ar: provider.name_ar || provider.name,
    p_bill_reference: body.reference,
    p_service: body.service || null,
  });

  if (error) {
    if (error.message?.includes('INSUFFICIENT_BALANCE')) {
      throw unprocessable('INSUFFICIENT_BALANCE', 'Insufficient balance');
    }
    if (error.message?.includes('ACCOUNT_NOT_FOUND')) {
      throw notFound('Source account not found');
    }
    throw error;
  }

  return {
    ...result,
    fee,
    status: 'success',
    kind: 'bill',
    title: provider.name,
    subtitle: provider.name_ar || provider.name,
  };
}

async function getUser(userId) {
  const { data } = await supabase
    .from('users')
    .select('id, pin_hash, pin_attempts, pin_locked_until')
    .eq('id', userId)
    .single();
  return data;
}

async function verifyPin(user, pin) {
  if (user.pin_locked_until && new Date(user.pin_locked_until) > new Date()) {
    const remaining = Math.ceil((new Date(user.pin_locked_until) - Date.now()) / 60_000);
    throw pinLocked(remaining);
  }
  const match = await bcrypt.compare(pin, user.pin_hash);
  if (!match) {
    const attempts = (user.pin_attempts || 0) + 1;
    const update = { pin_attempts: attempts };
    if (attempts >= PIN_MAX_ATTEMPTS) {
      update.pin_locked_until = new Date(Date.now() + PIN_LOCK_MINUTES * 60_000).toISOString();
    }
    await supabase.from('users').update(update).eq('id', user.id);
    if (attempts >= PIN_MAX_ATTEMPTS) {
      throw pinLocked(PIN_LOCK_MINUTES);
    }
    throw wrongPin(PIN_MAX_ATTEMPTS - attempts);
  }
  await supabase.from('users').update({ pin_attempts: 0, pin_locked_until: null }).eq('id', user.id);
}
