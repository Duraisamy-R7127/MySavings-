export const IST_TIMEZONE = 'Asia/Kolkata';

/**
 * Formats a number in Indian Rupee (INR) with Indian numbering system (e.g. ₹1,00,000).
 */
export function formatINR(amount = 0) {
  const num = Number(amount) || 0;
  const hasDecimals = Math.abs(num % 1) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(num);
}

/**
 * Formats large INR values compactly for chart axes (e.g. ₹1.5L, ₹25K).
 */
export function formatINRShort(amount = 0) {
  const num = Number(amount) || 0;
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`;
  return `₹${num}`;
}

/**
 * Formats a YYYY-MM-DD key or Date into Indian date format: DD MMM YYYY (e.g. 31 Dec 2026).
 */
export function formatIndianDate(input) {
  if (!input) return '—';
  let date;
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    date = new Date(`${input.trim()}T00:00:00+05:30`);
  } else {
    date = new Date(input);
  }
  if (Number.isNaN(date.getTime())) return '—';

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).formatToParts(date);

  const day = parts.find((p) => p.type === 'day')?.value || '';
  const month = parts.find((p) => p.type === 'month')?.value || '';
  const year = parts.find((p) => p.type === 'year')?.value || '';
  return `${day} ${month} ${year}`;
}

/**
 * Returns today's date as YYYY-MM-DD in Asia/Kolkata timezone.
 */
export function getTodayISTKey() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
