import { api } from './client';

export async function getConfig() {
  return api('/catalog/config', { auth: false });
}

export async function getBanks() {
  return api('/catalog/banks', { auth: false });
}

export async function getBillCategories() {
  return api('/catalog/bill-categories', { auth: false });
}

export async function getProviders(categoryId) {
  return api(`/catalog/bill-categories/${categoryId}/providers`, { auth: false });
}

export async function getFAQs() {
  return api('/catalog/faqs', { auth: false });
}

export async function getSavedBillers() {
  return api('/catalog/saved-billers');
}

export async function saveBiller(data) {
  return api('/catalog/saved-billers', { method: 'POST', body: data });
}

export async function deleteBiller(id) {
  return api(`/catalog/saved-billers/${id}`, { method: 'DELETE' });
}

export async function submitSupportTicket(data) {
  return api('/catalog/support-tickets', { method: 'POST', body: data });
}
