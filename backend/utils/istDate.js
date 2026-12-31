const IST_TIMEZONE = 'Asia/Kolkata';

const istFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: IST_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/**
 * Returns YYYY-MM-DD in Asia/Kolkata timezone.
 */
export function getISTDateKey(input = new Date()) {
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    return input.trim();
  }
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid date provided');
  }
  return istFormatter.format(date);
}

/**
 * Returns today's YYYY-MM-DD in Asia/Kolkata.
 */
export function getTodayISTKey() {
  return getISTDateKey(new Date());
}

/**
 * Converts a YYYY-MM-DD IST key into a Date object anchored at IST midnight.
 */
export function istKeyToDate(dateKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    throw new Error('Invalid dateKey format, expected YYYY-MM-DD');
  }
  return new Date(`${dateKey}T00:00:00.000+05:30`);
}

/**
 * Parses YYYY-MM-DD into numeric parts { year, month (1-12), day }.
 */
export function parseISTKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return { year: y, month: m, day: d };
}

/**
 * Adds `deltaDays` to a YYYY-MM-DD key safely in UTC calendar arithmetic.
 */
export function addDaysToKey(dateKey, deltaDays) {
  const { year, month, day } = parseISTKey(dateKey);
  const dt = new Date(Date.UTC(year, month - 1, day + deltaDays));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns Monday-to-Sunday range in IST for the week containing `dateKey`.
 */
export function getWeekRangeIST(dateKey = getTodayISTKey()) {
  const { year, month, day } = parseISTKey(dateKey);
  const dt = new Date(Date.UTC(year, month - 1, day));
  const jsDay = dt.getUTCDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;

  const startKey = addDaysToKey(dateKey, diffToMonday);
  const endKey = addDaysToKey(startKey, 6);

  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const shortNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const days = dayNames.map((dayName, idx) => ({
    dateKey: addDaysToKey(startKey, idx),
    dayName,
    shortName: shortNames[idx],
  }));

  return { startKey, endKey, days };
}

/**
 * Returns startKey, endKey, and daysInMonth for a given year and 1-indexed month.
 */
export function getMonthRangeIST(year, month) {
  const y = Number(year);
  const m = Number(month);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const mm = String(m).padStart(2, '0');
  const startKey = `${y}-${mm}-01`;
  const endKey = `${y}-${mm}-${String(daysInMonth).padStart(2, '0')}`;
  return { startKey, endKey, daysInMonth, year: y, month: m };
}

/**
 * Returns startKey and endKey for a given year.
 */
export function getYearRangeIST(year) {
  const y = Number(year);
  return {
    startKey: `${y}-01-01`,
    endKey: `${y}-12-31`,
    year: y,
  };
}
