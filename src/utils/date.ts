const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

/** Today's date as YYYY-MM-DD (local). */
export const todayISO = (): string => {
  const d = new Date();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
};

/** Parse a YYYY-MM-DD string into a local Date (avoids UTC off-by-one). */
const parseISO = (iso: string): Date => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
};

export interface FormattedDate {
  full: string; // "24 July 2026"
  weekday: string; // "Friday"
  short: string; // "24 Jul"
  isToday: boolean;
  isYesterday: boolean;
  relative: string; // "Today" | "Yesterday" | full
}

export const formatEditionDate = (iso: string): FormattedDate => {
  const d = parseISO(iso);
  const full = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  const short = `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
  const weekday = WEEKDAYS[d.getDay()];

  const today = parseISO(todayISO());
  const diffDays = Math.round((today.getTime() - d.getTime()) / 86400000);
  const isToday = diffDays === 0;
  const isYesterday = diffDays === 1;

  return {
    full,
    weekday,
    short,
    isToday,
    isYesterday,
    relative: isToday ? 'Today' : isYesterday ? 'Yesterday' : full,
  };
};
