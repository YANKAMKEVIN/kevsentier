/** Icônes du soir et des devoirs (grille 64). */
import type { IconId } from '../core/catalog';
import { P, sparkle } from './kit';
import { INK, c, cap, dot, e, f, heartD, hl, l, n, r, sh } from './icon-kit';

const MOON = 'M28.4 10A20 20 0 1 0 45.8 39.1A17 17 0 0 1 28.4 10Z';

export const ICONS_SOIR: Partial<Record<IconId, () => string>> = {
  jouets: () =>
    c(21, 27, 10, P.ciel) +
    l('M12 24Q21 30 30 24', 2.6, '#fff') +
    `<g transform="rotate(12 41 22)">${r(33, 13, 16, 16, 3.5, P.soleil)}${n('M38 17h6v6h-6z', P.soleilFonce)}</g>` +
    f('M50 16L54 6L58 16Z', P.menthe) +
    f('M7 32H57V52Q57 58 51 58H13Q7 58 7 52Z', P.corail) +
    sh('M50 33.5H55.5V52Q55.5 56.5 51 56.5H47Z', 0.15) +
    f('M5 30Q5 27 8 27H56Q59 27 59 30V35H5Z', P.corailFonce) +
    f('M32 39.5L34.3 44.3H39.5L35.3 47.5L36.9 52.6L32 49.6L27.1 52.6L28.7 47.5L24.5 44.3H29.7Z', P.soleil) +
    hl('M11 39V51'),

  bain: () =>
    c(14, 22, 5, '#fff') +
    c(22, 18, 6.5, '#fff') +
    c(31, 21, 5, '#fff') +
    c(52, 14, 3, '#fff') +
    e(44, 23, 7, 6, P.soleil) +
    c(46, 15, 5, P.soleil) +
    f('M50 14.5L55 16L50 17.5Z', P.corail) +
    dot(47, 13.5, 1.3, INK) +
    l('M14 52L11 58M50 52L53 58', 4) +
    f('M4 28H60V36Q60 52 44 52H20Q4 52 4 36Z', '#fff') +
    sh('M51 30H58V36Q58 50 44 50H38Q50 46 51 30Z', 0.1) +
    r(2, 26, 60, 6, 3, P.ciel) +
    hl('M9 37Q11 45 18 47'),

  pyjama: () =>
    f('M21 9L8 15L4 42L13 44L16 27V57H48V27L51 44L60 42L56 15L43 9Q32 17 21 9Z', P.lilas) +
    l('M23 14V56M31 15V57M39 14V56', 3, P.lilasClair) +
    sh('M42 11L54.5 16.5L58.5 40.5L52 42L48 26V55.5H42Z', 0.13) +
    f('M21 9Q26 18 32 17L27 24Z', P.lilasClair) +
    f('M43 9Q38 18 32 17L37 24Z', P.lilasClair) +
    f('M21 9L8 15L4 42L13 44L16 27V57H48V27L51 44L60 42L56 15L43 9', 'none') +
    c(32, 31, 2.3, P.soleil) +
    c(32, 40, 2.3, P.soleil) +
    c(32, 49, 2.3, P.soleil) +
    f('M44 30A5 5 0 1 0 48 37A4 4 0 0 1 44 30Z', P.soleil) +
    hl('M11 20L8 34', 2.5),

  histoire: () =>
    f('M8 30L6 54Q20 52 32 58Q44 52 58 54L56 30Z', P.corail) +
    f('M32 56Q22 49 9 51V27Q22 25 32 31Z', P.creme) +
    f('M32 56Q42 49 55 51V27Q42 25 32 31Z', '#fff') +
    sh('M32 31Q42 25 55 27V30Q42 28 32 34Z', 0.08) +
    l('M14 35Q20 34 26 36M14 41Q20 40 26 42M38 36Q44 34 50 35M38 42Q44 40 50 41', 2.2, P.lilas) +
    f('M22 4A9 9 0 1 0 31 18A7 7 0 0 1 22 4Z', P.soleil) +
    sparkle(44, 10, 5.5, P.soleil) +
    sparkle(52, 21, 3.5, P.lilas) +
    sparkle(37, 20, 3, P.lilas),

  dodo: () =>
    f(MOON, P.soleil) +
    sh('M12 42A20 20 0 0 0 45.8 39.1A17 17 0 0 1 40 41Q24 46 12 42Z', 0.12) +
    l('M14 28q3 3 6 0', 2.4) +
    dot(13, 35, 2.4, P.corail, 0.6) +
    f('M30 58Q22 58 22 51Q22 45 29 45Q31 37 40 37Q48 37 51 43Q59 43 59 50.5Q59 58 51 58Z', '#fff') +
    sh('M51 45Q57 46 57 50.5Q57 56 51 56H38Q50 54 51 45Z', 0.1) +
    l('M44 8h7l-7 8h7', 3, P.lilasFonce) +
    l('M54 22h5l-5 6h5', 2.6, P.lilasFonce),

  calin: () =>
    f(heartD(32, 34, 22), P.corail) +
    sh('M45 16Q55 18 54 30Q52 42 32 54Q50 38 45 16Z', 0.15) +
    cap('M5 38Q14 50 28 44', 5, P.peau) +
    cap('M59 38Q50 50 36 44', 5, P.peau) +
    f(heartD(32, 30, 7), P.rose) +
    hl('M14 22Q16 16 22 15', 3) +
    sparkle(56, 8, 5, P.soleil) +
    sparkle(8, 10, 3.5, P.soleil),

  gouter: () =>
    f('M43 18Q46 10 52 9', 'none') +
    f('M46 15Q50 6 58 8Q55 16 46 15Z', P.menthe) +
    f('M44 17Q34 12 32 22Q30 32 38 38Q42 40 44 38Q46 40 50 38Q58 32 56 22Q54 12 44 17Z', P.corail) +
    hl('M36 21Q36 18 38.5 17', 2.2) +
    c(23, 40, 17, '#e8b26a') +
    sh('M35 30Q40 40 34 50Q28 56 18 56Q36 52 35 30Z', 0.12) +
    dot(16, 34, 2.6, '#7a4a32') +
    dot(26, 31, 2.2, '#7a4a32') +
    dot(30, 42, 2.6, '#7a4a32') +
    dot(18, 46, 2.4, '#7a4a32') +
    dot(24, 39, 1.8, '#7a4a32') +
    hl('M11 34Q12 28 17 25', 2.5),

  devoirs: () =>
    r(8, 8, 36, 48, 5, P.ciel) +
    r(13, 8, 31, 48, 3, '#fff') +
    l('M19 20H38M19 28H38M19 36H38M19 44H32', 2.4, P.cielClair) +
    l('M8 16H13M8 26H13M8 36H13M8 46H13', 3) +
    `<g transform="rotate(35 46 34)">` +
    f('M40 10H52V46H40Z', P.soleil) +
    n('M46 10H52V46H46Z', P.soleilFonce, 0.5) +
    f('M40 10V6Q40 3 43 3H49Q52 3 52 6V10Z', P.rose) +
    f('M40 46H52L46 58Z', '#f4cf9d') +
    n('M44 54H48L46 58Z', INK) +
    `</g>`,

  lecture: () =>
    f('M6 16L4 52Q20 50 32 56Q44 50 60 52L58 16Z', P.ciel) +
    f('M32 54Q22 46 8 48V12Q22 10 32 17Z', '#fff') +
    f('M32 54Q42 46 56 48V12Q42 10 32 17Z', P.creme) +
    l('M13 22Q20 20 27 23M13 29Q20 27 27 30M13 36Q20 34 27 37M37 23Q44 20 51 22M37 30Q44 27 51 29', 2.2, P.cielFonce) +
    f('M42 12V30L46 26L50 30V12Z', P.corail) +
    sh('M32 17Q22 10 8 12V15Q22 13 32 20Z', 0.08),

  dessin: () =>
    f('M32 8C49 8 58 19 58 31C58 41 50 43 44 41C38 39 35 44 38 49C41 55 36 58 30 58C16 58 6 46 6 32C6 18 18 8 32 8Z', '#f2d3a8') +
    sh('M50 14Q58 21 58 31Q57 40 48 41Q55 36 50 14Z', 0.12) +
    c(20, 22, 5, P.corail) +
    c(33, 17, 5, P.soleil) +
    c(45, 24, 5, P.menthe) +
    c(16, 37, 5, P.ciel) +
    c(25, 48, 5, P.lilas) +
    `<g transform="rotate(40 42 44)">${f('M39 28H45V54Q45 58 42 58Q39 58 39 54Z', P.bois)}${f('M39 28L42 18L45 28Z', P.rose)}</g>`,

  musique: () =>
    f('M22 17L52 9V15L22 23Z', P.lilasFonce) +
    r(20, 17, 4.5, 31, 2, P.lilasFonce) +
    r(49.5, 9, 4.5, 31, 2, P.lilasFonce) +
    `<g transform="rotate(-20 16 49)">${e(16, 49, 9, 7, P.lilas)}</g>` +
    `<g transform="rotate(-20 45 42)">${e(45, 42, 9, 7, P.lilas)}</g>` +
    hl('M11 47Q12 44 15 43', 2.2) +
    hl('M40 40Q41 37 44 36', 2.2) +
    sparkle(10, 12, 5, P.soleil) +
    sparkle(58, 54, 4, P.soleil),
};
