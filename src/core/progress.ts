import { dayKeyOf, minutesOfDay, weekdayOf } from './dates';
import type { DayKey, Family, Routine, RoutineLog } from './types';

/** Routines prévues pour cet enfant ce jour-là, triées par heure. */
export function routinesFor(f: Family, childId: string, day: DayKey): Routine[] {
  // Avant l'arrivée de l'enfant dans l'appli, rien n'était prévu (ni raté).
  const child = f.children.find((c) => c.id === childId);
  if (child && child.createdAt > 0 && day < dayKeyOf(child.createdAt, f.settings.dayStartHour)) return [];
  const wd = weekdayOf(day);
  return f.routines
    .filter((r) => r.childIds.includes(childId) && r.days[wd] === true && r.tasks.length > 0)
    .sort((a, b) => minutesOfDay(a.time) - minutesOfDay(b.time) || a.title.localeCompare(b.title));
}

export function logOf(f: Family, day: DayKey, childId: string, routineId: string): RoutineLog | undefined {
  return f.logs[day]?.[childId]?.[routineId];
}

export function ensureLog(f: Family, day: DayKey, childId: string, routineId: string): RoutineLog {
  const byChild = (f.logs[day] ??= {});
  const byRoutine = (byChild[childId] ??= {});
  return (byRoutine[routineId] ??= { done: {} });
}

export interface Progress {
  done: number;
  total: number;
  ratio: number;
  complete: boolean;
  nextTaskId: string | null;
}

export function progressOf(f: Family, day: DayKey, childId: string, routine: Routine): Progress {
  const log = logOf(f, day, childId, routine.id);
  const doneIds = log ? log.done : {};
  let done = 0;
  let nextTaskId: string | null = null;
  for (const t of routine.tasks) {
    if (doneIds[t.id] !== undefined) done += 1;
    else if (nextTaskId === null) nextTaskId = t.id;
  }
  const total = routine.tasks.length;
  return { done, total, ratio: total ? done / total : 0, complete: !!log?.completedAt, nextTaskId };
}

/** Une journée est « réussie » si toutes les routines prévues sont terminées. */
export function dayStatus(f: Family, childId: string, day: DayKey): 'libre' | 'reussi' | 'partiel' | 'rate' {
  const list = routinesFor(f, childId, day);
  if (list.length === 0) return 'libre';
  let complete = 0;
  let started = 0;
  for (const r of list) {
    const log = logOf(f, day, childId, r.id);
    if (log?.completedAt) complete += 1;
    else if (log && Object.keys(log.done).length > 0) started += 1;
  }
  if (complete === list.length) return 'reussi';
  return complete + started > 0 ? 'partiel' : 'rate';
}
