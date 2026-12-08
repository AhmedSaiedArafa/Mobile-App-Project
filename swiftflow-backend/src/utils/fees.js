export function transferFee(amount) {
  if (!amount || amount <= 0) return 0;
  return Math.round(Math.min(20, Math.max(0.5, amount * 0.001)) * 100) / 100;
}

export function billFee(amount) {
  if (!amount || amount <= 0) return 0;
  return amount >= 1000 ? 5 : 2.5;
}
