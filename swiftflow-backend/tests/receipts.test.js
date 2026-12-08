import { describe, it, expect, jest, beforeEach } from '@jest/globals';

process.env.SUPABASE_URL = 'https://test.supabase.co';
process.env.SUPABASE_SECRET_KEY = 'test-secret-key';
process.env.SUPABASE_PUBLISHABLE_KEY = 'test-public-key';
process.env.NODE_ENV = 'test';

const upload = jest.fn();
const createSignedUrl = jest.fn();
const from = jest.fn(() => ({ upload, createSignedUrl }));

jest.unstable_mockModule('../src/config/supabase.js', () => ({
  supabase: { storage: { from } },
  supabasePublic: {},
}));

const tx = {
  id: 'tx-1', type: 'bill', title: 'North Cairo Electricity', amount: -450, fee: 2.5,
  reference: 'IPN123', status: 'success', date: 'Dec 08, 2026 • 01:00 PM', from: 'CIB (•••1234)', to: 'NCEDC', method: 'Bill payment',
};
const getTransactionById = jest.fn(async () => tx);
jest.unstable_mockModule('../src/services/transactionsService.js', () => ({ getTransactionById }));

const svc = await import('../src/services/receiptsService.js');

describe('receiptsService (Supabase Storage)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    upload.mockResolvedValue({ data: { path: 'u1/tx-1.pdf' }, error: null });
    createSignedUrl.mockResolvedValue({ data: { signedUrl: 'https://signed/url' }, error: null });
  });

  it('builds a real PDF', async () => {
    const pdf = await svc.buildReceiptPdf(tx);
    expect(Buffer.isBuffer(pdf)).toBe(true);
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pdf.length).toBeGreaterThan(1000);
  });

  it('uploads the PDF to the private receipts bucket under the user folder', async () => {
    const res = await svc.saveReceipt('u1', 'tx-1');
    expect(getTransactionById).toHaveBeenCalledWith('u1', 'tx-1');
    expect(from).toHaveBeenCalledWith('receipts');
    expect(upload).toHaveBeenCalledWith('u1/tx-1.pdf', expect.any(Buffer), { contentType: 'application/pdf', upsert: true });
    expect(createSignedUrl).toHaveBeenCalledWith('u1/tx-1.pdf', 3600);
    expect(res).toEqual({ url: 'https://signed/url', expiresIn: 3600, saved: true });
  });

  it('reports a missing bucket clearly', async () => {
    upload.mockResolvedValue({ data: null, error: { message: 'Bucket not found' } });
    await expect(svc.saveReceipt('u1', 'tx-1')).rejects.toMatchObject({ statusCode: 503, code: 'STORAGE_NOT_CONFIGURED' });
  });

  it('getReceipt returns 404 when no receipt was saved', async () => {
    createSignedUrl.mockResolvedValue({ data: null, error: { message: 'Object not found' } });
    await expect(svc.getReceipt('u1', 'tx-1')).rejects.toMatchObject({ statusCode: 404 });
  });

  it("does not touch storage for someone else's transaction", async () => {
    getTransactionById.mockRejectedValueOnce(Object.assign(new Error('Transaction not found'), { statusCode: 404 }));
    await expect(svc.saveReceipt('u2', 'tx-1')).rejects.toThrow('Transaction not found');
    expect(upload).not.toHaveBeenCalled();
  });
});
