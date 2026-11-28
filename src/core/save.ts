import { hashString } from './rng';
import { sanitizeFamily } from './validate';
import type { Family } from './types';

export const SAVE_VERSION = 2;
export const APP_ID = 'kevsentier';

export class SaveError extends Error {}

interface Envelope {
  app: typeof APP_ID;
  v: number;
  sum: string;
  savedAt: number;
  data: unknown;
}

export function checksum(text: string): string {
  return hashString(text).toString(16).padStart(8, '0');
}

export function serialize(f: Family, now = Date.now()): string {
  const json = JSON.stringify(f);
  const env: Envelope = { app: APP_ID, v: SAVE_VERSION, sum: checksum(json), savedAt: now, data: JSON.parse(json) };
  return JSON.stringify(env);
}

type Migration = (data: Record<string, unknown>) => Record<string, unknown>;

/**
 * Migrations successives : MIGRATIONS[n] transforme la version n en n+1.
 * v1 : les étoiles étaient stockées dans chaque enfant (`child.stars`).
 */
export const MIGRATIONS: Record<number, Migration> = {
  1: (d) => {
    const children = Array.isArray(d.children) ? (d.children as Record<string, unknown>[]) : [];
    const stars: Record<string, unknown> = {};
    for (const c of children) {
      if (typeof c.id === 'string') stars[c.id] = c.stars;
      delete c.stars;
    }
    return { ...d, children, stars, history: [], requests: d.requests ?? [] };
  },
};

export function deserialize(raw: string): { family: Family; savedAt: number; migratedFrom: number | null } {
  let env: Envelope;
  try {
    env = JSON.parse(raw) as Envelope;
  } catch {
    throw new SaveError('Sauvegarde illisible');
  }
  if (!env || typeof env !== 'object' || env.app !== APP_ID || typeof env.data !== 'object' || env.data === null) {
    throw new SaveError('Ce fichier n’est pas une sauvegarde Kevsentier');
  }
  if (typeof env.v !== 'number' || env.v < 1) throw new SaveError('Version de sauvegarde inconnue');
  if (env.v > SAVE_VERSION) throw new SaveError('Sauvegarde créée par une version plus récente de l’appli');
  if (checksum(JSON.stringify(env.data)) !== env.sum) throw new SaveError('Sauvegarde corrompue (somme de contrôle)');
  let data = env.data as Record<string, unknown>;
  for (let v = env.v; v < SAVE_VERSION; v++) {
    const m = MIGRATIONS[v];
    if (!m) throw new SaveError(`Migration manquante depuis la version ${v}`);
    data = m(data);
  }
  return { family: sanitizeFamily(data), savedAt: typeof env.savedAt === 'number' ? env.savedAt : 0, migratedFrom: env.v < SAVE_VERSION ? env.v : null };
}
