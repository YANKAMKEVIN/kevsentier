import { STICKERS, STICKER_IDS, type StickerId } from './catalog';
import { hashString, rng } from './rng';
import type { Family } from './types';

const WEIGHT = { commun: 10, rare: 4, brillant: 1.5 } as const;

/**
 * Tire l'autocollant gagné en fin de routine. Déterministe pour une graine
 * donnée ; favorise fortement les autocollants manquants pour que l'album
 * se remplisse à un rythme motivant (≈ 45-60 routines pour le compléter).
 */
export function drawSticker(owned: Partial<Record<StickerId, number>>, seed: string): StickerId {
  const r = rng(hashString(seed));
  let total = 0;
  const weights = STICKERS.map((s) => {
    const have = owned[s.id] ?? 0;
    const w = WEIGHT[s.rarity] * (have > 0 ? 0.25 : 1);
    total += w;
    return w;
  });
  let pick = r() * total;
  for (let i = 0; i < STICKERS.length; i++) {
    pick -= weights[i] ?? 0;
    if (pick <= 0) return STICKERS[i]!.id;
  }
  return STICKERS[STICKERS.length - 1]!.id;
}

export function albumCount(f: Family, childId: string): { owned: number; total: number } {
  const mine = f.stickers[childId] ?? {};
  const owned = STICKER_IDS.filter((id) => (mine[id] ?? 0) > 0).length;
  return { owned, total: STICKER_IDS.length };
}
