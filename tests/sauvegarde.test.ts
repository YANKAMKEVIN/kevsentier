import { describe, expect, it } from 'vitest';
import { SAVE_VERSION, SaveError, checksum, deserialize, serialize } from '../src/core/save';
import { sanitizeFamily } from '../src/core/validate';
import { emptyFamily } from '../src/core/family';
import { DAY0, T0, famille, finir, run } from './helpers';

describe('sauvegarde versionnée', () => {
  it('aller-retour sans perte', () => {
    const { f, childId } = famille();
    const g = finir(f, childId, f.routines[0]!.id, DAY0, T0).f;
    const { family, migratedFrom } = deserialize(serialize(g, T0));
    expect(family).toEqual(g);
    expect(migratedFrom).toBeNull();
  });

  it('détecte la corruption', () => {
    const raw = serialize(famille().f);
    const broken = raw.replace('"Léa"', '"Lea"');
    expect(() => deserialize(broken)).toThrow(SaveError);
    expect(() => deserialize('{pas du json')).toThrow(/illisible/);
    expect(() => deserialize(JSON.stringify({ app: 'autre', v: 1, data: {} }))).toThrow(/pas une sauvegarde/);
  });

  it('refuse une version future', () => {
    const data = {};
    const raw = JSON.stringify({ app: 'kevsentier', v: SAVE_VERSION + 1, sum: checksum(JSON.stringify(data)), savedAt: 0, data });
    expect(() => deserialize(raw)).toThrow(/plus récente/);
  });

  it('migre une sauvegarde v1 (étoiles dans chaque enfant)', () => {
    const data = {
      children: [{ id: 'e1', name: 'Léa', companion: 'lapin', color: 'rose', createdAt: T0, stars: 42 }],
      routines: [], rewards: [], logs: {}, stickers: { e1: { soleil: 2 } }, lock: null,
      settings: { sound: false, reduceMotion: false, dayStartHour: 3 }, seq: 1,
    };
    const raw = JSON.stringify({ app: 'kevsentier', v: 1, sum: checksum(JSON.stringify(data)), savedAt: T0, data });
    const { family, migratedFrom } = deserialize(raw);
    expect(migratedFrom).toBe(1);
    expect(family.stars.e1).toBe(42);
    expect(family.stickers.e1).toEqual({ soleil: 2 });
    expect(family.settings.sound).toBe(false);
    expect('stars' in family.children[0]!).toBe(false);
  });
});

describe('validation défensive', () => {
  it('accepte n’importe quoi sans planter', () => {
    for (const v of [null, 3, 'x', [], { children: 'non' }, { routines: [null, 1, { tasks: 'x' }] }]) {
      expect(sanitizeFamily(v)).toEqual(emptyFamily());
    }
  });

  it('écarte les références orphelines et valeurs aberrantes', () => {
    const { f, childId } = famille();
    const dirty = structuredClone(f) as unknown as Record<string, unknown>;
    (dirty.logs as Record<string, unknown>)['2026-02-31'] = { [childId]: {} };
    (dirty.logs as Record<string, unknown>)[DAY0] = { inconnu: { r1: { done: {} } }, [childId]: { r1: { done: { t1: -5, t2: T0 } } } };
    (dirty.stars as Record<string, unknown>)[childId] = 1e12;
    (dirty.routines as Record<string, unknown>[])[0]!.tasks = [{ id: 't1', label: 'ok', icon: 'inconnu', minutes: 3 }, { id: 't9', label: 'x', icon: 'dents', minutes: -4 }];
    dirty.lock = { salt: 'x', hash: 'pas-un-hash' };
    const clean = sanitizeFamily(dirty);
    expect(clean.logs['2026-02-31']).toBeUndefined();
    expect(clean.logs[DAY0]!.inconnu).toBeUndefined();
    expect(clean.logs[DAY0]![childId]!.r1!.done).toEqual({ t2: T0 });
    expect(clean.stars[childId]).toBe(99_999);
    expect(clean.routines[0]!.tasks).toEqual([{ id: 't9', label: 'x', icon: 'dents', minutes: 0 }]);
    expect(clean.lock).toBeNull();
  });

  it('remonte le compteur d’identifiants au-dessus des ids existants', () => {
    const { f } = famille();
    const dirty = { ...structuredClone(f), seq: 0 };
    const clean = sanitizeFamily(dirty);
    const g = run(clean, { type: 'routine/modele', key: 'devoirs', childIds: [] }).f;
    const ids = [...g.routines.map((r) => r.id), ...g.routines.flatMap((r) => r.tasks.map((t) => t.id))];
    expect(new Set(ids).size).toBe(ids.length);
  });
});
