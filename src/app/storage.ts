import { deserialize, serialize, SaveError } from '../core/save';
import type { Family } from '../core/types';

/** Interface minimale (localStorage en vrai, mémoire dans les tests). */
export interface KV {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export const KEY = 'kevsentier.famille';
export const BACKUP_KEY = 'kevsentier.famille.precedente';

export type LoadOutcome =
  | { kind: 'neuf' }
  | { kind: 'ok'; family: Family; migratedFrom: number | null }
  | { kind: 'secours'; family: Family; error: string }
  | { kind: 'perdu'; error: string };

/**
 * Charge la sauvegarde principale ; si elle est abîmée, se rabat sur la copie
 * précédente (écrite à chaque sauvegarde réussie) sans jamais l'écraser.
 */
export function load(kv: KV): LoadOutcome {
  const main = safeGet(kv, KEY);
  if (main === null) {
    const backup = safeGet(kv, BACKUP_KEY);
    if (backup === null) return { kind: 'neuf' };
    return fromBackup(backup, 'Sauvegarde principale absente');
  }
  try {
    const { family, migratedFrom } = deserialize(main);
    return { kind: 'ok', family, migratedFrom };
  } catch (e) {
    const msg = e instanceof SaveError ? e.message : 'Erreur inconnue';
    const backup = safeGet(kv, BACKUP_KEY);
    if (backup === null) return { kind: 'perdu', error: msg };
    return fromBackup(backup, msg);
  }
}

function fromBackup(raw: string, why: string): LoadOutcome {
  try {
    return { kind: 'secours', family: deserialize(raw).family, error: why };
  } catch {
    return { kind: 'perdu', error: why };
  }
}

function safeGet(kv: KV, k: string): string | null {
  try {
    return kv.getItem(k);
  } catch {
    return null;
  }
}

/** Écrit la sauvegarde ; l'ancienne version saine devient la copie de secours. */
export function save(kv: KV, f: Family, now = Date.now()): { ok: true } | { ok: false; error: string } {
  const raw = serialize(f, now);
  try {
    const prev = kv.getItem(KEY);
    if (prev !== null && prev !== raw) {
      try {
        deserialize(prev);
        kv.setItem(BACKUP_KEY, prev);
      } catch {
        /* l'ancienne est abîmée : on garde la copie de secours existante */
      }
    }
    kv.setItem(KEY, raw);
    return { ok: true };
  } catch (e) {
    const quota = e instanceof Error && /quota/i.test(e.name + e.message);
    return { ok: false, error: quota ? 'Stockage plein' : 'Écriture impossible' };
  }
}

export class MemoryKV implements KV {
  readonly data = new Map<string, string>();
  failNext = false;
  getItem(k: string): string | null {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string): void {
    if (this.failNext) {
      this.failNext = false;
      const err = new Error('QuotaExceededError');
      err.name = 'QuotaExceededError';
      throw err;
    }
    this.data.set(k, v);
  }
  removeItem(k: string): void {
    this.data.delete(k);
  }
}

export function exportFileName(now = new Date()): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `kevsentier-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}
