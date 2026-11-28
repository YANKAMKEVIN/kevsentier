/** Icônes de la routine du matin (grille 64). */
import type { IconId } from '../core/catalog';
import { P, sparkle } from './kit';
import { INK, c, cap, dot, drop, e, f, hl, kidHead, l, n, r, sh } from './icon-kit';

export const ICONS_MATIN: Partial<Record<IconId, () => string>> = {
  reveil: () =>
    l('M20 53L15 59M44 53L49 59', 4) +
    f('M9 23C6 12 13 6 23 8Z', P.soleil) +
    f('M55 23C58 12 51 6 41 8Z', P.soleil) +
    l('M32 15V9', 3.5) +
    c(32, 8, 2.6, P.soleil) +
    c(32, 35, 20, P.corail) +
    sh('M47.5 24A19 19 0 0 1 22 52A16.5 16.5 0 0 0 47.5 24Z', 0.16) +
    c(32, 35, 14.5, P.creme) +
    dot(32, 24.5, 1.6, INK, 0.5) +
    dot(42.5, 35, 1.6, INK, 0.5) +
    dot(32, 45.5, 1.6, INK, 0.5) +
    dot(21.5, 35, 1.6, INK, 0.5) +
    l('M32 35V27M32 35L38.5 38.5', 3.2) +
    dot(32, 35, 2.4, P.corail) +
    hl('M15.5 29A17 17 0 0 1 23 19.5', 3),

  etirement: () =>
    sparkle(9, 30, 5, P.soleil) +
    sparkle(55, 30, 5, P.soleil) +
    cap('M25 37L14 13', 5, P.peau) +
    cap('M39 37L50 13', 5, P.peau) +
    c(13.5, 11, 3.6, P.peau) +
    c(50.5, 11, 3.6, P.peau) +
    cap('M28 50L26 58M36 50L38 58', 5.5, P.ciel) +
    f('M22 37Q32 31 42 37L40 51H24Z', P.menthe) +
    sh('M37 36L40 37L38.5 50H33Z', 0.15) +
    kidHead(32, 24, 10),

  toilettes: () =>
    r(17, 6, 30, 17, 5, '#fff') +
    sh('M40 8H43Q46 8 46 11V19Q46 22 43 22H40Z', 0.1) +
    r(27, 10, 10, 4, 2, P.cielClair) +
    f('M10 30H54Q54 46 40 49L42 58H22L24 49Q10 46 10 30Z', '#fff') +
    sh('M44 33H52Q50 44 40 47.5L41.5 56.5H36L38 46Q46 42 44 33Z', 0.1) +
    e(32, 29, 23, 6.5, P.cielClair) +
    n('M15 29.5Q32 26 49 29.5Q32 33 15 29.5Z', P.ciel, 0.55) +
    hl('M16 37Q20 44 27 46'),

  visage: () =>
    kidHead(26, 36, 18, 'fermes') +
    c(13, 47, 4, '#fff') +
    c(18, 51, 3, '#fff') +
    c(40, 48, 3.5, '#fff') +
    drop(46, 16, 1, P.ciel) +
    drop(56, 26, 0.75, P.ciel) +
    drop(53, 8, 0.6, P.ciel) +
    hl('M14 28Q16 22 22 20', 2.5),

  mains: () =>
    f('M4 8H20Q28 8 28 16V18H22V16Q22 14 20 14H4Z', P.lilasClair) +
    n('M23 19H27L28 27H22Z', P.ciel, 0.8) +
    cap('M27 38V26M33 37V22M39 37V22M45 38V27', 5, P.peau) +
    cap('M24 50L12 41', 6, P.peau) +
    f('M22 40Q22 35 27 35H45Q50 35 50 40V48Q50 60 37 60H35Q22 60 22 48Z', P.peau) +
    n('M24.5 33H47.5V38H24.5Z', P.peau) +
    sh('M47.5 40V48Q47.5 57 38 58Q46 52 46 40Z', 0.12) +
    c(11, 28, 4.5, '#fff') +
    c(55, 30, 4, '#fff') +
    c(56, 48, 5, '#fff') +
    c(10, 52, 3, '#fff') +
    hl('M53.5 46.5Q54.5 45 56 45', 1.8),

  habits: () =>
    f('M22 9L9 15L4 29L14 33L17 27V56H47V27L50 33L60 29L55 15L42 9Q32 18 22 9Z', P.menthe) +
    sh('M41 11L47 14V54.5H40V27Q42 20 41 11Z', 0.14) +
    l('M23 10Q32 20 41 10', 3) +
    f('M32 30L34.4 35H39.5L35.4 38.2L37 43.5L32 40.3L27 43.5L28.6 38.2L24.5 35H29.6Z', P.soleil) +
    hl('M12 18L8 27', 2.5),

  petitdej: () =>
    cap('M40 26L52 8', 5, P.cielClair) +
    f('M7 29H57Q57 53 32 55Q7 53 7 29Z', P.corail) +
    sh('M48 32H55Q54 49 36 53Q49 46 48 32Z', 0.16) +
    e(32, 29, 25, 6.5, P.creme) +
    c(22, 28, 3.4, P.soleil) +
    c(30, 30, 3.4, P.soleil) +
    c(38, 27.5, 3.4, P.soleil) +
    c(45, 30, 3, P.soleil) +
    c(17, 31, 2.6, P.soleil) +
    dot(24, 44, 3, '#fff', 0.85) +
    dot(32, 45, 3, '#fff', 0.85) +
    dot(40, 44, 3, '#fff', 0.85) +
    hl('M12 36Q14 44 20 48'),

  dents: () =>
    f('M8 12Q8 5 15 5Q18 5 20.5 7Q23 5 26 5Q33 5 33 12Q33 21 30 28Q28.5 32 26.5 28L24.5 22Q20.5 19.5 16.5 22L14.5 28Q12.5 32 11 28Q8 21 8 12Z', '#fff') +
    sh('M28 7Q31 9 31 13Q31 20 28 27L26.6 22.5Q28.5 15 28 7Z', 0.1) +
    hl('M12 11Q12 8.5 14.5 8.5', 2.2) +
    sparkle(42, 12, 6, P.soleil) +
    sparkle(52, 24, 3.5, P.soleil) +
    r(6, 44, 36, 9, 4.5, P.ciel) +
    r(38, 41, 20, 8, 3, P.ciel) +
    r(40, 31, 16, 10, 2, '#fff') +
    l('M44 33V39M48 33V39M52 33V39', 2, P.cielClair) +
    f('M39 31Q40 24 46 26Q50 20 55 25Q60 27 57 31Z', P.mentheClair) +
    hl('M10 47H30', 2.2),

  coiffer: () =>
    kidHead(24, 42, 17) +
    `<g transform="translate(-3 3) rotate(-28 44 21)">` +
    f('M30 14Q30 11 33 11H55Q58 11 58 14V31H30Z', P.rose) +
    l('M34 21V31M38 21V31M42 21V31M46 21V31M50 21V31M54 21V31', 2) +
    l('M33 15H55', 2.4, P.roseClair) +
    `</g>` +
    sparkle(54, 46, 5, P.soleil) +
    sparkle(48, 58, 3, P.soleil),

  cartable: () =>
    l('M25 13Q25 5 32 5Q39 5 39 13', 4) +
    f('M13 23Q13 12 24 12H40Q51 12 51 23V52Q51 58 45 58H19Q13 58 13 52Z', P.soleil) +
    sh('M45 13.5Q49 16 49 23V52Q49 56 45 56H42V14Z', 0.12) +
    f('M13 25Q13 18 20 18H44Q51 18 51 25V31Q32 39 13 31Z', P.corail) +
    r(28.5, 30, 7, 7, 2, P.creme) +
    r(20, 41, 24, 12, 4, P.soleilFonce) +
    l('M24 45H40', 2.5, P.soleilClair) +
    hl('M17 37V48'),

  chaussures: () =>
    f('M8 46V31Q8 24 15 24H22Q26 32 35 34L47 36Q57 38 58 46Z', P.ciel) +
    sh('M47 37.5Q55 39 56.5 44H40Z', 0.14) +
    f('M42 35.5Q53 36.5 56 43H42Z', P.cielClair) +
    l('M24 30L30 25M28 33L34 28M33 35L38 30', 2.6, '#fff') +
    f('M5 46H59Q60 54 54 54H10Q4 54 5 46Z', '#fff') +
    l('M12 50H52', 2, P.cielClair) +
    f('M12 30L15 33L12 36L9 33Z', P.soleil) +
    hl('M11 42V30Q11 27 14 27', 2.2),

  manteau: () =>
    f('M22 10Q32 0 42 10L55 18L60 48L51 50L48 32V58H16V32L13 50L4 48L9 18Z', P.corail) +
    sh('M43 12L54 19L58 46L52 47.5L48 30V56.5H43Z', 0.14) +
    f('M22 10Q32 22 42 10Q32 4 22 10Z', P.corailFonce) +
    l('M32 18V58', 3) +
    c(27, 28, 2.6, P.creme) +
    c(27, 38, 2.6, P.creme) +
    c(27, 48, 2.6, P.creme) +
    r(36, 40, 9, 7, 2.5, P.corailClair) +
    hl('M12 22L9 40', 2.5),

  eau: () =>
    f('M14 10H44L40 57H18Z', P.cielClair) +
    n('M16.2 26H41.8L40 54.5H18Z', P.ciel, 0.85) +
    f('M14 10H44L40 57H18Z', 'none') +
    l('M16.5 26Q29 30 41.5 26', 2.5) +
    dot(25, 40, 2.4, '#fff', 0.8) +
    dot(31, 47, 1.7, '#fff', 0.8) +
    dot(33, 35, 1.4, '#fff', 0.8) +
    hl('M19 14L22 50', 3) +
    drop(53, 20, 1, P.ciel) +
    hl('M50.5 20.5Q50.5 18 52 16.5', 1.8),
};
