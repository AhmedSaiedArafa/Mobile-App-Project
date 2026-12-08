import { describe, it, expect, jest, beforeEach } from '@jest/globals';

process.env.SUPABASE_URL = 'https://test.supabase.co';
process.env.SUPABASE_SECRET_KEY = 'test-secret-key';
process.env.SUPABASE_PUBLISHABLE_KEY = 'test-public-key';
process.env.NODE_ENV = 'test';

// Simple fake of the Supabase query builder (filters rows with .eq())
let db;
function query(table) {
  const filters = [];
  let limitN = Infinity;
  const rows = () => (db[table] || []).filter((r) => filters.every(([k, v]) => r[k] === v)).slice(0, limitN);
  const b = {
    select: () => b,
    eq: (k, v) => { filters.push([k, v]); return b; },
    gte: () => b,
    or: () => b,
    order: () => b,
    limit: (n) => { limitN = n; return b; },
    maybeSingle: async () => ({ data: rows()[0] || null, error: null }),
    single: async () => ({ data: rows()[0] || null, error: null }),
    update: () => b,
    then: (resolve) => resolve({ data: rows(), error: null }),
  };
  return b;
}
const rpc = jest.fn(async () => ({ data: { id: 'tx-1', reference: 'IPN1' }, error: null }));

jest.unstable_mockModule('../src/config/supabase.js', () => ({
  supabase: { from: (t) => query(t), rpc },
  supabasePublic: {},
}));
jest.unstable_mockModule('bcrypt', () => ({ default: { compare: async () => true } }));

const { resolveReceiver, executeTransfer, executeOwnTransfer } = await import('../src/services/transfersService.js');

const SENDER = 'user-a';
const SENDER_ACCT = '11111111-1111-1111-1111-111111111111';

beforeEach(() => {
  rpc.mockClear();
  db = {
    users: [
      { id: SENDER, full_name: 'Ahmed', full_name_ar: 'أحمد', phone: '01001234567', pin_hash: 'x' },
      { id: 'user-b', full_name: 'Mona', full_name_ar: 'منى', phone: '01112223333' },
      { id: 'user-c', full_name: 'Omar', full_name_ar: 'عمر', phone: '01223334444' }, // has an account, no IPA
      { id: 'user-d', full_name: 'Sara', full_name_ar: 'سارة', phone: '01556667777' }, // no account at all
    ],
    ipa_addresses: [
      { user_id: SENDER, account_id: SENDER_ACCT, address: 'ahmed@swiftflow', is_default: true, users: { full_name: 'Ahmed' } },
      { user_id: 'user-b', account_id: 'acct-b', address: 'mona@swiftflow', is_default: true, users: { full_name: 'Mona', full_name_ar: 'منى' } },
    ],
    linked_accounts: [
      { id: SENDER_ACCT, user_id: SENDER, account_number: '1000234567891', users: { full_name: 'Ahmed' } },
      { id: 'acct-b', user_id: 'user-b', account_number: '3000111122223', users: { full_name: 'Mona', full_name_ar: 'منى' } },
      { id: 'acct-c', user_id: 'user-c', account_number: '4000555566667', users: { full_name: 'Omar', full_name_ar: 'عمر' } },
    ],
    transactions: [],
  };
});

describe('resolveReceiver', () => {
  it('IPA: finds the user and the account linked to the IPA', async () => {
    const r = await resolveReceiver({ toIPA: 'Mona@SwiftFlow' });
    expect(r).toMatchObject({ receiverUserId: 'user-b', receiverAccountId: 'acct-b', receiverName: 'Mona' });
  });

  it('mobile: uses the default IPA account', async () => {
    const r = await resolveReceiver({ toMobile: '01112223333' });
    expect(r).toMatchObject({ receiverUserId: 'user-b', receiverAccountId: 'acct-b' });
  });

  it('mobile: uses their bank account when they have no IPA', async () => {
    const r = await resolveReceiver({ toMobile: '01223334444' });
    expect(r).toMatchObject({ receiverUserId: 'user-c', receiverAccountId: 'acct-c' });
  });

  it('mobile: refuses a user with no bank account', async () => {
    await expect(resolveReceiver({ toMobile: '01556667777' })).rejects.toMatchObject({ code: 'RECEIVER_HAS_NO_ACCOUNT' });
  });

  it('unknown IPA or mobile returns 404', async () => {
    await expect(resolveReceiver({ toIPA: 'nobody@swiftflow' })).rejects.toMatchObject({ statusCode: 404 });
    await expect(resolveReceiver({ toMobile: '01099999999' })).rejects.toMatchObject({ statusCode: 404 });
  });

  it('bank account linked in SwiftFlow is an internal transfer', async () => {
    const r = await resolveReceiver({ toBankAccount: '4000555566667' });
    expect(r).toMatchObject({ receiverUserId: 'user-c', receiverAccountId: 'acct-c', receiverName: 'Omar' });
  });

  it('outside bank account is an external transfer', async () => {
    const r = await resolveReceiver({ toBankAccount: '9999000011112', toBeneficiaryName: 'Ali' });
    expect(r).toMatchObject({ receiverUserId: null, receiverAccountId: null, toLabel: 'Ali' });
  });
});

describe('executeTransfer', () => {
  const base = { fromAccountId: SENDER_ACCT, amount: 500, pin: '123456' };

  it('sends to another user with their account credited', async () => {
    const res = await executeTransfer(SENDER, { ...base, toIPA: 'mona@swiftflow' });
    expect(rpc).toHaveBeenCalledWith('transfer_money', expect.objectContaining({
      p_sender_user_id: SENDER, p_from_account_id: SENDER_ACCT,
      p_receiver_user_id: 'user-b', p_to_account_id: 'acct-b', p_amount: 500,
    }));
    expect(res).toMatchObject({ id: 'tx-1', status: 'success', kind: 'transfer' });
  });

  it('blocks sending to the same account it comes from', async () => {
    await expect(executeTransfer(SENDER, { ...base, toIPA: 'ahmed@swiftflow' })).rejects.toMatchObject({ code: 'SAME_ACCOUNT' });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('never calls the database transfer when the receiver has no account', async () => {
    await expect(executeTransfer(SENDER, { ...base, toMobile: '01556667777' })).rejects.toMatchObject({ code: 'RECEIVER_HAS_NO_ACCOUNT' });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('turns the database safety check into a clear error', async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'RECEIVER_ACCOUNT_NOT_FOUND' } });
    await expect(executeTransfer(SENDER, { ...base, toIPA: 'mona@swiftflow' })).rejects.toMatchObject({ code: 'RECEIVER_HAS_NO_ACCOUNT' });
  });

  it('reports insufficient balance', async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'INSUFFICIENT_BALANCE' } });
    await expect(executeTransfer(SENDER, { ...base, toIPA: 'mona@swiftflow' })).rejects.toMatchObject({ code: 'INSUFFICIENT_BALANCE' });
  });
});

describe('executeOwnTransfer (between my accounts)', () => {
  const OTHER = '22222222-2222-2222-2222-222222222222';
  const base = { fromAccountId: SENDER_ACCT, toAccountId: OTHER, amount: 300, pin: '123456' };

  it('calls own_transfer with no fee and returns a transfer result', async () => {
    rpc.mockResolvedValueOnce({ data: { id: 'tx-own', reference: 'IPN9', fee: 0 }, error: null });
    const res = await executeOwnTransfer(SENDER, base);
    expect(rpc).toHaveBeenCalledWith('own_transfer', {
      p_user_id: SENDER, p_from_account_id: SENDER_ACCT, p_to_account_id: OTHER, p_amount: 300, p_note: null,
    });
    expect(res).toMatchObject({ id: 'tx-own', fee: 0, status: 'success', kind: 'transfer' });
  });

  it('rejects the same account on both sides', async () => {
    await expect(executeOwnTransfer(SENDER, { ...base, toAccountId: SENDER_ACCT })).rejects.toMatchObject({ code: 'SAME_ACCOUNT' });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('maps database errors', async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'INSUFFICIENT_BALANCE' } });
    await expect(executeOwnTransfer(SENDER, base)).rejects.toMatchObject({ code: 'INSUFFICIENT_BALANCE' });
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'RECEIVER_ACCOUNT_NOT_FOUND' } });
    await expect(executeOwnTransfer(SENDER, base)).rejects.toMatchObject({ statusCode: 404 });
  });

  it('says clearly when the SQL function has not been installed yet', async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { code: 'PGRST202', message: 'Could not find the function public.own_transfer' } });
    await expect(executeOwnTransfer(SENDER, base)).rejects.toMatchObject({ statusCode: 503, code: 'OWN_TRANSFER_NOT_INSTALLED' });
  });
});
