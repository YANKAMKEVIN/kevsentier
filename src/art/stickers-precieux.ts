/** Motifs des autocollants rares et brillants (grille 120). */
import type { StickerId } from '../core/catalog';
import { P, roundStarPath, sparkle } from './kit';
import { crescentD } from './scene-kit';
import { C, D, E, R, face, flat, gloss, line, paint, shade, type Motif } from './sticker-kit';

const mirror = (s: string): string => `<g transform="matrix(-1 0 0 1 120 0)">${s}</g>`;
const GOLD = '#ffc93d';
const GOLD_D = '#e9a21c';

export const STICKERS_PRECIEUX: Partial<Record<StickerId, () => Motif>> = {
  baleine: () => {
    const b = D('M12 72Q12 40 50 40Q84 40 94 62L108 48Q114 64 106 76Q112 88 104 94L92 84Q80 98 52 98Q12 98 12 72Z');
    return {
      sil: [b, D('M46 38Q42 24 32 22M46 38Q48 22 56 18M46 38Q52 28 62 28')],
      art:
        line('M46 38Q42 24 32 22M46 38Q48 22 56 18M46 38Q52 28 62 28', 5, P.ciel) +
        paint(b, P.ciel) +
        flat(D('M16 78Q30 94 56 94Q78 94 90 84Q60 90 16 78Z'), P.cielClair) +
        gloss('M24 58Q30 46 42 44', 5) +
        face(38, 66, 1.1),
    };
  },
  fusee: () => {
    const body = D('M60 8Q86 30 86 66V88H34V66Q34 30 60 8Z');
    const fin = D('M36 66L18 90V102L36 92Z');
    const flame = D('M44 88H76Q78 104 60 116Q42 104 44 88Z');
    return {
      sil: [body, fin, mirror(fin), flame],
      art:
        paint(flame, P.soleil) +
        flat(D('M52 90H68Q68 100 60 108Q52 100 52 90Z'), P.corail) +
        paint(fin, P.corail) +
        mirror(paint(fin, P.corail)) +
        paint(body, '#fff') +
        flat(D('M60 10Q76 22 82 40H38Q44 22 60 10Z'), P.corail) +
        line('M38 40H82', 4) +
        shade('M74 42H84V86H76Z', 0.08) +
        paint(C(60, 60, 11), P.cielClair) +
        gloss('M55 56Q56 52 60 51', 3) +
        paint(R(42, 84, 36, 8, 4), P.lilas),
    };
  },
  montgolfiere: () => {
    const env = D('M60 8Q96 8 96 42Q96 66 70 82H50Q24 66 24 42Q24 8 60 8Z');
    const basket = R(46, 92, 28, 18, 5);
    return {
      sil: [env, basket, D('M50 82L48 92M70 82L72 92')],
      art:
        line('M50 82L48 92M70 82L72 92', 3) +
        paint(basket, P.bois) +
        line('M50 99H70', 2.5, P.boisFonce) +
        paint(env, P.corail) +
        flat(D('M60 10Q42 32 50 81H70Q78 32 60 10Z'), P.soleil) +
        flat(D('M60 10Q55 40 58 81H62Q65 40 60 10Z'), P.corail) +
        paint(env, 'none') +
        gloss('M34 34Q38 20 48 16', 5),
    };
  },
  chateau: () => {
    const parts = [R(20, 60, 80, 44, 5), R(12, 40, 24, 64, 4), R(84, 40, 24, 64, 4), R(46, 30, 28, 42, 4)];
    return {
      sil: [...parts, D('M24 40V16M96 40V16'), D('M24 16L40 22L24 28Z')],
      art:
        line('M24 40V14M96 40V14', 3) +
        paint(D('M24 14L40 20L24 26Z'), P.corail) +
        paint(D('M96 14L112 20L96 26Z'), P.ciel) +
        parts.map((p) => paint(p, '#f5d49c')).join('') +
        paint(D('M50 104V86Q50 76 60 76Q70 76 70 86V104Z'), P.boisFonce) +
        paint(C(24, 60, 5), P.ciel) +
        paint(C(96, 60, 5), P.ciel) +
        flat(C(36, 90, 2), '#d9a868') +
        flat(C(82, 84, 2), '#d9a868') +
        flat(C(90, 96, 2.5), '#d9a868') +
        sparkle(60, 50, 5, P.soleil),
    };
  },
  licorne: () => {
    const head = D('M32 104Q22 72 34 50Q46 30 70 34Q92 36 100 58Q106 72 96 80Q86 86 76 80Q66 78 64 88L62 104Z');
    const horn = D('M58 38L72 6L72 40Z');
    const ear = D('M48 42L42 22L58 34Z');
    const mane = [C(40, 36, 10), C(30, 50, 11), C(26, 68, 11), C(26, 86, 11)];
    return {
      sil: [head, horn, ear, ...mane],
      art:
        paint(mane[0] ?? '', P.lilas) +
        paint(mane[1] ?? '', P.rose) +
        paint(mane[2] ?? '', P.ciel) +
        paint(mane[3] ?? '', P.menthe) +
        paint(ear, '#fff') +
        paint(head, '#fff') +
        paint(horn, GOLD) +
        line('M62 30L71 26M64 20L72 17', 3, GOLD_D) +
        flat(E(90, 70, 9, 7), P.roseClair) +
        `<circle cx="92" cy="68" r="2" fill="${P.encre}"/>` +
        line('M66 56q5 -5 10 0', 3.5) +
        line('M66 55l-3 -3M71 52v-4', 2.5) +
        `<ellipse cx="72" cy="66" rx="5" ry="3" fill="${P.rose}" opacity=".7"/>`,
    };
  },
  phare: () => {
    const tower = D('M44 32H76L84 102H36Z');
    const beam = D('M46 26L6 10V42Z');
    return {
      sil: [tower, R(42, 16, 36, 18, 4), D('M38 18Q60 0 82 18Z'), D('M22 102Q60 92 98 102V110H22Z')],
      art:
        flat(beam, P.soleilClair, 0.85) +
        mirror(flat(beam, P.soleilClair, 0.85)) +
        paint(tower, '#fff') +
        flat(D('M42 50H78L80 64H40Z'), P.corail) +
        flat(D('M39 78H81L83 92H37Z'), P.corail) +
        paint(tower, 'none') +
        paint(R(44, 18, 32, 16, 4), P.soleil) +
        paint(D('M38 20Q60 2 82 20Z'), P.corail) +
        paint(D('M54 102V88Q54 82 60 82Q66 82 66 88V102Z'), P.ciel) +
        paint(D('M20 102Q60 92 100 102V110H20Z'), P.cielClair),
    };
  },
  planete: () => {
    const ringBack = `<ellipse cx="60" cy="60" rx="52" ry="14" fill="none" transform="rotate(-18 60 60)"`;
    const front = `<path d="M8 60A52 14 0 0 0 112 60" fill="none" transform="rotate(-18 60 60)"`;
    return {
      sil: [C(60, 60, 30), `<ellipse cx="60" cy="60" rx="52" ry="14" transform="rotate(-18 60 60)"/>`],
      art:
        `${ringBack} stroke="${P.encre}" stroke-width="15"/>${ringBack} stroke="${P.soleil}" stroke-width="7"/>` +
        paint(C(60, 60, 30), P.lilas) +
        flat(D('M34 46Q60 40 86 46L88 54Q60 48 32 54Z'), P.lilasClair) +
        flat(D('M31 68Q60 62 89 68L86 76Q60 70 34 76Z'), P.lilasFonce, 0.5) +
        `<circle cx="60" cy="60" r="30" fill="none" stroke="${P.encre}" stroke-width="4"/>` +
        `${front} stroke="${P.encre}" stroke-width="15" stroke-linecap="round"/>${front} stroke="${P.soleil}" stroke-width="7" stroke-linecap="round"/>` +
        gloss('M40 44Q44 36 52 33') +
        sparkle(100, 20, 6, P.soleil) +
        sparkle(18, 96, 4, P.soleil),
    };
  },
  cactus: () => {
    const body = R(44, 24, 32, 64, 16);
    const armL = D('M46 64H36Q26 64 26 54V42Q26 34 33 34Q40 34 40 42V52H46Z');
    const armR = D('M74 56H84Q94 56 94 46V36Q94 28 87 28Q80 28 80 36V44H74Z');
    const pot = D('M34 86H86L80 112H40Z');
    return {
      sil: [body, armL, armR, pot, C(60, 22, 8)],
      art:
        paint(armL, P.menthe) +
        paint(armR, P.menthe) +
        paint(body, P.menthe) +
        line('M52 36V46M68 40V50M56 70V78M66 66V74', 3, P.mentheFonce) +
        paint(C(60, 22, 7), P.rose) +
        paint(pot, P.corail) +
        paint(R(30, 82, 60, 10, 5), P.corailFonce) +
        face(60, 54, 0.9, true),
    };
  },
  couronne: () => {
    const c = D('M20 84L12 34L40 56L60 20L80 56L108 34L100 84Z');
    const band = R(18, 80, 84, 20, 6);
    return {
      sil: [c, band, C(12, 32, 6), C(60, 18, 7), C(108, 32, 6)],
      art:
        paint(c, GOLD) +
        shade('M80 56L106 38L98 82H84Z', 0.1) +
        paint(band, GOLD_D) +
        paint(C(60, 90, 6), P.corail) +
        paint(C(38, 90, 4.5), P.ciel) +
        paint(C(82, 90, 4.5), P.menthe) +
        paint(C(12, 32, 5), '#fff4c8') +
        paint(C(60, 18, 6), '#fff4c8') +
        paint(C(108, 32, 5), '#fff4c8') +
        gloss('M26 72L22 46'),
    };
  },
  comete: () => {
    const tail = D('M66 52Q36 78 8 106Q20 70 56 40Z');
    const star = D(roundStarPath(78, 40, 28, 13));
    return {
      sil: [tail, star],
      art:
        paint(tail, P.lilasClair) +
        flat(D('M62 50Q40 70 18 92Q32 66 56 46Z'), P.roseClair) +
        paint(star, GOLD) +
        shade('M90 32L104 34L94 46L96 62L84 54Q94 46 90 32Z', 0.1) +
        face(78, 42, 0.9),
    };
  },
  tresor: () => {
    const box = R(14, 56, 92, 50, 8);
    const lid = D('M14 60Q14 28 60 28Q106 28 106 60Z');
    return {
      sil: [box, lid, C(40, 26, 9), C(58, 20, 9), C(76, 26, 9)],
      art:
        paint(C(40, 26, 8), GOLD) +
        paint(C(76, 26, 8), GOLD) +
        paint(C(58, 20, 8), '#fff0a8') +
        paint(box, P.bois) +
        paint(lid, P.boisFonce) +
        paint(R(26, 30, 10, 76, 3), GOLD) +
        paint(R(84, 30, 10, 76, 3), GOLD) +
        line('M14 60H106', 4) +
        paint(R(50, 52, 20, 22, 5), GOLD) +
        flat(D('M60 59a3 3 0 1 1 0.1 0L62 68H58Z'), P.encre) +
        sparkle(100, 18, 6, '#fff') +
        gloss('M20 72V96'),
    };
  },
  cristal: () => {
    const g = D('M36 24H84L106 48L60 108L14 48Z');
    return {
      sil: [g],
      art:
        paint(g, P.lilas) +
        flat(D('M36 24L48 48H14Z'), P.lilasClair) +
        flat(D('M48 48H72L60 108Z'), P.lilasClair) +
        flat(D('M84 24L106 48H72Z'), P.lilasFonce, 0.6) +
        flat(D('M72 48H106L60 108Z'), P.lilasFonce, 0.45) +
        flat(D('M48 48L60 24L72 48Z'), '#fff', 0.55) +
        line('M14 48H106M36 24L48 48L60 108M84 24L72 48L60 108M48 48L60 24L72 48', 3) +
        paint(g, 'none') +
        sparkle(28, 22, 6, '#fff') +
        sparkle(96, 84, 5, '#fff'),
    };
  },
  lune: () => {
    const m = D(crescentD(54, 62, 44, 26, -18, 38));
    return {
      sil: [m],
      art: paint(m, GOLD) + shade('M24 88Q44 106 74 100Q90 96 98 84Q70 104 24 88Z', 0.12) + face(34, 66, 1, true) + gloss('M20 52Q22 38 32 30', 5),
    };
  },
  trophee: () => {
    const cup = D('M30 16H90V44Q90 76 60 78Q30 76 30 44Z');
    const handles = 'M30 26H18Q12 26 12 34Q12 52 32 54M90 26H102Q108 26 108 34Q108 52 88 54';
    return {
      sil: [cup, D(handles), R(52, 76, 16, 16, 3), R(32, 90, 56, 20, 6)],
      art:
        line(handles, 14) +
        line(handles, 6, GOLD) +
        paint(R(52, 76, 16, 16, 3), GOLD_D) +
        paint(R(32, 90, 56, 20, 6), P.boisFonce) +
        paint(R(46, 96, 28, 8, 3), GOLD) +
        paint(cup, GOLD) +
        shade('M78 18H88V44Q88 72 64 76Q80 62 78 18Z', 0.1) +
        paint(D(roundStarPath(60, 44, 15, 7)), '#fff4c8') +
        gloss('M38 24V44', 5),
    };
  },
};
