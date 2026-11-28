/**
 * Éléments de décor partagés par les scènes (viewBox 0 0 800 420) :
 * ciel en dégradé, nuages, arbres, fleurs et sentier en ruban.
 * Style « fond » : sans contour, plans successifs plus foncés vers l'avant.
 */
import { P } from './kit';

export const W = 800;
export const H = 420;

/** Dégradé vertical pour le ciel. */
export function skyGrad(id: string, stops: readonly [number, string][]): string {
  const s = stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${s}</linearGradient>`;
}

/** Halo radial (soleil, lune, fenêtres). */
export function glowGrad(id: string, color: string, op = 0.55): string {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
}

export const rect = (fill: string): string => `<rect width="${W}" height="${H}" fill="${fill}"/>`;

export const shape = (d: string, fill: string, op = 1): string =>
  `<path d="${d}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`;

/** Nuage moelleux. */
export function cloud(x: number, y: number, s: number, fill = '#ffffff', op = 0.9): string {
  const q = (v: number): string => (Math.round(v * 10) / 10).toString();
  return (
    `<g opacity="${op}" fill="${fill}">` +
    `<path d="M${q(x - 40 * s)} ${q(y)}Q${q(x - 40 * s)} ${q(y - 16 * s)} ${q(x - 22 * s)} ${q(y - 16 * s)}Q${q(x - 16 * s)} ${q(y - 34 * s)} ${q(x + 2 * s)} ${q(y - 32 * s)}Q${q(x + 20 * s)} ${q(y - 32 * s)} ${q(x + 24 * s)} ${q(y - 16 * s)}Q${q(x + 42 * s)} ${q(y - 16 * s)} ${q(x + 42 * s)} ${q(y)}Z"/>` +
    `</g>`
  );
}

/** Arbre rond : tronc + houppier en trois bulles + reflet. */
export function tree(x: number, y: number, s: number, leaf: string, dark: string, trunk: string = P.boisFonce): string {
  const q = (v: number): string => (Math.round(v * 10) / 10).toString();
  return (
    `<path d="M${q(x - 5 * s)} ${q(y)}L${q(x - 3.5 * s)} ${q(y - 34 * s)}H${q(x + 3.5 * s)}L${q(x + 5 * s)} ${q(y)}Z" fill="${trunk}"/>` +
    `<circle cx="${q(x)}" cy="${q(y - 48 * s)}" r="${q(24 * s)}" fill="${dark}"/>` +
    `<circle cx="${q(x - 12 * s)}" cy="${q(y - 40 * s)}" r="${q(16 * s)}" fill="${dark}"/>` +
    `<circle cx="${q(x + 13 * s)}" cy="${q(y - 40 * s)}" r="${q(15 * s)}" fill="${dark}"/>` +
    `<circle cx="${q(x - 3 * s)}" cy="${q(y - 51 * s)}" r="${q(20 * s)}" fill="${leaf}"/>` +
    `<circle cx="${q(x - 9 * s)}" cy="${q(y - 58 * s)}" r="${q(7 * s)}" fill="#fff" opacity=".22"/>`
  );
}

/** Sapin doux (trois étages arrondis). */
export function pine(x: number, y: number, s: number, leaf: string, dark: string): string {
  const q = (v: number): string => (Math.round(v * 10) / 10).toString();
  const tier = (ty: number, w: number, h: number, c: string): string =>
    `<path d="M${q(x)} ${q(ty - h)}Q${q(x + 4 * s)} ${q(ty - h)} ${q(x + w)} ${q(ty - 4 * s)}Q${q(x + w + 2 * s)} ${q(ty)} ${q(x + w - 6 * s)} ${q(ty)}H${q(x - w + 6 * s)}Q${q(x - w - 2 * s)} ${q(ty)} ${q(x - w)} ${q(ty - 4 * s)}Q${q(x - 4 * s)} ${q(ty - h)} ${q(x)} ${q(ty - h)}Z" fill="${c}"/>`;
  return (
    `<rect x="${q(x - 3 * s)}" y="${q(y - 10 * s)}" width="${q(6 * s)}" height="${q(10 * s)}" fill="${P.boisFonce}"/>` +
    tier(y - 8 * s, 18 * s, 22 * s, dark) +
    tier(y - 22 * s, 14 * s, 20 * s, leaf) +
    tier(y - 35 * s, 10 * s, 18 * s, leaf)
  );
}

/** Fleur : cinq pétales + cœur. */
export function flower(x: number, y: number, s: number, petal: string, heart: string = P.soleil): string {
  const q = (v: number): string => (Math.round(v * 10) / 10).toString();
  let p = `<path d="M${q(x)} ${q(y)}V${q(y + 12 * s)}" stroke="${P.prairieFonce}" stroke-width="${q(2.5 * s)}" stroke-linecap="round"/>`;
  for (let i = 0; i < 5; i += 1) {
    const a = (i * 72 * Math.PI) / 180;
    p += `<circle cx="${q(x + Math.sin(a) * 4.5 * s)}" cy="${q(y - Math.cos(a) * 4.5 * s)}" r="${q(3.6 * s)}" fill="${petal}"/>`;
  }
  return `${p}<circle cx="${q(x)}" cy="${q(y)}" r="${q(2.6 * s)}" fill="${heart}"/>`;
}

/** Touffe d'herbe. */
export function grass(x: number, y: number, c: string): string {
  return `<path d="M${x - 8} ${y}Q${x - 6} ${y - 10} ${x - 2} ${y - 14}Q${x - 2} ${y - 6} ${x} ${y - 4}Q${x + 2} ${y - 12} ${x + 7} ${y - 13}Q${x + 5} ${y - 5} ${x + 8} ${y}Z" fill="${c}"/>`;
}

/**
 * Sentier en ruban le long de la ligne médiane `d` (prolongé hors cadre
 * à gauche et à droite) : bordure, chaussée, reflet et cailloux.
 */
export function trail(d: string, edge: string, fill: string, light: string, pebble: string): string {
  const m = /^M\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/.exec(d);
  const y0 = m ? m[2] : '330';
  const end = /(-?[\d.]+)[ ,]+(-?[\d.]+)\s*$/.exec(d);
  const y1 = end ? end[2] : '250';
  const full = `M-40 ${y0}L${d.slice(1)}L840 ${y1}`;
  const st = (c: string, w: number, extra = ''): string =>
    `<path d="${full}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
  return (
    st(edge, 54) +
    st(fill, 42) +
    st(light, 12, ' opacity=".55" stroke-dasharray="46 30"') +
    st(pebble, 6, ' stroke-dasharray="0.1 37" transform="translate(0 9)"') +
    st(pebble, 4, ' stroke-dasharray="0.1 53" transform="translate(9 -10)"')
  );
}

/** Croissant : disque (cx, cy, R) privé du disque décalé (dx, dy, r). */
export function crescentD(cx: number, cy: number, R: number, dx: number, dy: number, r: number): string {
  const d = Math.hypot(dx, dy);
  const a = (R * R - r * r + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, R * R - a * a));
  const mx = cx + (a * dx) / d;
  const my = cy + (a * dy) / d;
  const px = (-dy / d) * h;
  const py = (dx / d) * h;
  const q = (v: number): string => v.toFixed(1);
  const large = a > d ? 1 : 0;
  return `M${q(mx + px)} ${q(my + py)}A${R} ${R} 0 1 1 ${q(mx - px)} ${q(my - py)}A${r} ${r} 0 ${large} 0 ${q(mx + px)} ${q(my + py)}Z`;
}

/** Petite maison douce (x = centre, y = sol). */
export function cottage(x: number, y: number, s: number, wall: string, roof: string, win: string): string {
  const q = (v: number): string => (Math.round(v * 10) / 10).toString();
  const w = 26 * s;
  const h = 30 * s;
  return (
    `<rect x="${q(x - w)}" y="${q(y - h)}" width="${q(2 * w)}" height="${q(h)}" rx="${q(3 * s)}" fill="${wall}"/>` +
    `<path d="M${q(x - w - 7 * s)} ${q(y - h + 2 * s)}L${q(x - 4 * s)} ${q(y - h - 25 * s)}Q${q(x)} ${q(y - h - 28 * s)} ${q(x + 4 * s)} ${q(y - h - 25 * s)}L${q(x + w + 7 * s)} ${q(y - h + 2 * s)}Z" fill="${roof}"/>` +
    `<rect x="${q(x - 15 * s)}" y="${q(y - h + 8 * s)}" width="${q(10 * s)}" height="${q(10 * s)}" rx="${q(2 * s)}" fill="${win}"/>` +
    `<rect x="${q(x + 5 * s)}" y="${q(y - h + 8 * s)}" width="${q(10 * s)}" height="${q(10 * s)}" rx="${q(2 * s)}" fill="${win}"/>` +
    `<path d="M${q(x - 5 * s)} ${q(y)}V${q(y - 9 * s)}Q${q(x)} ${q(y - 14 * s)} ${q(x + 5 * s)} ${q(y - 9 * s)}V${q(y)}Z" fill="${roof}"/>`
  );
}
