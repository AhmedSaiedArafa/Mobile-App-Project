export function formatMoney(value) {
  const [int, dec] = Math.abs(Number(value) || 0).toFixed(2).split('.');
  return `${int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${dec}`;
}

const MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(date, lang = 'en') {
  const d = new Date(date);
  const h = d.getHours() % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  const am = d.getHours() < 12;
  if (lang === 'ar') {
    return `${d.getDate()} ${MONTHS_AR[d.getMonth()]} ${d.getFullYear()} • ${h}:${m} ${am ? 'ص' : 'م'}`;
  }
  return `${MONTHS_EN[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} • ${h}:${m} ${am ? 'AM' : 'PM'}`;
}

export function formatMemberSince(date) {
  const d = new Date(date);
  return {
    en: `${MONTHS_EN[d.getMonth()]} ${d.getFullYear()}`,
    ar: `${MONTHS_AR[d.getMonth()]} ${d.getFullYear()}`,
  };
}
