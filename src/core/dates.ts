import type { DayKey } from './types';

const pad = (n: number): string => String(n).padStart(2, '0');

/** Jour « familial » : avant `startHour`, on compte encore la veille. */
export function dayKeyOf(ts: number, startHour = 0): DayKey {
  const d = new Date(ts - startHour * 3_600_000);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDayKey(key: DayKey): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) throw new Error(`Jour invalide : ${key}`);
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
}

export function isDayKey(v: unknown): v is DayKey {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = parseDayKey(v);
  return dayKeyOf(d.getTime()) === v;
}

export function addDays(key: DayKey, n: number): DayKey {
  const d = parseDayKey(key);
  d.setDate(d.getDate() + n);
  return dayKeyOf(d.getTime());
}

/** 0 = lundi … 6 = dimanche. */
export function weekdayOf(key: DayKey): number {
  return (parseDayKey(key).getDay() + 6) % 7;
}

/** Les 7 jours se terminant par `end` (inclus), du plus ancien au plus récent. */
export function lastDays(end: DayKey, n = 7): DayKey[] {
  const out: DayKey[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(addDays(end, -i));
  return out;
}

export function diffDays(a: DayKey, b: DayKey): number {
  return Math.round((parseDayKey(b).getTime() - parseDayKey(a).getTime()) / 86_400_000);
}

export const WEEKDAY_SHORT = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as const;
export const WEEKDAY_LONG = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'] as const;

export function formatDayLong(key: DayKey): string {
  const d = parseDayKey(key);
  const mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  return `${WEEKDAY_LONG[weekdayOf(key)]} ${d.getDate()} ${mois[d.getMonth()]}`;
}

export function isTime(v: unknown): v is string {
  return typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
}

export function minutesOfDay(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/** Moment de la journée pour l'accueil enfant. */
export function periodOf(ts: number): 'matin' | 'apresmidi' | 'soir' | 'nuit' {
  const h = new Date(ts).getHours();
  if (h >= 5 && h < 12) return 'matin';
  if (h >= 12 && h < 18) return 'apresmidi';
  if (h >= 18 && h < 22) return 'soir';
  return 'nuit';
}
