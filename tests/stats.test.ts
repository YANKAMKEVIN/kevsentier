import { describe, expect, it } from 'vitest';
import { addDays } from '../src/core/dates';
import { routinesFor } from '../src/core/progress';
import { weekSummary } from '../src/core/stats';
import { apply } from '../src/core/actions';
import { DAY0, T0, famille, finir } from './helpers';

describe('bilan de la semaine', () => {
  it('résume réussites, étoiles, durée et tâche difficile', () => {
    const init = famille();
    const childId = init.childId;
    let f = init.f;
    for (let i = 0; i < 6; i++) {
      const day = addDays(DAY0, i);
      for (const r of routinesFor(f, childId, day)) {
        if (r.title === 'Le soir' && i % 2 === 1) {
          // Soir à moitié fait : la première tâche reste non faite.
          for (const t of r.tasks.slice(1)) f = apply(f, { type: 'tache/basculer', day, childId, routineId: r.id, taskId: t.id, now: T0 + i * 864e5 }).family;
          continue;
        }
        f = finir(f, childId, r.id, day, T0 + i * 864e5).f;
      }
    }
    const s = weekSummary(f, childId, addDays(DAY0, 6), T0 + 6 * 864e5);
    expect(s.days).toHaveLength(7);
    expect(s.planned).toBe(5 + 7);
    expect(s.completed).toBe(5 + 3);
    expect(s.medianMinutes).toBeGreaterThan(0);
    expect(s.hardestTask?.label).toBe('Je range mes jouets');
    expect(s.starsEarned).toBeGreaterThan(40);
    expect(s.days[0]!.status).toBe('reussi');
    expect(s.days[1]!.status).toBe('partiel');
  });
});
