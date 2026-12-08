import { api } from './client';

export async function getAccounts() {
  return api('/accounts');
}

export async function getAccount(id) {
  return api(`/accounts/${id}`);
}

export async function linkAccount({ bankId, holderName, accountNumber, accountType }) {
  return api('/accounts', { method: 'POST', body: { bankId, holderName, accountNumber, accountType } });
}
