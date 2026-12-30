import { isEn } from './i18n.js';

const MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];
const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const months = () => (isEn() ? MONTHS_EN : MONTHS_AR);
const days = () => (isEn() ? DAYS_EN : DAYS_AR);

// Every stored timestamp is formatted in the business timezone, never the host's.
export const TZ = 'Africa/Cairo';
const ZONE_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short',
});
const WEEKDAY = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
export function zoneParts(input) {
  if (typeof input === 'string') {
    const m = input.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
    const hasZone = /[zZ]$|[+-]\d{2}:?\d{2}$/.test(input);
    if (m && !hasZone) {
      const wd = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay();
      return { y: +m[1], m: +m[2], d: +m[3], h: +(m[4] || 0), min: +(m[5] || 0), wd };
    }
  }
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return null;
  const p = {};
  for (const part of ZONE_FMT.formatToParts(d)) if (part.type !== 'literal') p[part.type] = part.value;
  return { y: Number(p.year), m: Number(p.month), d: Number(p.day), h: Number(p.hour), min: Number(p.minute), wd: WEEKDAY[p.weekday] };
}

const currency = () => (isEn() ? 'EGP' : 'ج.م');
export const cur = currency;

export function money(value, cur) {
  return `${nf.format(Number(value || 0))}\u00A0${cur || currency()}`;
}

export function money2(value, cur) {
  return `${nf2.format(Number(value || 0))}\u00A0${cur || currency()}`;
}

export function num(value) {
  return nf.format(Number(value || 0));
}

export function pct(value) {
  return `${nf.format(Number(value || 0))}%`;
}

export function isoDate(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function arDate(input) {
  const z = zoneParts(input);
  return z ? `${z.d} ${months()[z.m - 1]} ${z.y}` : '—';
}

export function arShortDate(input) {
  const z = zoneParts(input);
  return z ? `${z.d} ${months()[z.m - 1]}` : '—';
}

export function tickDate(input) {
  const z = zoneParts(input);
  if (!z) return '—';
  const m = months()[z.m - 1];
  return `${z.d} ${isEn() ? m.slice(0, 3) : m}`;
}

export function monthLabel(input) {
  const z = zoneParts(input);
  return z ? months()[z.m - 1] : '—';
}

export function arDay(input) {
  const z = zoneParts(input);
  return z ? days()[z.wd] : '';
}

export function arDateTime(input) {
  const z = zoneParts(input);
  if (!z) return '—';
  return `${arShortDate(input)} · ${String(z.h).padStart(2, '0')}:${String(z.min).padStart(2, '0')}`;
}

export function daysAgo(n) {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

export { MONTHS_AR as MONTHS, DAYS_AR as DAYS, months, days };

export function todayIso(offset = 0) {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

// A Date or an ISO string -> "6:00 م" / "6:00 PM". Times are formatted here and
// never pass through the dictionary.
export function clockOf(input) {
  const z = zoneParts(input);
  if (!z) return '—';
  return arClock(`${String(z.h).padStart(2, '0')}:${String(z.min).padStart(2, '0')}`);
}

// 18:00 -> "6 م" / "6 PM"
export function arClock(time) {
  const raw = String(time);
  const src = raw.includes('T') ? raw.slice(11, 16) : raw;
  const [h, mm] = src.split(':').map(Number);
  const suffix = h < 12 ? (isEn() ? 'AM' : 'ص') : (isEn() ? 'PM' : 'م');
  const hour = h % 12 === 0 ? 12 : h % 12;
  return mm === 0 ? `${hour} ${suffix}` : `${hour}:${String(mm).padStart(2, '0')} ${suffix}`;
}

// Arabic agrees with the number in four ways, not two: one, the dual, the 3-to-10
// plural and the 11-and-up singular. The dual already means two, so it stands on
// its own without a number in front of it.
export function arCount(n, one, two, few, many) {
  const v = Math.abs(Number(n) || 0);
  if (v === 2) return two;
  return `${v} ${v >= 3 && v <= 10 ? few : v === 1 ? one : many}`;
}
