/** Icônes des coups de main, activités et récompenses (grille 64). */
import type { IconId } from '../core/catalog';
import { P, roundStarPath, sparkle, uid } from './kit';
import { INK, c, cap, dot, drop, e, f, hl, l, n, r, sh } from './icon-kit';

const METAL = '#d9d3ea';

export const ICONS_MAISON: Partial<Record<IconId, () => string>> = {
  table: () =>
    c(32, 34, 19, '#fff') +
    c(32, 34, 12.5, P.creme) +
    sh('M44 21Q52 30 48 42Q42 52 30 53Q46 46 44 21Z', 0.1) +
    f('M6 10V21Q6 25 9.5 26V54Q9.5 57 12 57Q14.5 57 14.5 54V26Q18 25 18 21V10', METAL) +
    l('M10 10V19M14 10V19', 2.4) +
    f('M52 8Q60 14 59 32H55V54Q55 57 52.5 57Q50 57 50 54Z', METAL) +
    hl('M23 26Q26 23 30 22.5', 2.4),

  debarrasser: () =>
    e(24, 50, 20, 6, '#fff') +
    e(24, 43, 20, 6, P.cielClair) +
    e(24, 36, 20, 6, '#fff') +
    n('M10 36Q24 31 38 36Q24 40 10 36Z', P.creme) +
    f('M17 18H31V27Q31 33 24 33Q17 33 17 27Z', P.corail) +
    l('M31 21Q36 21 36 25Q36 29 31 29', 2.8) +
    f('M44 50Q55 48 53 32H48L56 22L63 32H59Q61 54 44 56Z', P.menthe),

  animal: () =>
    `<g transform="rotate(-12 32 18)">` +
    f('M17 14A5 5 0 1 1 20 9H44A5 5 0 1 1 47 14A5 5 0 1 1 44 19H20A5 5 0 1 1 17 14Z', P.creme) +
    `</g>` +
    e(32, 36, 24, 6, '#b06a3b') +
    dot(24, 35, 3, '#d99158') +
    dot(32, 33.5, 3, '#d99158') +
    dot(40, 35, 3, '#d99158') +
    dot(28, 37.5, 2.6, '#c57a45') +
    dot(36, 37.5, 2.6, '#c57a45') +
    f('M8 37Q32 47 56 37L52 54Q51 57 48 57H16Q13 57 12 54Z', P.corail) +
    sh('M48 41.5L55 39L51.5 53Q50.5 55.5 48 55.5H44Z', 0.15) +
    f('M29 50A3 3 0 1 1 35 50Q35 53 32 53Q29 53 29 50Z', P.creme) +
    dot(28, 46, 1.4, P.creme) +
    dot(32, 44.5, 1.4, P.creme) +
    dot(36, 46, 1.4, P.creme),

  plantes: () =>
    l('M14 26Q14 13 22 13Q30 13 30 26', 4) +
    f('M31 42L47 27L51 31L35 47Z', P.menthe) +
    f('M45 23L54 30L50 35L42 28Z', P.mentheFonce) +
    f('M6 26H34L32 52Q32 55 29 55H11Q8 55 8 52Z', P.menthe) +
    sh('M28 27.5H32L30.5 51Q30.5 53.5 28 53.5H25Z', 0.14) +
    r(4, 24, 32, 5, 2.5, P.mentheClair) +
    f('M15 38.5L18 35.5L21 38.5L18 41.5Z', '#fff') +
    drop(56, 41, 0.45, P.ciel) +
    drop(60, 48, 0.4, P.ciel) +
    drop(51, 45, 0.4, P.ciel) +
    f('M44 54H60L58 62H46Z', P.corail) +
    l('M52 54V47', 2.6) +
    f('M52 49Q46 49 45 44Q50 43 52 49Z', P.prairie) +
    f('M52 48Q57 47 59 42Q54 41 52 48Z', P.prairie) +
    hl('M10 31V48'),

  lit: () =>
    l('M10 52V58M56 52V58', 4) +
    r(5, 14, 11, 40, 4, P.bois) +
    r(48, 30, 11, 24, 4, P.bois) +
    r(9, 32, 46, 16, 4, '#fff') +
    e(23, 30, 9, 5.5, '#fff') +
    f('M28 26H51Q55 26 55 30V48H24V30Q24 26 28 26Z', P.menthe) +
    sh('M50 27.5Q53.5 28 53.5 31V46.5H47Z', 0.14) +
    l('M24 32H55', 3) +
    dot(32, 40, 2.2, P.mentheClair) +
    dot(41, 38, 2.2, P.mentheClair) +
    dot(48, 42, 2.2, P.mentheClair) +
    hl('M8 20V44', 2.4),

  linge: () =>
    f('M8 20L16 12Q21 16 26 12L34 20L30 25L27 23V32H15V23L12 25Z', P.ciel) + l('M15 21H27', 2.4, P.cielClair) +
    `<g transform="rotate(18 44 20)">${f('M40 6H48V22Q48 26 52 26H54V32H44Q40 32 40 26Z', P.corail)}${l('M40 11H48', 2.6, P.corailClair)}</g>` +
    f('M8 28H56L51 56Q50.5 58 48 58H16Q13.5 58 13 56Z', P.soleil) +
    sh('M48 29.5H54.5L50 55Q49.5 56.5 47.5 56.5H44Z', 0.14) +
    l('M12 37H52M13.5 46H50.5', 2.4, P.soleilFonce) +
    l('M22 30V56M32 30V56M42 30V56', 2.4, P.soleilFonce) +
    r(6, 25, 52, 6, 3, P.soleilClair),

  cuisine: () =>
    cap('M46 30L58 56', 3.5, P.bois) +
    e(43, 25, 5, 8, P.bois) +
    f('M17 40Q6 38 6 28Q6 17 17 17Q19 6 32 6Q45 6 47 17Q58 17 58 28Q58 38 47 40Z', '#fff') +
    sh('M47 19.5Q55.5 20 55.5 28Q55.5 36 47 38Q52 30 47 19.5Z', 0.1) +
    r(16, 39, 32, 15, 3, '#fff') +
    l('M24 42V51M32 42V51M40 42V51', 2.4, P.cremeOmbre) +
    hl('M11 26Q11 21 16 20', 2.6),

  sport: () => {
    const u = uid();
    return (
      `<defs><clipPath id="${u}-b"><circle cx="32" cy="32" r="23"/></clipPath></defs>` +
      `<circle cx="32" cy="32" r="23" fill="#fff"/>` +
      `<g clip-path="url(#${u}-b)" fill="${INK}">` +
      `<path d="M32 23.5L40 29.3L37 38.7H27L24 29.3Z"/>` +
      `<path d="M32 23.5V14M40 29.3L49 26.4M37 38.7L42.5 46.4M27 38.7L21.5 46.4M24 29.3L15 26.4" stroke="${INK}" stroke-width="2.6" fill="none"/>` +
      `<path d="M26 5H38L39.5 13L32 15.5L24.5 13Z M56 18L60 30L52 32L48 25.5ZM8 18L4 30L12 32L16 25.5Z M44 58L48 48L42.5 45.5L36 50L36 58Z M20 58L16 48L21.5 45.5L28 50L28 58Z"/>` +
      `</g>` +
      sh('M48 16A23 23 0 0 1 16 49A21 21 0 0 0 48 16Z', 0.08) +
      `<circle cx="32" cy="32" r="23" fill="none" ${'stroke="' + INK + '" stroke-width="3"'}/>` +
      hl('M14 24Q16 18 21 15', 2.6)
    );
  },

  velo: () =>
    c(14, 42, 11, '#fff') +
    c(50, 42, 11, '#fff') +
    c(14, 42, 4, P.cielClair) +
    c(50, 42, 4, P.cielClair) +
    l('M14 42L24 26H44L50 42M24 26L32 42H14M44 26L32 42', 6, INK) +
    l('M14 42L24 26H44L50 42M24 26L32 42H14M44 26L32 42', 3, P.corail) +
    l('M24 26L21 18M44 26L42 15', 3.5) +
    r(15, 14, 13, 5, 2.5, P.lilas) +
    l('M38 15H47', 4) +
    c(32, 42, 3.5, P.soleil),

  parc: () =>
    c(48, 18, 12, P.prairie) +
    c(56, 26, 7, P.prairie) +
    sh('M54 21Q62 26 58 32Q52 34 48 30Q56 28 54 21Z', 0.15) +
    l('M50 30V58', 4, P.boisFonce) +
    l('M10 58L16 16M22 58L27 16', 3.6, P.ciel) +
    l('M12 48H20M13.5 38H22M15 28H24', 3, P.ciel) +
    f('M16 15H27Q33 15 37 22L48 46Q51 51 58 51V58Q47 58 42 49L32 28Q30 24 27 24H16Z', P.soleil) +
    l('M30 22L44 50', 2.4, P.soleilClair),

  ecran: () =>
    r(5, 11, 54, 40, 8, P.lilasFonce) +
    r(11, 16, 42, 30, 3, P.cielClair) +
    n('M12.5 38Q22 28 32 36Q40 30 51.5 37V44.5H12.5Z', P.prairie) +
    dot(41, 24, 4.5, P.soleil) +
    dot(22, 23, 2.6, '#fff') +
    dot(26, 22, 3.2, '#fff') +
    dot(30, 23, 2.6, '#fff') +
    r(11, 16, 42, 30, 3, 'none') +
    r(24, 52, 16, 5, 2.5, P.lilas) +
    hl('M10 18V30', 2.2),

  film: () =>
    c(20, 20, 6, P.soleilClair) +
    c(28, 14, 7, P.creme) +
    c(37, 15, 6.5, P.soleilClair) +
    c(45, 21, 6, P.creme) +
    c(32, 22, 6, '#fff') +
    f('M13 24H51L46 58H18Z', '#fff') +
    n('M19.2 24.5H26L27.5 57H22Z M32 24.5H38.8L37 57H32Z', P.corail) +
    n('M45 24.5H50.4L45.6 57H42Z', P.corail) +
    f('M13 24H51L46 58H18Z', 'none') +
    r(11, 22, 42, 6, 3, P.corail) +
    sparkle(9, 10, 4.5, P.soleil),

  jeu: () =>
    `<g transform="rotate(-14 22 40)">` +
    r(9, 27, 26, 26, 7, '#fff') +
    dot(16, 34, 2.6, INK) +
    dot(22, 40, 2.6, INK) +
    dot(28, 46, 2.6, INK) +
    `</g>` +
    `<g transform="rotate(16 44 24)">` +
    r(32, 12, 24, 24, 7, P.corail) +
    dot(38, 18, 2.4, '#fff') +
    dot(50, 18, 2.4, '#fff') +
    dot(38, 30, 2.4, '#fff') +
    dot(50, 30, 2.4, '#fff') +
    `</g>`,

  glace: () =>
    f('M18 32L32 60L46 32Z', '#eebd7a') +
    l('M23 36L36 50M29 36L39 44M36 36L28 51', 2, '#c98a4a') +
    c(24, 28, 10, P.mentheClair) +
    c(40, 28, 10, P.rose) +
    c(32, 18, 10, P.roseClair) +
    hl('M26 13Q28 10 31 10', 2.4) +
    c(36, 8, 4, P.corail) +
    l('M37 4Q39 1 42 1', 2.2),

  dessert: () =>
    f('M14 34H50L45 57H19Z', P.corail) +
    l('M23 36L25 55M32 36V55M41 36L39 55', 2.4, P.corailClair) +
    f('M11 35Q8 27 16 25Q15 15 27 15Q32 8 39 14Q49 14 48 24Q56 26 53 35Z', P.creme) +
    sh('M47 25Q53 28 51 33.5H40Q49 31 47 25Z', 0.1) +
    n('M20 26h4v2h-4zM34 22h4v2h-4zM40 29h4v2h-4zM27 30h4v2h-4z', P.ciel) +
    n('M24 20h4v2h-4zM44 23h3v2h-3z', P.lilas) +
    c(32, 10, 5, P.corail) +
    l('M33 5Q35 1 39 2', 2.2),

  cadeau: () =>
    f('M32 18Q24 4 15 8Q10 12 16 17Q22 20 32 18Z', P.soleil) +
    f('M32 18Q40 4 49 8Q54 12 48 17Q42 20 32 18Z', P.soleil) +
    r(10, 28, 44, 29, 4, P.lilas) +
    sh('M46 29.5H50Q52.5 29.5 52.5 32V53Q52.5 55.5 50 55.5H46Z', 0.15) +
    r(6, 18, 52, 12, 4, P.lilasFonce) +
    n('M28 19.5H36V28.5H28ZM28 29.5H36V55.5H28Z', P.soleil) +
    l('M28 19.5V55.5M36 19.5V55.5', 2.4) +
    hl('M14 33V50'),

  etoile: () =>
    f(roundStarPath(32, 34, 26, 12.5), P.soleil) +
    sh('M44.5 24.6L56 26.5Q58 27.5 56.5 29L47.4 38L49.8 52Q49.8 55 47 54L37.6 49Q46 42 44.5 24.6Z', 0.12) +
    hl('M23 27L19 27.5M30 14L28 19', 3) +
    sparkle(54, 8, 5, P.soleil) +
    sparkle(9, 50, 3.5, P.soleil),
};
