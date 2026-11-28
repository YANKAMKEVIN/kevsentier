import { afterEach, describe, expect, it, vi } from 'vitest';
import { BACKUP_KEY, KEY, MemoryKV, exportFileName, load, save } from '../src/app/storage';
import { Store } from '../src/app/store';
import { emptyFamily } from '../src/core/family';
import { T0, famille } from './helpers';

describe('stockage local robuste', () => {
  it('premier lancement', () => {
    expect(load(new MemoryKV())).toEqual({ kind: 'neuf' });
  });

  it('sauvegarde puis recharge', () => {
    const kv = new MemoryKV();
    const { f } = famille();
    expect(save(kv, f, T0)).toEqual({ ok: true });
    const r = load(kv);
    expect(r.kind).toBe('ok');
    if (r.kind === 'ok') expect(r.family).toEqual(f);
  });

  it('se rabat sur la copie précédente si la principale est abîmée', () => {
    const kv = new MemoryKV();
    const { f } = famille();
    save(kv, emptyFamily(), T0);
    save(kv, f, T0 + 1);
    expect(kv.getItem(BACKUP_KEY)).not.toBeNull();
    kv.setItem(KEY, kv.getItem(KEY)!.slice(0, 50));
    const r = load(kv);
    expect(r.kind).toBe('secours');
  });

  it('ne remplace pas une bonne copie de secours par une principale abîmée', () => {
    const kv = new MemoryKV();
    const { f } = famille();
    save(kv, f, T0);
    save(kv, emptyFamily(), T0 + 1); // secours = f
    kv.setItem(KEY, 'abîmé');
    save(kv, emptyFamily(), T0 + 2);
    const backup = load(new (class extends MemoryKV {})());
    expect(backup.kind).toBe('neuf');
    kv.setItem(KEY, 'abîmé');
    const r = load(kv);
    expect(r.kind).toBe('secours');
    if (r.kind === 'secours') expect(r.family.children).toHaveLength(1);
  });

  it('tout perdu : le dit clairement', () => {
    const kv = new MemoryKV();
    kv.setItem(KEY, 'x');
    expect(load(kv).kind).toBe('perdu');
  });

  it('signale un stockage plein sans planter', () => {
    const kv = new MemoryKV();
    kv.failNext = true;
    expect(save(kv, emptyFamily())).toEqual({ ok: false, error: 'Stockage plein' });
  });

  it('nomme le fichier d’export', () => {
    expect(exportFileName(new Date(2026, 0, 5))).toBe('kevsentier-2026-01-05.json');
  });
});

describe('store', () => {
  afterEach(() => vi.useRealTimers());

  it('regroupe les écritures et notifie', () => {
    vi.useFakeTimers();
    const kv = new MemoryKV();
    const store = new Store(emptyFamily(), kv, () => T0, 100);
    const seen: number[] = [];
    store.subscribe((f) => seen.push(f.children.length));
    store.dispatch({ type: 'enfant/ajouter', name: 'Léa', companion: 'lapin', color: 'rose', now: T0 });
    store.dispatch({ type: 'enfant/ajouter', name: 'Noé', companion: 'tortue', color: 'menthe', now: T0 });
    expect(seen).toEqual([1, 2]);
    expect(kv.getItem(KEY)).toBeNull();
    vi.advanceTimersByTime(150);
    const r = load(kv);
    expect(r.kind === 'ok' && r.family.children.length).toBe(2);
  });

  it('calcule le jour avec l’heure de bascule', () => {
    const store = new Store(emptyFamily(), new MemoryKV(), () => new Date(2026, 10, 3, 1, 0).getTime());
    expect(store.today()).toBe('2026-11-02');
  });
});
