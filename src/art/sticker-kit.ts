/**
 * Helpers des autocollants (grille 120). Chaque forme est décrite une fois
 * (« nue », sans couleur) : elle sert à la fois au dessin et à la silhouette
 * de découpe (bordure blanche épaisse + ombre portée).
 */
import { P } from './kit';

export const INK = P.encre;
export const S4 = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

/** Formes nues. */
export const D = (d: string): string => `<path d="${d}"/>`;
export const C = (cx: number, cy: number, r: number): string => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
export const E = (cx: number, cy: number, rx: number, ry: number): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
export const R = (x: number, y: number, w: number, h: number, r: number): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;

/** Colore une forme nue avec contour. */
export const paint = (el: string, fill: string): string => el.replace('/>', ` fill="${fill}" ${S4}/>`);
/** Colore une forme nue sans contour. */
export const flat = (el: string, fill: string, op = 1): string =>
  el.replace('/>', ` fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`);
export const line = (d: string, w = 4, c: string = INK): string =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const gloss = (d: string, w = 4): string =>
  `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity=".7"/>`;
export const shade = (d: string, op = 0.13): string => `<path d="${d}" fill="${INK}" opacity="${op}"/>`;

/** Petit visage kawaii. */
export function face(x: number, y: number, s = 1, closed = false): string {
  const ex = 7 * s;
  const eyes = closed
    ? line(`M${x - ex - 3 * s} ${y}q${3 * s} ${-3.5 * s} ${6 * s} 0M${x + ex - 3 * s} ${y}q${3 * s} ${-3.5 * s} ${6 * s} 0`, 3 * s)
    : `<circle cx="${x - ex}" cy="${y}" r="${2.8 * s}" fill="${INK}"/><circle cx="${x + ex}" cy="${y}" r="${2.8 * s}" fill="${INK}"/>` +
      `<circle cx="${x - ex + 1 * s}" cy="${y - 1 * s}" r="${0.9 * s}" fill="#fff"/><circle cx="${x + ex + 1 * s}" cy="${y - 1 * s}" r="${0.9 * s}" fill="#fff"/>`;
  return (
    eyes +
    `<ellipse cx="${x - ex - 4 * s}" cy="${y + 6 * s}" rx="${3.4 * s}" ry="${2.2 * s}" fill="${P.rose}" opacity=".75"/>` +
    `<ellipse cx="${x + ex + 4 * s}" cy="${y + 6 * s}" rx="${3.4 * s}" ry="${2.2 * s}" fill="${P.rose}" opacity=".75"/>` +
    line(`M${x - 3.5 * s} ${y + 5 * s}q${3.5 * s} ${3.5 * s} ${7 * s} 0`, 2.8 * s)
  );
}

export interface Motif {
  /** Formes nues dont l'union donne le contour de découpe. */
  sil: string[];
  art: string;
}
