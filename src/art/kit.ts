/**
 * Boîte à outils commune de la direction artistique Kevsentier.
 * Palette maîtresse, enveloppe SVG, identifiants uniques et petits helpers
 * de dessin partagés par toutes les familles (compagnons, icônes, scènes…).
 */

/** Palette maîtresse et teintes intermédiaires. */
export const P = {
  creme: '#fff6e9',
  cremeOmbre: '#f3e2c9',
  blanc: '#ffffff',
  encre: '#3b2a4a',
  corail: '#ff7a6b',
  corailFonce: '#e85d55',
  corailClair: '#ffb2a6',
  soleil: '#ffc23d',
  soleilFonce: '#f0a020',
  soleilClair: '#ffe08a',
  menthe: '#3ec99a',
  mentheFonce: '#2aa67e',
  mentheClair: '#a6ead0',
  ciel: '#4aa8ff',
  cielFonce: '#2f86e0',
  cielClair: '#b4dcff',
  lilas: '#a78bfa',
  lilasFonce: '#8467e6',
  lilasClair: '#ddd1ff',
  rose: '#ff8fc4',
  roseClair: '#ffd0e6',
  nuit: '#2a2350',
  prairie: '#7cc46a',
  prairieFonce: '#5aa64c',
  prairieClair: '#bfe6a8',
  peau: '#ffd2ad',
  peauOmbre: '#f2b38a',
  bois: '#c98a5a',
  boisFonce: '#a86a3e',
} as const;

let compteur = 0;

/** Préfixe unique par appel : `ks12`. Tous les id internes en dérivent. */
export function uid(): string {
  compteur += 1;
  return `ks${compteur}`;
}

/** Enveloppe SVG complète, sans width/height fixes. */
export function svgDoc(viewBox: string, body: string, defs = ''): string {
  const d = defs ? `<defs>${defs}</defs>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img" aria-hidden="true">${d}${body}</svg>`;
}

function clamp(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function hex2(n: number): string {
  return clamp(n).toString(16).padStart(2, '0');
}

/** Mélange deux couleurs hexadécimales (t = 0 → a, t = 1 → b). */
export function mix(a: string, b: string, t: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => hex2(v + ((pb[i] ?? 0) - v) * t)).join('')}`;
}

/** Éclaircit (t > 0, vers le blanc) ou assombrit (t < 0, vers l'encre). */
export function tint(c: string, t: number): string {
  return t >= 0 ? mix(c, '#ffffff', t) : mix(c, P.encre, -t);
}

/** Étincelle à quatre branches arrondies. */
export function sparkle(x: number, y: number, r: number, fill: string, extra = ''): string {
  const k = r * 0.28;
  return `<path d="M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z" fill="${fill}"${extra}/>`;
}

/** Étoile à cinq branches (points), centre (cx, cy), rayons R et r. */
export function starPoints(cx: number, cy: number, R: number, r: number, rot = -90): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const rad = ((rot + i * 36) * Math.PI) / 180;
    const rr = i % 2 === 0 ? R : r;
    pts.push(`${(cx + rr * Math.cos(rad)).toFixed(1)} ${(cy + rr * Math.sin(rad)).toFixed(1)}`);
  }
  return pts.join(' ');
}

/** Étoile à cinq branches aux pointes arrondies (chemin). */
export function roundStarPath(cx: number, cy: number, R: number, r: number, rot = -90): string {
  const pt = (i: number): [number, number] => {
    const rad = ((rot + i * 36) * Math.PI) / 180;
    const rr = i % 2 === 0 ? R : r;
    return [cx + rr * Math.cos(rad), cy + rr * Math.sin(rad)];
  };
  const f = (n: number): string => n.toFixed(1);
  let d = '';
  for (let i = 0; i < 10; i += 1) {
    const [x, y] = pt(i);
    const [px, py] = pt((i + 9) % 10);
    const [nx, ny] = pt((i + 1) % 10);
    const a = 0.18;
    const sx = x + (px - x) * a;
    const sy = y + (py - y) * a;
    const ex = x + (nx - x) * a;
    const ey = y + (ny - y) * a;
    d += `${i === 0 ? 'M' : 'L'}${f(sx)} ${f(sy)}Q${f(x)} ${f(y)} ${f(ex)} ${f(ey)}`;
  }
  return `${d}Z`;
}
