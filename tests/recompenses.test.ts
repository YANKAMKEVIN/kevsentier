import { describe, expect, it } from 'vitest';
import { STICKER_IDS } from '../src/core/catalog';
import { addDefaultRewards } from '../src/core/family';
import { albumCount, drawSticker } from '../src/core/stickers';
import { DAY0, T0, famille, finir, run } from './helpers';
import { addDays } from '../src/core/dates';

function avecEtoiles(n: number) {
  const { f, childId } = famille();
  addDefaultRewards(f);
  const g = run(f, { type: 'etoiles/ajuster', childId, delta: n, note: 'test', now: T0 }).f;
  return { f: g, childId };
}

describe('récompenses', () => {
  it('refuse une demande sans assez d’étoiles', () => {
    const { f, childId } = avecEtoiles(5);
    const reward = f.rewards[0]!;
    const res = run(f, { type: 'recompense/demander', childId, rewardId: reward.id, now: T0 });
    expect(res.events[0]).toMatchObject({ type: 'refus' });
    expect(res.f.requests).toHaveLength(0);
    expect(res.f.stars[childId]).toBe(5);
  });

  it('débite à la demande, rembourse au refus', () => {
    const { f, childId } = avecEtoiles(30);
    const reward = f.rewards[0]!;
    let res = run(f, { type: 'recompense/demander', childId, rewardId: reward.id, now: T0 });
    expect(res.f.stars[childId]).toBe(30 - reward.cost);
    const req = res.f.requests[0]!;
    expect(req.status).toBe('en_attente');
    res = run(res.f, { type: 'demande/decider', requestId: req.id, accept: false, now: T0 + 1 });
    expect(res.f.stars[childId]).toBe(30);
    expect(res.f.requests[0]!.status).toBe('refusee');
    // Décider deux fois ne rembourse pas deux fois.
    res = run(res.f, { type: 'demande/decider', requestId: req.id, accept: false, now: T0 + 2 });
    expect(res.f.stars[childId]).toBe(30);
  });

  it('accepte définitivement et garde le titre au moment de la demande', () => {
    const { f, childId } = avecEtoiles(100);
    const reward = f.rewards[1]!;
    let res = run(f, { type: 'recompense/demander', childId, rewardId: reward.id, now: T0 });
    res = run(res.f, { type: 'recompense/enregistrer', reward: { ...reward, title: 'Autre chose', cost: 1 } });
    res = run(res.f, { type: 'demande/decider', requestId: res.f.requests[0]!.id, accept: true, now: T0 });
    expect(res.f.requests[0]).toMatchObject({ status: 'acceptee', title: reward.title, cost: reward.cost });
    expect(res.f.stars[childId]).toBe(100 - reward.cost);
  });

  it('les étoiles ne deviennent jamais négatives', () => {
    const { f, childId } = avecEtoiles(3);
    const g = run(f, { type: 'etoiles/ajuster', childId, delta: -50, note: 'oups', now: T0 }).f;
    expect(g.stars[childId]).toBe(0);
  });

  it('borne l’historique', () => {
    const init = avecEtoiles(0);
    const childId = init.childId;
    let f = init.f;
    for (let i = 0; i < 450; i++) f = run(f, { type: 'etoiles/ajuster', childId, delta: 1, note: '', now: T0 + i }).f;
    expect(f.history.length).toBe(400);
    expect(f.stars[childId]).toBe(450);
  });
});

describe('autocollants', () => {
  it('tirage déterministe', () => {
    expect(drawSticker({}, 'a')).toBe(drawSticker({}, 'a'));
  });
  it('favorise les manquants et respecte la rareté', () => {
    const counts: Record<string, number> = {};
    for (let i = 0; i < 6000; i++) {
      const s = drawSticker({}, `s${i}`);
      counts[s] = (counts[s] ?? 0) + 1;
    }
    expect(Object.keys(counts).length).toBe(STICKER_IDS.length);
    expect(counts.soleil!).toBeGreaterThan(counts.couronne! * 3);
  });
  it('un album se complète en un nombre raisonnable de routines', () => {
    const owned: Record<string, number> = {};
    let n = 0;
    while (Object.keys(owned).length < STICKER_IDS.length && n < 1000) {
      const s = drawSticker(owned, `x${n++}`);
      owned[s] = (owned[s] ?? 0) + 1;
    }
    expect(n).toBeGreaterThan(30);
    expect(n).toBeLessThan(400);
  });
  it('compte l’album d’un enfant après des routines', () => {
    const { f, childId } = famille();
    let g = f;
    for (let i = 0; i < 5; i++) g = finir(g, childId, f.routines[1]!.id, addDays(DAY0, i), T0).f;
    const { owned, total } = albumCount(g, childId);
    expect(owned).toBeGreaterThanOrEqual(1);
    expect(total).toBe(30);
  });
});
