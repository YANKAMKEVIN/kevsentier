import { describe, expect, it } from 'vitest';
import { swSource } from '../scripts/sw-plugin';
import { addDays } from '../src/core/dates';
import { DAY0, T0, famille, finir, run } from './helpers';

describe('entretien des données', () => {
  it('purge les journaux trop anciens et garde les récents', () => {
    const { f, childId } = famille();
    let g = finir(f, childId, f.routines[1]!.id, DAY0, T0).f;
    g = finir(g, childId, f.routines[1]!.id, addDays(DAY0, 100), T0).f;
    g = run(g, { type: 'entretien', today: addDays(DAY0, 130) }).f;
    expect(Object.keys(g.logs)).toEqual([addDays(DAY0, 100)]);
    expect(g.stars[childId]).toBeGreaterThan(0);
  });

  it('garde les demandes en attente même anciennes', () => {
    const { f, childId } = famille();
    let g = run(f, { type: 'recompense/defaut' }, { type: 'etoiles/ajuster', childId, delta: 500, note: '', now: T0 }).f;
    g = run(g, { type: 'recompense/demander', childId, rewardId: g.rewards[0]!.id, now: T0 }, { type: 'recompense/demander', childId, rewardId: g.rewards[1]!.id, now: T0 }).f;
    g = run(g, { type: 'demande/decider', requestId: g.requests[0]!.id, accept: true, now: T0 }).f;
    g = run(g, { type: 'entretien', today: addDays(DAY0, 90) }).f;
    expect(g.requests.map((r) => r.status)).toEqual(['en_attente']);
  });
});

describe('service worker', () => {
  it('met en cache la liste exacte des fichiers et nettoie les anciennes versions', () => {
    const src = swSource('abc', ['./', './assets/index-1.js']);
    expect(src).toContain("const CACHE = 'kevsentier-abc'");
    expect(src).toContain('"./assets/index-1.js"');
    expect(src).toContain('caches.delete');
    expect(() => new Function(src.replace(/self\./g, 'globalThis.'))).not.toThrow();
  });
});
