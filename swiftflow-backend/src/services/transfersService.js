import bcrypt from 'bcrypt';
import { supabase } from '../config/supabase.js';
import { DAILY_TRANSFER_LIMIT, PIN_MAX_ATTEMPTS, PIN_LOCK_MINUTES } from '../config/constants.js';
import { AppError, unprocessable, notFound, badRequest, wrongPin, pinLocked } from '../utils/errors.js';
import { transferFee } from '../utils/fees.js';

const OWN_METHOD = 'Between my accounts';

// Transfer between two of the user's own accounts.
// No fee and it doesn't count toward the daily limit.
export async function executeOwnTransfer(userId, body) {
  const user = await getUser(userId);
  await verifyPin(user, body.pin);

  if (body.fromAccountId === body.toAccountId) {
    throw badRequest('SAME_ACCOUNT', 'Choose two different accounts');
  }

  const { data: result, error } = await supabase.rpc('own_transfer', {
    p_user_id: userId,
    p_from_account_id: body.fromAccountId,
    p_to_account_id: body.toAccountId,
    p_amount: body.amount,
    p_note: body.note || null,
  });

  if (error) {
    const msg = error.message || '';
    if (error.code === 'PGRST202' || /could not find the function/i.test(msg)) {
      throw new AppError(503, 'OWN_TRANSFER_NOT_INSTALLED', 'Run supabase/functions.sql in Supabase to enable transfers between your accounts');
    }
    if (msg.includes('INSUFFICIENT_BALANCE')) throw unprocessable('INSUFFICIENT_BALANCE', 'Insufficient balance for this transfer');
    if (msg.includes('RECEIVER_ACCOUNT_NOT_FOUND')) throw notFound('Destination account not found');
    if (msg.includes('ACCOUNT_NOT_FOUND')) throw notFound('Source account not found');
    if (msg.includes('SAME_ACCOUNT')) throw badRequest('SAME_ACCOUNT', 'Choose two different accounts');
    throw error;
  }

  return { ...result, fee: 0, status: 'success', kind: 'transfer' };
}

const noAccount = () =>
  unprocessable('RECEIVER_HAS_NO_ACCOUNT', "This user has no bank account linked to SwiftFlow yet, so they can't receive money");

// Account that gets money sent to a mobile number: the default IPA's account, else the oldest account
async function receivingAccountFor(userId) {
  const { data: defaultIpa } = await supabase
    .from('ipa_addresses')
    .select('account_id')
    .eq('user_id', userId)
    .eq('is_default', true)
    .maybeSingle();
  if (defaultIpa?.account_id) return defaultIpa.account_id;

  const { data: accounts } = await supabase
    .from('linked_accounts')
    .select('id')
    .eq('user_id', userId)
    .order('linked_on', { ascending: true })
    .limit(1);
  return accounts?.[0]?.id || null;
}

// Find who receives the transfer. For an outside bank account the user and account are null.
export async function resolveReceiver(body) {
  if (body.toIPA) {
    const { data: ipa } = await supabase
      .from('ipa_addresses')
      .select('user_id, account_id, users!inner(full_name, full_name_ar)')
      .eq('address', body.toIPA.toLowerCase())
      .maybeSingle();

    if (!ipa) throw notFound('IPA address not found');
    return {
      receiverUserId: ipa.user_id,
      receiverAccountId: ipa.account_id,
      receiverName: ipa.users.full_name,
      receiverNameAr: ipa.users.full_name_ar,
      toLabel: body.toIPA,
      method: 'Transfer by IPA',
      methodAr: 'تحويل عبر IPA',
    };
  }

  if (body.toMobile) {
    const { data: mobileUser } = await supabase
      .from('users')
      .select('id, full_name, full_name_ar')
      .eq('phone', body.toMobile)
      .maybeSingle();

    if (!mobileUser) throw notFound('No user registered with this mobile number');

    const accountId = await receivingAccountFor(mobileUser.id);
    if (!accountId) throw noAccount();

    return {
      receiverUserId: mobileUser.id,
      receiverAccountId: accountId,
      receiverName: mobileUser.full_name,
      receiverNameAr: mobileUser.full_name_ar,
      toLabel: `+20 ${body.toMobile.slice(1)}`,
      method: 'Transfer by Mobile',
      methodAr: 'تحويل عبر الموبايل',
    };
  }

  // If the account number belongs to one SwiftFlow user, it's an internal transfer
  let internal = null;
  if (body.toBankAccount) {
    const { data: matches } = await supabase
      .from('linked_accounts')
      .select('id, user_id, users!inner(full_name, full_name_ar)')
      .eq('account_number', body.toBankAccount)
      .limit(2);
    if (matches?.length === 1) internal = matches[0];
  }

  return {
    receiverUserId: internal?.user_id || null,
    receiverAccountId: internal?.id || null,
    receiverName: internal?.users?.full_name || body.toBeneficiaryName || null,
    receiverNameAr: internal?.users?.full_name_ar || null,
    toLabel: body.toBeneficiaryName || internal?.users?.full_name || body.toBankAccount,
    method: 'Bank transfer',
    methodAr: 'تحويل بنكي',
  };
}

export async function executeTransfer(userId, body) {
  const user = await getUser(userId);
  await verifyPin(user, body.pin);

  const amount = body.amount;
  const fee = transferFee(amount);

  await checkDailyLimit(userId, amount);

  const {
    receiverUserId, receiverAccountId, receiverName, receiverNameAr, toLabel, method, methodAr,
  } = await resolveReceiver(body);

  // Sending to the same account would only cost the fee
  if (receiverAccountId && receiverAccountId === body.fromAccountId) {
    throw badRequest('SAME_ACCOUNT', "You can't transfer money to the same account you are sending from");
  }

  const { data: result, error } = await supabase.rpc('transfer_money', {
    p_sender_user_id: userId,
    p_from_account_id: body.fromAccountId,
    p_receiver_user_id: receiverUserId,
    p_to_account_id: receiverAccountId,
    p_amount: amount,
    p_fee: fee,
    p_method: method,
    p_method_ar: methodAr,
    p_to_label: toLabel,
    p_to_ipa: body.toIPA || null,
    p_to_mobile: body.toMobile || null,
    p_to_bank_account: body.toBankAccount || null,
    p_purpose: body.purpose || null,
    p_note: body.note || null,
    p_receiver_name: receiverName,
    p_receiver_name_ar: receiverNameAr,
    p_sender_name: user.full_name,
    p_sender_name_ar: user.full_name_ar,
  });

  if (error) {
    if (error.message?.includes('INSUFFICIENT_BALANCE')) {
      throw unprocessable('INSUFFICIENT_BALANCE', 'Insufficient balance for this transfer');
    }
    if (error.message?.includes('RECEIVER_ACCOUNT_NOT_FOUND')) {
      throw unprocessable('RECEIVER_HAS_NO_ACCOUNT', "The receiver's account could not be found");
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
    kind: 'transfer',
    recipient: {
      name: receiverName || toLabel,
      nameAr: receiverNameAr || receiverName || toLabel,
      ipa: body.toIPA || '',
      accent: 'purple',
    },
  };
}

export async function resolveMobile(mobile) {
  const { data: user } = await supabase
    .from('users')
    .select('full_name, full_name_ar')
    .eq('phone', mobile)
    .single();

  if (!user) throw notFound('No user registered with this mobile number');

  const { data: ipa } = await supabase
    .from('ipa_addresses')
    .select('address')
    .eq('user_id', user.id)
    .eq('is_default', true)
    .single();

  return {
    name: user.full_name,
    nameAr: user.full_name_ar || '',
    ipa: ipa?.address || '',
    accent: 'green',
  };
}

async function getUser(userId) {
  const { data } = await supabase
    .from('users')
    .select('id, full_name, full_name_ar, pin_hash, pin_attempts, pin_locked_until')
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

async function checkDailyLimit(userId, amount) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const { data } = await supabase
    .from('transactions')
    .select('amount')
    .eq('user_id', userId)
    .eq('type', 'sent')
    .eq('status', 'success')
    // own-account transfers don't count
    .or(`method.is.null,method.neq.${OWN_METHOD}`)
    .gte('created_at', startOfDay.toISOString());

  const todayTotal = (data || []).reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

  if (todayTotal + amount > DAILY_TRANSFER_LIMIT) {
    throw unprocessable(
      'DAILY_LIMIT_EXCEEDED',
      `Daily transfer limit is ${DAILY_TRANSFER_LIMIT.toLocaleString()} EGP. You have used ${todayTotal.toLocaleString()} EGP today.`
    );
  }
}
