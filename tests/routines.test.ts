import { describe, expect, it } from 'vitest';
import { addDays } from '../src/core/dates';
import { MAX_TASKS } from '../src/core/family';
import { dayStatus, progressOf, routinesFor } from '../src/core/progress';
import { streakOf } from '../src/core/streak';
import { DAY0, T0, famille, finir, run } from './helpers';

describe('routines du jour', () => {
  it('crée les routines depuis les modèles et les trie par heure', () => {
    const { f, childId } = famille();
    const list = routinesFor(f, childId, DAY0);
    expect(list.map((r) => r.title)).toEqual(['Le matin', 'Le soir']);
    expect(routinesFor(f, childId, addDays(DAY0, 5)).map((r) => r.title)).toEqual(['Le soir']);
  });

  it('partage une routine modèle entre deux enfants', () => {
    const { f } = famille();
    const { f: g } = run(f, { type: 'enfant/ajouter', name: 'Noé', companion: 'dragon', color: 'ciel', now: T0, templates: ['matin'] });
    expect(g.routines.filter((r) => r.title === 'Le matin')).toHaveLength(1);
    expect(g.routines.find((r) => r.title === 'Le matin')!.childIds).toHaveLength(2);
  });

  it('coche, décoche et crédite les étoiles', () => {
    const { f, childId } = famille();
    const r = routinesFor(f, childId, DAY0)[0]!;
    const t = r.tasks[0]!;
    let res = run(f, { type: 'tache/basculer', day: DAY0, childId, routineId: r.id, taskId: t.id, now: T0 });
    expect(res.f.stars[childId]).toBe(1);
    expect(progressOf(res.f, DAY0, childId, r).done).toBe(1);
    expect(progressOf(res.f, DAY0, childId, r).nextTaskId).toBe(r.tasks[1]!.id);
    expect(res.events[0]!.type).toBe('tache_faite');
    res = run(res.f, { type: 'tache/basculer', day: DAY0, childId, routineId: r.id, taskId: t.id, now: T0 + 1 });
    expect(res.f.stars[childId]).toBe(0);
    expect(res.events[0]!.type).toBe('tache_annulee');
  });

  it('termine la routine : bonus, autocollant, routine figée', () => {
    const { f, childId } = famille();
    const r = routinesFor(f, childId, DAY0)[0]!;
    const res = finir(f, childId, r.id, DAY0, T0);
    const end = res.events.find((e) => e.type === 'routine_terminee');
    expect(end).toBeDefined();
    expect(res.f.stars[childId]).toBe(r.tasks.length + r.bonusStars);
    expect(progressOf(res.f, DAY0, childId, r).complete).toBe(true);
    const owned = Object.values(res.f.stickers[childId]!).reduce((a, b) => a + (b ?? 0), 0);
    expect(owned).toBe(1);
    const again = run(res.f, { type: 'tache/basculer', day: DAY0, childId, routineId: r.id, taskId: r.tasks[0]!.id, now: T0 + 9e6 });
    expect(again.f.stars[childId]).toBe(res.f.stars[childId]);
    expect(again.events).toHaveLength(0);
  });

  it('refuse les tâches d’une routine qui n’est pas à cet enfant', () => {
    const { f, childId } = famille();
    const { f: g } = run(f, { type: 'enfant/ajouter', name: 'Noé', companion: 'dragon', color: 'ciel', now: T0 });
    const other = g.children[1]!.id;
    const r = routinesFor(g, childId, DAY0)[0]!;
    const res = run(g, { type: 'tache/basculer', day: DAY0, childId: other, routineId: r.id, taskId: r.tasks[0]!.id, now: T0 });
    expect(res.f.stars[other]).toBe(0);
    expect(res.f.logs).toEqual({});
  });

  it('calcule le statut du jour et la série', () => {
    const { f, childId } = famille();
    let cur = f;
    expect(dayStatus(cur, childId, DAY0)).toBe('rate');
    for (let i = 0; i < 4; i++) {
      const day = addDays(DAY0, i);
      for (const r of routinesFor(cur, childId, day)) cur = finir(cur, childId, r.id, day, T0 + i * 86_400_000).f;
    }
    expect(dayStatus(cur, childId, addDays(DAY0, 3))).toBe('reussi');
    expect(streakOf(cur, childId, addDays(DAY0, 3))).toBe(4);
    // Aujourd'hui pas encore fini : la série tient.
    expect(streakOf(cur, childId, addDays(DAY0, 4))).toBe(4);
    // Un jour raté casse la série.
    expect(streakOf(cur, childId, addDays(DAY0, 5))).toBe(0);
  });

  it('les jours sans routine ne cassent pas la série', () => {
    const { f, childId } = famille();
    // Ne garder que la routine du matin (lundi-vendredi).
    let cur = run(f, { type: 'routine/supprimer', routineId: f.routines.find((r) => r.title === 'Le soir')!.id }).f;
    const matin = cur.routines[0]!;
    for (const i of [4, 7]) cur = finir(cur, childId, matin.id, addDays(DAY0, i), T0).f; // vendredi puis lundi
    expect(streakOf(cur, childId, addDays(DAY0, 7))).toBe(2);
  });

  it('enregistre une routine éditée en la nettoyant', () => {
    const { f, childId } = famille();
    const r = structuredClone(f.routines[0]!);
    r.title = '   Matin   magique   ';
    r.tasks = Array.from({ length: 20 }, (_, i) => ({ id: '', label: `T${i}`, icon: 'etoile' as const, minutes: 99 }));
    r.childIds.push('inconnu');
    const { f: g } = run(f, { type: 'routine/enregistrer', routine: r });
    const saved = g.routines.find((x) => x.id === r.id)!;
    expect(saved.title).toBe('Matin magique');
    expect(saved.tasks).toHaveLength(MAX_TASKS);
    expect(saved.tasks.every((t) => t.id && t.minutes === 60)).toBe(true);
    expect(new Set(saved.tasks.map((t) => t.id)).size).toBe(MAX_TASKS);
    expect(saved.childIds).toEqual([childId]);
  });

  it('duplique et recommence une routine', () => {
    const { f, childId } = famille();
    const r = f.routines[0]!;
    let g = run(f, { type: 'routine/dupliquer', routineId: r.id }).f;
    expect(g.routines).toHaveLength(3);
    const copy = g.routines[2]!;
    expect(copy.tasks.map((t) => t.id)).not.toEqual(r.tasks.map((t) => t.id));
    g = run(g, { type: 'tache/basculer', day: DAY0, childId, routineId: r.id, taskId: r.tasks[0]!.id, now: T0 }).f;
    g = run(g, { type: 'routine/recommencer', day: DAY0, childId, routineId: r.id }).f;
    expect(progressOf(g, DAY0, childId, r).done).toBe(0);
  });

  it('supprimer un enfant efface toutes ses traces', () => {
    const { f, childId } = famille();
    let g = finir(f, childId, f.routines[0]!.id, DAY0, T0).f;
    g = run(g, { type: 'enfant/supprimer', childId }).f;
    expect(g.children).toHaveLength(0);
    expect(g.stars[childId]).toBeUndefined();
    expect(g.logs[DAY0]![childId]).toBeUndefined();
    expect(g.history).toHaveLength(0);
    expect(g.routines.every((r) => r.childIds.length === 0)).toBe(true);
  });

  it('l’action est pure : l’état précédent n’est jamais modifié', () => {
    const { f, childId } = famille();
    const before = JSON.stringify(f);
    finir(f, childId, f.routines[0]!.id, DAY0, T0);
    expect(JSON.stringify(f)).toBe(before);
  });
});

describe('arrivée de l’enfant', () => {
  it('les jours avant sa création ne comptent ni comme prévus ni comme ratés', () => {
    const { f, childId } = famille();
    expect(routinesFor(f, childId, addDays(DAY0, -1))).toEqual([]);
    expect(dayStatus(f, childId, addDays(DAY0, -3))).toBe('libre');
  });
});
