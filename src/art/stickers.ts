/**
 * Autocollants « découpés » (viewBox 0 0 120 120) : bordure blanche épaisse
 * suivant la silhouette du motif + petite ombre portée.
 * Rareté : commun = motif seul, rare = pastille pastel, brillant = pastille
 * irisée cerclée d'or avec éclats.
 */
import { STICKERS, type StickerId } from '../core/catalog';
import { P, sparkle, svgDoc, uid } from './kit';
import { C, type Motif } from './sticker-kit';
import { STICKERS_COMMUNS } from './stickers-communs';
import { STICKERS_PRECIEUX } from './stickers-precieux';

/** Motifs disponibles, par identifiant (exposé pour les tests de couverture). */
export const STICKER_ART: Partial<Record<StickerId, () => Motif>> = { ...STICKERS_COMMUNS, ...STICKERS_PRECIEUX };

const PASTEL: Partial<Record<StickerId, string>> = {
  baleine: '#d3ebff',
  fusee: '#e4dcff',
  montgolfiere: '#ffe2d4',
  chateau: '#d2f3ff',
  licorne: '#ffdff0',
  phare: '#d8eeff',
  planete: '#e9e0ff',
  cactus: '#fff0c2',
};

const FRAME = 'transform="translate(6 5) scale(.9)"';

export function stickerSvg(id: StickerId): string {
  const rarity = STICKERS.find((s) => s.id === id)?.rarity ?? 'commun';
  const draw = STICKER_ART[id] ?? STICKER_ART.soleil;
  const m: Motif = draw ? draw() : { sil: [], art: '' };
  const u = uid();
  const badge = C(60, 60, 48);
  const sil = (rarity === 'commun' ? '' : badge) + m.sil.join('');
  let defs = '';
  let bg = '';
  let over = '';
  if (rarity === 'rare') {
    bg =
      `<circle cx="60" cy="60" r="48" fill="${PASTEL[id] ?? P.lilasClair}"/>` +
      `<circle cx="60" cy="60" r="41" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="0.1 9" stroke-linecap="round" opacity=".9"/>`;
  } else if (rarity === 'brillant') {
    defs =
      `<linearGradient id="${u}-i" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd9ef"/><stop offset=".3" stop-color="#e2d6ff"/><stop offset=".55" stop-color="#cdeeff"/><stop offset=".78" stop-color="#d4f8e4"/><stop offset="1" stop-color="#fff0b8"/></linearGradient>` +
      `<linearGradient id="${u}-o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".45" stop-color="#f5b73a"/><stop offset=".7" stop-color="#ffe58a"/><stop offset="1" stop-color="#d98f1a"/></linearGradient>`;
    bg =
      `<circle cx="60" cy="60" r="48" fill="url(#${u}-i)"/>` +
      `<path d="M22 40Q40 14 72 14L30 74Q18 58 22 40Z" fill="#fff" opacity=".45"/>` +
      `<circle cx="60" cy="60" r="46" fill="none" stroke="url(#${u}-o)" stroke-width="6"/>`;
    over = sparkle(98, 22, 7, '#fff') + sparkle(22, 96, 5, '#fff') + sparkle(104, 92, 4, '#fff8d0') + sparkle(16, 30, 3.5, '#fff8d0');
  }
  const body =
    `<g ${FRAME}>` +
    `<g transform="translate(2 4)" fill="${P.encre}" stroke="${P.encre}" stroke-width="14" stroke-linejoin="round" stroke-linecap="round" opacity=".16">${sil}</g>` +
    `<g fill="#fff" stroke="#fff" stroke-width="14" stroke-linejoin="round" stroke-linecap="round">${sil}</g>` +
    bg +
    m.art +
    `</g>` +
    over;
  return svgDoc('0 0 120 120', body, defs);
}

/** Silhouette mystère d'un autocollant pas encore gagné (album). */
export function lockedStickerSvg(): string {
  const body =
    `<circle cx="61" cy="63" r="50" fill="${P.encre}" opacity=".08"/>` +
    `<circle cx="60" cy="60" r="50" fill="#efe8f6"/>` +
    `<circle cx="60" cy="60" r="43" fill="none" stroke="${P.lilas}" stroke-width="4" stroke-dasharray="10 9" stroke-linecap="round" opacity=".7"/>` +
    `<path d="M46 48Q46 32 60 32Q74 32 74 46Q74 55 63 59Q60 61 60 66V70" fill="none" stroke="${P.lilas}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle cx="60" cy="86" r="6.5" fill="${P.lilas}"/>` +
    sparkle(92, 30, 5, P.lilasClair) +
    sparkle(28, 88, 4, P.lilasClair);
  return svgDoc('0 0 120 120', body);
}
