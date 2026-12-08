import { api } from './client';

export async function inquire({ categoryId, providerId, reference }) {
  return api('/bills/inquire', { method: 'POST', body: { categoryId, providerId, reference } });
}

export async function pay(data) {
  return api('/bills/pay', { method: 'POST', body: data });
}
