import { addDays } from './dates';
import { dayStatus } from './progress';
import type { DayKey, Family } from './types';

/**
 * Série de jours réussis consécutifs. Les jours sans routine prévue ne cassent
 * pas la série ; aujourd'hui ne la casse pas tant qu'il n'est pas fini.
 */
export function streakOf(f: Family, childId: string, today: DayKey, horizon = 365): number {
  let count = 0;
  const todayStatus = dayStatus(f, childId, today);
  if (todayStatus === 'reussi') count += 1;
  let day = addDays(today, -1);
  for (let i = 0; i < horizon; i++) {
    const s = dayStatus(f, childId, day);
    if (s === 'reussi') count += 1;
    else if (s !== 'libre') break;
    else if (!hasAnyHistoryBefore(f, day)) break;
    day = addDays(day, -1);
  }
  return count;
}

function hasAnyHistoryBefore(f: Family, day: DayKey): boolean {
  for (const k in f.logs) if (k < day) return true;
  return false;
}
