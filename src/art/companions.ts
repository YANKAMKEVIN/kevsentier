/**
 * Les six compagnons de Kevsentier : une même famille « chibi »
 * (grosse tête, petit corps, grands yeux brillants, joues roses),
 * déclinée en trois humeurs. viewBox 0 0 200 200.
 */
import { COMPANIONS, type CompanionId, type Mood } from '../core/catalog';
import { P, sparkle, svgDoc, tint, uid, roundStarPath } from './kit';

const INK = P.encre;
const SW = 4.5;
const OL = `stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"`;
const MIRROR = 'matrix(-1 0 0 1 200 0)';

interface Ctx {
  c: string;
  mood: Mood;
}

interface Species {
  /** Derrière le corps (queue, ailes, carapace). */
  back?: (k: Ctx) => string;
  /** Derrière la tête (oreilles, cornes). */
  ears?: (k: Ctx) => string;
  /** Dans la tête, découpé à sa forme (masque, museau). */
  mask?: (k: Ctx) => string;
  /** Sur le ventre, découpé au corps. */
  belly?: (k: Ctx) => string;
  /** Après le visage (nez, bec). */
  front?: (k: Ctx) => string;
  /** Bouche spécifique (sinon bouche standard). */
  mouth?: (k: Ctx) => string | null;
  body?: (k: Ctx) => string;
  limb: (k: Ctx) => string;
  foot: (k: Ctx) => string;
  nose: boolean;
  /** Oreilles qui passent à travers le bonnet de nuit. */
  earsOverCap?: boolean;
}

const both = (m: string): string => `${m}<g transform="${MIRROR}">${m}</g>`;

const triNose = (fill: string, s = 1): string =>
  `<path d="M${100 - 8 * s} ${106}Q100 ${103} ${100 + 8 * s} 106Q${100 + 4 * s} ${106 + 7 * s} 100 ${106 + 7 * s}Q${100 - 4 * s} ${106 + 7 * s} ${100 - 8 * s} 106Z" fill="${fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="${100 - 2 * s}" cy="107.5" rx="${2.4 * s}" ry="1.4" fill="#fff" opacity=".8"/>`;

const SPECIES: Record<CompanionId, Species> = {
  renard: {
    nose: true,
    back: ({ c }) =>
      `<path d="M126 176Q166 182 176 146Q184 116 164 98Q156 130 128 150Z" fill="${c}" ${OL}/>` +
      `<path d="M164 98Q184 116 177 142Q166 132 154 128Q164 114 164 98Z" fill="${P.creme}" ${OL}/>`,
    ears: ({ c }) =>
      both(
        `<path d="M48 76Q36 34 50 16Q74 28 90 52Z" fill="${c}" ${OL}/><path d="M54 62Q48 38 55 28Q68 38 78 52Z" fill="${tint(c, -0.55)}"/>`,
      ),
    mask: () =>
      `<path d="M38 106Q64 98 84 114Q100 126 116 114Q136 98 162 106L162 150L38 150Z" fill="${P.creme}"/>` +
      `<path d="M92 44Q100 60 108 44" fill="none" stroke="${P.creme}" stroke-width="5" stroke-linecap="round" opacity=".55"/>`,
    belly: () => `<ellipse cx="100" cy="168" rx="20" ry="17" fill="${P.creme}"/>`,
    front: () => triNose(INK),
    limb: ({ c }) => tint(c, -0.08),
    foot: ({ c }) => tint(c, -0.5),
  },
  ourson: {
    nose: true,
    ears: ({ c }) =>
      both(`<circle cx="52" cy="52" r="19" fill="${c}" ${OL}/><circle cx="53" cy="53" r="10" fill="${tint(c, 0.45)}"/>`),
    mask: ({ c }) => `<ellipse cx="100" cy="116" rx="25" ry="18" fill="${tint(c, 0.55)}"/>`,
    belly: ({ c }) => `<ellipse cx="100" cy="168" rx="21" ry="17" fill="${tint(c, 0.5)}"/>`,
    front: () => triNose(INK, 1.2),
    limb: ({ c }) => tint(c, -0.08),
    foot: ({ c }) => tint(c, -0.2),
  },
  chouette: {
    nose: false,
    ears: ({ c }) =>
      both(`<path d="M50 62Q36 50 34 34Q52 38 70 50Z" fill="${tint(c, -0.12)}" ${OL}/><path d="M46 52Q40 46 40 40" fill="none" stroke="${tint(c, 0.25)}" stroke-width="2.5" stroke-linecap="round"/>`),
    mask: ({ c }) =>
      `<circle cx="77" cy="99" r="24" fill="${tint(c, 0.62)}"/><circle cx="123" cy="99" r="24" fill="${tint(c, 0.62)}"/>` +
      `<path d="M86 56L93 62L100 56L107 62L114 56" fill="none" stroke="${tint(c, -0.2)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
    belly: ({ c }) =>
      `<ellipse cx="100" cy="168" rx="22" ry="19" fill="${tint(c, 0.7)}"/>` +
      `<path d="M88 160q4 4 8 0q4 4 8 0q4 4 8 0M92 170q4 4 8 0q4 4 8 0" fill="none" stroke="${tint(c, 0.15)}" stroke-width="2.5" stroke-linecap="round"/>`,
    front: ({ mood }) =>
      mood === 'bravo'
        ? `<path d="M92 106L108 106L100 114Z" fill="${P.soleil}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M94 118L106 118L100 126Z" fill="${P.soleilFonce}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
        : `<path d="M92 106L108 106L100 119Z" fill="${P.soleil}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
    mouth: () => null,
    limb: ({ c }) => tint(c, -0.15),
    foot: () => P.soleilFonce,
  },
  lapin: {
    nose: true,
    earsOverCap: true,
    ears: ({ c, mood }) => {
      const ear =
        `<path d="M-13 4C-17 -26 -12 -48 0 -50C12 -48 17 -26 13 4Z" fill="${c}" ${OL}/>` +
        `<path d="M-6 -2C-8 -24 -6 -40 0 -42C6 -40 8 -24 6 -2Z" fill="${tint(P.rose, 0.25)}"/>`;
      const [a, b] = mood === 'dodo' ? [-14, 58] : [-9, 9];
      return `<g transform="translate(80 58) rotate(${a})">${ear}</g><g transform="translate(120 58) rotate(${b})">${ear}</g>`;
    },
    mask: () => '',
    back: () => `<circle cx="136" cy="174" r="11" fill="${P.creme}" ${OL}/>`,
    belly: () => `<ellipse cx="100" cy="168" rx="20" ry="17" fill="${P.creme}"/>`,
    front: () => triNose(P.rose, 0.85),
    limb: ({ c }) => tint(c, -0.06),
    foot: () => P.creme,
  },
  tortue: {
    nose: false,
    back: ({ c }) => {
      const sh = tint(c, -0.28);
      const pl = tint(c, 0.12);
      return (
        `<ellipse cx="100" cy="156" rx="57" ry="35" fill="${sh}" ${OL}/>` +
        `<ellipse cx="54" cy="150" rx="7" ry="12" fill="${pl}"/><ellipse cx="146" cy="150" rx="7" ry="12" fill="${pl}"/>` +
        `<ellipse cx="62" cy="176" rx="9" ry="6" fill="${pl}"/><ellipse cx="138" cy="176" rx="9" ry="6" fill="${pl}"/>`
      );
    },
    mask: ({ c }) =>
      `<circle cx="80" cy="58" r="7" fill="${tint(c, 0.3)}"/><circle cx="102" cy="50" r="9" fill="${tint(c, 0.3)}"/><circle cx="123" cy="59" r="6" fill="${tint(c, 0.3)}"/>`,
    body: () => '#fbe3a0',
    belly: () =>
      `<path d="M66 152H134M64 166H136M100 132V186" fill="none" stroke="#e6c06a" stroke-width="3" stroke-linecap="round"/>`,
    front: () => `<circle cx="95" cy="109" r="2" fill="${INK}"/><circle cx="105" cy="109" r="2" fill="${INK}"/>`,
    limb: ({ c }) => c,
    foot: ({ c }) => tint(c, -0.1),
  },
  dragon: {
    nose: false,
    back: ({ c }) =>
      `<path d="M126 174Q160 186 168 160Q170 150 162 146" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/>` +
      `<path d="M126 174Q160 186 168 160Q170 150 162 146" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>` +
      `<path d="M162 150Q150 136 162 126Q176 136 168 150Z" fill="${P.soleil}" ${OL}/>` +
      both(`<path d="M72 148Q38 116 24 128Q34 136 30 146Q42 146 44 156Q54 152 62 162Z" fill="${P.lilas}" ${OL}/>`),
    ears: ({ c }) =>
      both(
        `<path d="M64 52Q58 28 70 16Q78 32 84 46Z" fill="${P.soleilClair}" ${OL}/>` +
          `<path d="M46 90Q22 82 22 64Q38 66 50 80Z" fill="${tint(c, 0.35)}" ${OL}/>`,
      ) +
      `<path d="M88 46Q94 26 102 22Q106 34 108 44Z" fill="${P.soleil}" ${OL}/>`,
    mask: ({ c }) => `<ellipse cx="100" cy="117" rx="27" ry="17" fill="${tint(c, 0.45)}"/>`,
    body: ({ c }) => c,
    belly: () =>
      `<ellipse cx="100" cy="168" rx="20" ry="18" fill="${P.soleilClair}"/><path d="M86 162H114M84 172H116" stroke="#f2c766" stroke-width="2.5" stroke-linecap="round"/>`,
    front: () => `<circle cx="94" cy="110" r="2.2" fill="${INK}"/><circle cx="106" cy="110" r="2.2" fill="${INK}"/>`,
    limb: ({ c }) => c,
    foot: ({ c }) => tint(c, -0.15),
  },
};

const limbLine = (x1: number, y1: number, x2: number, y2: number, color: string): string => {
  const d = `M${x1} ${y1}L${x2} ${y2}`;
  return `<path d="${d}" stroke="${INK}" stroke-width="${16 + SW * 2}" stroke-linecap="round"/><path d="${d}" stroke="${color}" stroke-width="16" stroke-linecap="round"/>`;
};

const EX = [77, 123];
const EY = 100;

function eyes(mood: Mood): string {
  return EX.map((x) => {
    if (mood === 'bravo') {
      return `<path d="M${x - 10} ${EY + 3}Q${x} ${EY - 11} ${x + 10} ${EY + 3}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    }
    if (mood === 'dodo') {
      return `<path d="M${x - 10} ${EY}Q${x} ${EY + 9} ${x + 10} ${EY}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`;
    }
    return (
      `<ellipse cx="${x}" cy="${EY}" rx="9.5" ry="12" fill="${INK}"/>` +
      `<circle cx="${x + 3}" cy="${EY - 4.5}" r="3.8" fill="#fff"/><circle cx="${x - 3}" cy="${EY + 5}" r="1.7" fill="#fff"/>`
    );
  }).join('');
}

function mouth(mood: Mood, nose: boolean): string {
  if (mood === 'bravo') {
    return (
      `<path d="M88 116Q100 136 112 116Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M94 126Q100 121 106 126Q100 131 94 126Z" fill="${P.corail}"/>`
    );
  }
  if (mood === 'dodo') return `<path d="M95 120Q100 123 105 120" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
  return nose
    ? `<path d="M100 113V118M90 117Q95 123 100 118Q105 123 110 117" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M90 117Q100 127 110 117" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
}

function nightcap(): string {
  const cap = '#6f7df2';
  return (
    `<path d="M58 60C60 22 116 0 148 26C162 38 170 58 171 80C160 68 150 60 142 58Z" fill="${cap}" ${OL}/>` +
    `<path d="M96 22Q110 14 128 16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>` +
    sparkle(88, 40, 5.5, P.soleil) +
    sparkle(120, 32, 4.5, P.soleil) +
    sparkle(148, 50, 4, P.soleil) +
    `<path d="M46 64Q100 32 154 64Q158 70 154 76Q100 46 46 76Q42 70 46 64Z" fill="${P.creme}" ${OL}/>` +
    `<circle cx="171" cy="82" r="10" fill="${P.creme}" ${OL}/>`
  );
}

function zzz(): string {
  const z = (x: number, y: number, s: number, w: number): string =>
    `<path d="M${x} ${y}h${s}l${-s} ${s}h${s}" fill="none" stroke="${P.lilasFonce}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return z(12, 50, 15, 4.5) + z(28, 26, 11, 4) + z(42, 8, 8, 3.5);
}

function cheers(): string {
  return (
    sparkle(26, 74, 11, P.soleil) +
    sparkle(176, 70, 11, P.soleil) +
    sparkle(40, 30, 6.5, P.corail) +
    sparkle(164, 26, 7, P.menthe) +
    `<circle cx="18" cy="110" r="3.5" fill="${P.ciel}"/><circle cx="184" cy="108" r="3.5" fill="${P.rose}"/>`
  );
}

/** Corps et défs d'un compagnon, réutilisables (logo, scènes). */
export function companionParts(id: CompanionId, mood: Mood = 'content'): { defs: string; body: string } {
  const sp = SPECIES[id];
  const color = COMPANIONS.find((c) => c.id === id)?.color ?? P.corail;
  const k: Ctx = { c: color, mood };
  const u = uid();
  const bodyColor = sp.body ? sp.body(k) : color;
  const defs =
    `<radialGradient id="${u}-h" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${tint(color, 0.3)}"/><stop offset=".55" stop-color="${color}"/><stop offset="1" stop-color="${tint(color, -0.14)}"/></radialGradient>` +
    `<radialGradient id="${u}-b" cx=".4" cy=".25" r=".85"><stop offset="0" stop-color="${tint(bodyColor, 0.25)}"/><stop offset=".6" stop-color="${bodyColor}"/><stop offset="1" stop-color="${tint(bodyColor, -0.12)}"/></radialGradient>` +
    `<clipPath id="${u}-ch"><ellipse cx="100" cy="92" rx="58" ry="52"/></clipPath>` +
    `<clipPath id="${u}-cb"><ellipse cx="100" cy="158" rx="36" ry="27"/></clipPath>`;

  const limb = sp.limb(k);
  const foot = sp.foot(k);
  let arms: string;
  if (mood === 'bravo') arms = limbLine(76, 150, 44, 122, limb) + limbLine(124, 150, 156, 122, limb);
  else if (mood === 'dodo') arms = limbLine(76, 150, 86, 164, limb) + limbLine(124, 150, 114, 164, limb);
  else arms = limbLine(75, 152, 66, 168, limb) + limbLine(125, 152, 134, 168, limb);

  const plush =
    mood === 'dodo'
      ? `<path d="${roundStarPath(100, 162, 18, 9)}" fill="${P.soleil}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`
      : '';

  const figure =
    (sp.back ? sp.back(k) : '') +
    `<ellipse cx="83" cy="184" rx="13" ry="8" fill="${foot}" ${OL}/><ellipse cx="117" cy="184" rx="13" ry="8" fill="${foot}" ${OL}/>` +
    `<ellipse cx="100" cy="158" rx="36" ry="27" fill="url(#${u}-b)"/>` +
    (sp.belly ? `<g clip-path="url(#${u}-cb)">${sp.belly(k)}</g>` : '') +
    `<ellipse cx="100" cy="158" rx="36" ry="27" fill="none" ${OL}/>` +
    arms +
    plush +
    (sp.ears && !(mood === 'dodo' && sp.earsOverCap) ? sp.ears(k) : '') +
    `<ellipse cx="100" cy="92" rx="58" ry="52" fill="url(#${u}-h)"/>` +
    (sp.mask ? `<g clip-path="url(#${u}-ch)">${sp.mask(k)}</g>` : '') +
    `<ellipse cx="100" cy="92" rx="58" ry="52" fill="none" ${OL}/>` +
    `<path d="M62 62Q72 48 88 44" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>` +
    eyes(mood) +
    `<ellipse cx="58" cy="117" rx="10" ry="6.5" fill="${P.rose}" opacity=".7"/><ellipse cx="142" cy="117" rx="10" ry="6.5" fill="${P.rose}" opacity=".7"/>` +
    (sp.mouth ? (sp.mouth(k) ?? '') : mouth(mood, sp.nose)) +
    (sp.front ? sp.front(k) : '');

  const shadow = `<ellipse cx="100" cy="192" rx="${mood === 'bravo' ? 34 : 46}" ry="6" fill="${INK}" opacity=".13"/>`;
  let body = shadow;
  if (mood === 'bravo') body += `<g transform="translate(0 -5)">${figure}</g>` + cheers();
  else if (mood === 'dodo') body += figure + nightcap() + (sp.earsOverCap && sp.ears ? sp.ears(k) : '') + zzz();
  else body += figure;
  return { defs, body };
}

/** Compagnon complet, viewBox 0 0 200 200. */
export function companionSvg(id: CompanionId, mood: Mood = 'content'): string {
  const { defs, body } = companionParts(id, mood);
  return svgDoc('0 0 200 200', body, defs);
}
