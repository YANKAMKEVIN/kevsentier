import { lastDays } from './dates';
import { dayStatus, logOf, routinesFor } from './progress';
import { streakOf } from './streak';
import type { DayKey, Family } from './types';

export interface WeekSummary {
  days: { day: DayKey; status: ReturnType<typeof dayStatus>; done: number; planned: number }[];
  completed: number;
  planned: number;
  rate: number;
  starsEarned: number;
  streak: number;
  /** Durée médiane (minutes) entre la première tâche et la fin, par routine terminée. */
  medianMinutes: number | null;
  /** Tâche la plus souvent restée non faite (routines entamées ou prévues). */
  hardestTask: { label: string; missed: number } | null;
}

export function weekSummary(f: Family, childId: string, today: DayKey, nowTs: number): WeekSummary {
  const days = lastDays(today, 7);
  const durations: number[] = [];
  const missed = new Map<string, number>();
  let completed = 0;
  let planned = 0;
  const out: WeekSummary['days'] = [];
  for (const day of days) {
    const list = routinesFor(f, childId, day);
    let done = 0;
    for (const r of list) {
      const log = logOf(f, day, childId, r.id);
      if (log?.completedAt) {
        done += 1;
        const first = Math.min(...Object.values(log.done));
        if (Number.isFinite(first)) durations.push((log.completedAt - first) / 60_000);
      } else if (day !== today) {
        for (const t of r.tasks) if (!log || log.done[t.id] === undefined) missed.set(t.label, (missed.get(t.label) ?? 0) + 1);
      }
    }
    completed += done;
    planned += list.length;
    out.push({ day, status: dayStatus(f, childId, day), done, planned: list.length });
  }
  const weekStart = nowTs - 7 * 86_400_000;
  const starsEarned = f.history
    .filter((h) => h.childId === childId && h.at >= weekStart && (h.reason === 'tache' || h.reason === 'bonus' || h.reason === 'annulation'))
    .reduce((s, h) => s + h.delta, 0);
  durations.sort((a, b) => a - b);
  const median = durations.length ? durations[Math.floor(durations.length / 2)]! : null;
  let hardest: WeekSummary['hardestTask'] = null;
  for (const [label, n] of missed) if (!hardest || n > hardest.missed) hardest = { label, missed: n };
  return {
    days: out,
    completed,
    planned,
    rate: planned ? completed / planned : 0,
    starsEarned: Math.max(0, starsEarned),
    streak: streakOf(f, childId, today),
    medianMinutes: median === null ? null : Math.round(median),
    hardestTask: hardest && hardest.missed >= 2 ? hardest : null,
  };
}
