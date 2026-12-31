const MONTHS_SHORT = [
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

const MONTHS_LONG = [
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

/**
 * Returns a local calendar date string in YYYY-MM-DD format.
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateString(d);
}

export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

/**
 * Formats YYYY-MM-DD or ISO-8601 date strings cleanly (e.g., "Dec 30, 2026").
 */
export function formatDisplayDate(input: string, long = false): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
  let date: Date;
  if (match) {
    date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  } else {
    date = new Date(input);
  }
  if (Number.isNaN(date.getTime())) return input;
  const month = (long ? MONTHS_LONG : MONTHS_SHORT)[date.getMonth()];
  return `${month} ${date.getDate()}, ${date.getFullYear()}`;
}

/**
 * Returns a concise month-year heading (e.g., "December 2026") for timeline grouping.
 */
export function formatMonthYear(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'Earlier';
  return `${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`;
}
