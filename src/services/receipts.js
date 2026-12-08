// Receipt helpers. The backend creates the PDF and saves it in Supabase Storage,
// the app just gets a temporary link and opens it.
import { Linking } from 'react-native';
import * as transactionsApi from './api/transactions';

// Save the receipt and return its link
export async function saveReceipt(transactionId) {
  const { url } = await transactionsApi.saveReceipt(transactionId);
  return url;
}

// Open the receipt, saving it first if it doesn't exist yet
export async function openReceipt(transactionId) {
  let url;
  try {
    ({ url } = await transactionsApi.getReceipt(transactionId));
  } catch (e) {
    if (e?.status !== 404) throw e;
    url = await saveReceipt(transactionId);
  }
  await Linking.openURL(url);
  return url;
}

// Which error message to show
export function receiptErrorKey(e) {
  return e?.code === 'STORAGE_NOT_CONFIGURED' ? 'receipt.notConfigured' : 'receipt.failed';
}
