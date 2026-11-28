/**
 * Marque Kevsentier : logo (icône d'appli PWA, carré 512, fond plein arrondi,
 * motif dans la zone sûre « maskable »), étoile de récompense.
 */
import { companionParts } from './companions';
import { P, roundStarPath, sparkle, svgDoc, uid } from './kit';

/**
 * Logo : renard Filou sur un sentier qui mène à une étoile. 0 0 512 512.
 * Par défaut fond arrondi ; `fullBleed` donne un carré plein (icône « maskable »).
 */
export function logoSvg(opts: { fullBleed?: boolean } = {}): string {
  const rx = opts.fullBleed ? 0 : 112;
  const u = uid();
  const fox = companionParts('renard', 'content');
  const defs =
    `<linearGradient id="${u}-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc8ff"/><stop offset=".62" stop-color="#c8ecff"/><stop offset="1" stop-color="#fff1d0"/></linearGradient>` +
    `<linearGradient id="${u}-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#ffb52e"/></linearGradient>` +
    `<clipPath id="${u}-c"><rect width="512" height="512" rx="${rx}"/></clipPath>` +
    fox.defs;
  const trail = 'M60 520C120 430 200 440 250 420S380 360 410 250Q424 196 392 156';
  const body =
    `<g clip-path="url(#${u}-c)">` +
    `<rect width="512" height="512" fill="url(#${u}-s)"/>` +
    `<path d="M0 330Q130 270 270 310T512 290V512H0Z" fill="#a6e08e"/>` +
    `<path d="M0 400Q170 350 320 390T512 370V512H0Z" fill="${P.prairie}"/>` +
    `<path d="${trail}" fill="none" stroke="#f0c98f" stroke-width="58" stroke-linecap="round"/>` +
    `<path d="${trail}" fill="none" stroke="#ffeccb" stroke-width="44" stroke-linecap="round"/>` +
    `<path d="${trail}" fill="none" stroke="#e3b77c" stroke-width="8" stroke-linecap="round" stroke-dasharray="0.1 40"/>` +
    `<path d="M118 120Q118 96 142 96Q148 76 170 76Q192 76 196 96Q216 96 216 118Z" fill="#fff" opacity=".85"/>` +
    `</g>` +
    `<path d="${roundStarPath(380, 132, 52, 25)}" fill="url(#${u}-g)" stroke="${P.encre}" stroke-width="9" stroke-linejoin="round"/>` +
    `<path d="M360 112L366 102" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>` +
    sparkle(446, 82, 14, '#fff') +
    sparkle(316, 76, 9, '#fff') +
    `<svg x="70" y="150" width="300" height="300" viewBox="0 0 200 200">${fox.body}</svg>`;
  return svgDoc('0 0 512 512', body, defs);
}

/** Étoile dorée de récompense. 0 0 64 64. */
export function starSvg(): string {
  const u = uid();
  const defs = `<linearGradient id="${u}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset=".55" stop-color="#ffc93d"/><stop offset="1" stop-color="#f5a623"/></linearGradient>`;
  const body =
    `<path d="${roundStarPath(32, 34, 28, 13.5)}" fill="${P.encre}" opacity=".15" transform="translate(1 2.5)"/>` +
    `<path d="${roundStarPath(32, 34, 28, 13.5)}" fill="url(#${u}-g)" stroke="${P.encre}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="${roundStarPath(32, 35, 16, 8)}" fill="#fff6c4" opacity=".55"/>` +
    `<path d="M21 27L17 27.6M29.5 14L27.5 19" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` +
    sparkle(55, 9, 5, P.soleil);
  return svgDoc('0 0 64 64', body, defs);
}
