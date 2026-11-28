import { apply, type Action } from '../src/core/actions';
import { emptyFamily } from '../src/core/family';
import type { AppEvent, Family } from '../src/core/types';

/** Lundi 2 novembre 2026, 8 h. */
export const T0 = new Date(2026, 10, 2, 8, 0, 0).getTime();
export const DAY0 = '2026-11-02';

export function run(f: Family, ...actions: Action[]): { f: Family; events: AppEvent[] } {
  let cur = f;
  const events: AppEvent[] = [];
  for (const a of actions) {
    const r = apply(cur, a);
    cur = r.family;
    events.push(...r.events);
  }
  return { f: cur, events };
}

/** Famille avec un enfant et ses routines matin + soir. */
export function famille(): { f: Family; childId: string } {
  const { f } = run(emptyFamily(), { type: 'enfant/ajouter', name: 'Léa', companion: 'renard', color: 'corail', now: T0, templates: ['matin', 'soir'] });
  return { f, childId: f.children[0]!.id };
}

/** Termine toutes les tâches d'une routine. */
export function finir(f: Family, childId: string, routineId: string, day: string, now: number): { f: Family; events: AppEvent[] } {
  const r = f.routines.find((x) => x.id === routineId)!;
  return run(f, ...r.tasks.map((t, i): Action => ({ type: 'tache/basculer', day, childId, routineId, taskId: t.id, now: now + i * 60_000 })));
}
