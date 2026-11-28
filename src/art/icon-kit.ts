/**
 * Helpers du style « autocollant plat » des icônes (grille 64 × 64) :
 * formes pleines arrondies, contour prune de 3, ombrage interne léger
 * et reflet blanc. Aucune icône ne contient de texte.
 */
import { P } from './kit';

export const INK = P.encre;
export const ST = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

/** Forme pleine contourée. */
export const f = (d: string, fill: string): string => `<path d="${d}" fill="${fill}" ${ST}/>`;
/** Forme pleine non contourée. */
export const n = (d: string, fill: string, op = 1): string =>
  `<path d="${d}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
export const c = (cx: number, cy: number, r: number, fill: string): string =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${ST}/>`;
export const dot = (cx: number, cy: number, r: number, fill: string, op = 1): string =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
export const e = (cx: number, cy: number, rx: number, ry: number, fill: string): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${ST}/>`;
export const r = (x: number, y: number, w: number, h: number, rr: number, fill: string): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rr}" fill="${fill}" ${ST}/>`;
/** Trait. */
export const l = (d: string, w = 3, color: string = INK): string =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Ombrage interne (encre translucide). */
export const sh = (d: string, op = 0.14): string => `<path d="${d}" fill="${INK}" opacity="${op}"/>`;
/** Reflet blanc. */
export const hl = (d: string, w = 2.5): string =>
  `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity=".75"/>`;
/** Membre en gélule contourée (bras, poignée…). */
export const cap = (d: string, w: number, color: string): string =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Goutte d'eau pointe en haut. */
export const drop = (x: number, y: number, s: number, fill: string = P.ciel): string =>
  f(
    `M${x} ${y - 7 * s}Q${x + 5 * s} ${y - 1 * s} ${x + 5 * s} ${y + 2 * s}A${5 * s} ${5 * s} 0 0 1 ${x - 5 * s} ${y + 2 * s}Q${x - 5 * s} ${y - 1 * s} ${x} ${y - 7 * s}Z`,
    fill,
  );

/** Cœur centré, demi-largeur ≈ 1,2 s. */
export const heartD = (x: number, y: number, s: number): string => {
  const q = (v: number): string => v.toFixed(1);
  return `M${q(x)} ${q(y + 0.95 * s)}C${q(x - 1.25 * s)} ${q(y + 0.1 * s)} ${q(x - 1.1 * s)} ${q(y - 0.85 * s)} ${q(x - 0.55 * s)} ${q(y - 0.85 * s)}C${q(x - 0.2 * s)} ${q(y - 0.85 * s)} ${q(x)} ${q(y - 0.6 * s)} ${q(x)} ${q(y - 0.4 * s)}C${q(x)} ${q(y - 0.6 * s)} ${q(x + 0.2 * s)} ${q(y - 0.85 * s)} ${q(x + 0.55 * s)} ${q(y - 0.85 * s)}C${q(x + 1.1 * s)} ${q(y - 0.85 * s)} ${q(x + 1.25 * s)} ${q(y + 0.1 * s)} ${q(x)} ${q(y + 0.95 * s)}Z`;
};

export const HAIR = '#6b4636';

/** Tête d'enfant (rayon rr) : cheveux, yeux, joues, sourire. */
export function kidHead(x: number, y: number, rr: number, eyes: 'ouverts' | 'fermes' = 'ouverts'): string {
  const k = rr / 10;
  const ey = y + 1 * k;
  const ex = 3.6 * k;
  const eyesM =
    eyes === 'ouverts'
      ? dot(x - ex, ey, 1.5 * k, INK) + dot(x + ex, ey, 1.5 * k, INK)
      : l(`M${x - ex - 1.8 * k} ${ey}q${1.8 * k} ${-2 * k} ${3.6 * k} 0M${x + ex - 1.8 * k} ${ey}q${1.8 * k} ${-2 * k} ${3.6 * k} 0`, 2);
  return (
    c(x, y, rr, P.peau) +
    f(
      `M${x - rr} ${y - 0.5 * k}Q${x - rr} ${y - rr - 1 * k} ${x} ${y - rr}Q${x + rr} ${y - rr - 1 * k} ${x + rr} ${y - 0.5 * k}Q${x + 5 * k} ${y - 5 * k} ${x - 1 * k} ${y - 6 * k}Q${x - 6 * k} ${y - 3 * k} ${x - rr} ${y - 0.5 * k}Z`,
      HAIR,
    ) +
    eyesM +
    dot(x - 6 * k, y + 4 * k, 1.8 * k, P.rose, 0.8) +
    dot(x + 6 * k, y + 4 * k, 1.8 * k, P.rose, 0.8) +
    l(`M${x - 2.2 * k} ${y + 4.5 * k}q${2.2 * k} ${2.2 * k} ${4.4 * k} 0`, 2)
  );
}
