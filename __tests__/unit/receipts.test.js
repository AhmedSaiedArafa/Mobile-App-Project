import { Linking } from 'react-native';

jest.mock('../../src/services/api/transactions', () => ({
  saveReceipt: jest.fn(async () => ({ url: 'https://signed/new', expiresIn: 3600, saved: true })),
  getReceipt: jest.fn(async () => ({ url: 'https://signed/old', expiresIn: 3600, saved: true })),
}));

const api = require('../../src/services/api/transactions');
const { openReceipt, receiptErrorKey, saveReceipt } = require('../../src/services/receipts');

describe('receipts (Supabase Storage)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
  });

  it('saveReceipt returns the signed link', async () => {
    expect(await saveReceipt('tx-1')).toBe('https://signed/new');
    expect(api.saveReceipt).toHaveBeenCalledWith('tx-1');
  });

  it('openReceipt opens an existing receipt without re-uploading', async () => {
    await openReceipt('tx-1');
    expect(api.saveReceipt).not.toHaveBeenCalled();
    expect(Linking.openURL).toHaveBeenCalledWith('https://signed/old');
  });

  it('openReceipt saves first when none exists yet', async () => {
    api.getReceipt.mockRejectedValueOnce(Object.assign(new Error('nope'), { status: 404 }));
    await openReceipt('tx-1');
    expect(api.saveReceipt).toHaveBeenCalledWith('tx-1');
    expect(Linking.openURL).toHaveBeenCalledWith('https://signed/new');
  });

  it('openReceipt passes other errors on', async () => {
    api.getReceipt.mockRejectedValueOnce(Object.assign(new Error('down'), { status: 500 }));
    await expect(openReceipt('tx-1')).rejects.toThrow('down');
  });

  it('maps a missing bucket to its own message', () => {
    expect(receiptErrorKey({ code: 'STORAGE_NOT_CONFIGURED' })).toBe('receipt.notConfigured');
    expect(receiptErrorKey(new Error('x'))).toBe('receipt.failed');
  });
});
