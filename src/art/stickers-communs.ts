/** Motifs des autocollants communs (grille 120). */
import type { StickerId } from '../core/catalog';
import { P, tint } from './kit';
import { C, D, E, R, face, flat, gloss, line, paint, shade, type Motif } from './sticker-kit';

const mirror = (s: string): string => `<g transform="matrix(-1 0 0 1 120 0)">${s}</g>`;
const halfDisc = (r: number): string => D(`M${60 - r} 84A${r} ${r} 0 0 1 ${60 + r} 84Z`);
const stem = (d: string, w: number, c: string): string => line(d, w + 8) + line(d, w, c);

function sunRays(): string {
  let d = '';
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const p = (rr: number, da: number): string =>
      `${(60 + Math.cos(a + da) * rr).toFixed(1)} ${(60 + Math.sin(a + da) * rr).toFixed(1)}`;
    d += `M${p(30, -0.3)}L${p(50, 0)}L${p(30, 0.3)}Z`;
  }
  return D(d);
}

export const STICKERS_COMMUNS: Partial<Record<StickerId, () => Motif>> = {
  soleil: () => {
    const rays = sunRays();
    const body = C(60, 60, 32);
    return { sil: [rays, body], art: paint(rays, P.soleilFonce) + paint(body, P.soleil) + gloss('M38 48Q42 36 54 32') + face(60, 62, 1.3) };
  },
  nuage: () => {
    const cl = D('M30 88Q10 88 10 70Q10 52 30 53Q32 30 56 30Q76 30 82 48Q104 46 108 66Q110 88 88 88Z');
    return {
      sil: [cl],
      art: paint(cl, '#fff') + shade('M16 76Q24 84 34 84H88Q104 84 105 72Q100 80 86 80H34Q22 80 16 76Z', 0.08) + face(58, 66, 1.2),
    };
  },
  arcenciel: () => {
    const cls = [C(22, 86, 13), C(38, 92, 10), C(98, 86, 13), C(82, 92, 10)];
    return {
      sil: [halfDisc(46), ...cls],
      art:
        paint(halfDisc(46), P.corail) +
        paint(halfDisc(37), P.soleil) +
        paint(halfDisc(28), P.menthe) +
        paint(halfDisc(19), P.ciel) +
        paint(halfDisc(10), P.lilas) +
        cls.map((c) => paint(c, '#fff')).join('') +
        gloss('M22 74Q26 52 44 42'),
    };
  },
  fleur: () => {
    const petals = [0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      return C(Math.round(60 + Math.cos(a) * 21), Math.round(50 + Math.sin(a) * 21), 14);
    });
    const leaf = D('M60 98Q38 100 32 84Q50 80 60 98Z');
    return {
      sil: [...petals, C(60, 50, 16), D('M60 64V110'), leaf, mirror(leaf)],
      art:
        stem('M60 64V108', 6, P.prairieFonce) +
        paint(leaf, P.prairie) +
        mirror(paint(leaf, P.prairie)) +
        petals.map((p) => paint(p, P.rose)).join('') +
        paint(C(60, 50, 16), P.soleil) +
        face(60, 50, 0.85),
    };
  },
  champignon: () => {
    const cap = D('M14 64Q14 20 60 20Q106 20 106 64Q106 70 98 70H22Q14 70 14 64Z');
    const st = D('M40 70H80Q86 98 74 106H46Q34 98 40 70Z');
    return {
      sil: [cap, st],
      art:
        paint(st, P.creme) +
        shade('M74 72H79Q83 96 73 104H66Q76 94 74 72Z', 0.1) +
        paint(cap, P.corail) +
        flat(C(36, 44, 8), P.creme) +
        flat(C(62, 32, 7), P.creme) +
        flat(C(86, 48, 8), P.creme) +
        flat(C(56, 56, 5), P.creme) +
        gloss('M24 52Q26 36 38 28') +
        face(60, 86, 0.9),
    };
  },
  escargot: () => {
    const foot = D('M12 100Q10 90 22 88H82Q86 70 94 66Q108 60 108 76V92Q108 104 94 104H20Q12 104 12 100Z');
    const shell = C(50, 62, 30);
    const st = D('M96 68L90 48M104 68L108 48');
    return {
      sil: [foot, shell, st, C(90, 46, 6), C(108, 46, 6)],
      art:
        line('M96 68L90 48M104 68L108 48', 4) +
        paint(C(90, 46, 5), P.mentheClair) +
        paint(C(108, 46, 5), P.mentheClair) +
        paint(foot, P.mentheClair) +
        paint(shell, P.soleil) +
        line('M50 62m-4 0a4 4 0 1 1 8 0a10 10 0 1 1 -18 -2a17 17 0 1 1 30 10', 4, P.soleilFonce) +
        gloss('M28 50Q32 38 42 34') +
        `<circle cx="96" cy="80" r="2.6" fill="${P.encre}"/><circle cx="104" cy="80" r="2.6" fill="${P.encre}"/>` +
        line('M97 88q3 3 6 0', 2.6),
    };
  },
  papillon: () => {
    const up = D('M58 56Q42 16 20 26Q6 40 24 56Q40 64 58 60Z');
    const low = D('M58 64Q36 66 30 84Q32 100 48 94Q58 86 58 68Z');
    const body = R(53, 40, 14, 58, 7);
    return {
      sil: [up, mirror(up), low, mirror(low), body, D('M57 42Q50 26 42 22M63 42Q70 26 78 22')],
      art:
        line('M57 42Q50 26 42 22M63 42Q70 26 78 22', 4) +
        `<circle cx="42" cy="22" r="4" fill="${P.encre}"/><circle cx="78" cy="22" r="4" fill="${P.encre}"/>` +
        paint(up, P.lilas) +
        mirror(paint(up, P.lilas)) +
        paint(low, P.rose) +
        mirror(paint(low, P.rose)) +
        flat(C(32, 40, 6), P.soleilClair) +
        flat(C(88, 40, 6), P.soleilClair) +
        flat(C(44, 82, 4.5), '#fff') +
        flat(C(76, 82, 4.5), '#fff') +
        paint(body, '#5a4472') +
        `<circle cx="57" cy="50" r="2" fill="#fff"/><circle cx="63" cy="50" r="2" fill="#fff"/>`,
    };
  },
  coccinelle: () => {
    const head = C(60, 34, 17);
    const body = C(60, 68, 36);
    return {
      sil: [head, body, D('M54 20L44 8M66 20L76 8')],
      art:
        line('M54 20L44 8M66 20L76 8', 4) +
        `<circle cx="44" cy="8" r="4" fill="${P.encre}"/><circle cx="76" cy="8" r="4" fill="${P.encre}"/>` +
        paint(head, '#4a3a5c') +
        paint(body, P.corail) +
        line('M60 34V104', 4) +
        flat(C(42, 58, 7), P.encre) +
        flat(C(78, 58, 7), P.encre) +
        flat(C(44, 84, 6), P.encre) +
        flat(C(76, 84, 6), P.encre) +
        gloss('M34 60Q36 46 46 40') +
        `<circle cx="53" cy="30" r="3.4" fill="#fff"/><circle cx="67" cy="30" r="3.4" fill="#fff"/><circle cx="53.5" cy="30.5" r="1.7" fill="${P.encre}"/><circle cx="67.5" cy="30.5" r="1.7" fill="${P.encre}"/>`,
    };
  },
  pomme: () => {
    const ap = D('M60 36Q46 26 32 32Q14 42 18 66Q22 96 44 102Q52 104 60 98Q68 104 76 102Q98 96 102 66Q106 42 88 32Q74 26 60 36Z');
    const leaf = D('M62 28Q70 12 88 14Q84 30 62 28Z');
    return {
      sil: [ap, leaf, D('M60 36Q58 22 52 16')],
      art: line('M60 36Q58 22 52 16', 5, P.boisFonce) + paint(leaf, P.menthe) + paint(ap, P.corail) + shade('M88 40Q100 52 96 72Q90 94 70 100Q92 84 88 40Z') + gloss('M30 50Q32 40 42 36', 5) + face(60, 68, 1.2),
    };
  },
  fraise: () => {
    const b = D('M60 106Q28 94 22 62Q20 38 44 38Q54 36 60 42Q66 36 76 38Q100 38 98 62Q92 94 60 106Z');
    const top = D('M34 42Q42 26 52 36Q56 22 60 18Q64 22 68 36Q78 26 86 42Q72 50 60 44Q48 50 34 42Z');
    const seeds = [
      [38, 58], [52, 54], [68, 54], [82, 58], [44, 74], [76, 74], [60, 92], [48, 88], [72, 88],
    ]
      .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3" fill="${P.soleilClair}"/>`)
      .join('');
    return { sil: [b, top], art: paint(b, P.corail) + seeds + paint(top, P.menthe) + gloss('M30 60Q30 50 36 46') + face(60, 70, 1) };
  },
  ballon: () => {
    const b = D('M60 12Q94 12 94 48Q94 76 66 88H54Q26 76 26 48Q26 12 60 12Z');
    const k = D('M53 88H67L63 95H57Z');
    return {
      sil: [b, k, D('M60 95Q48 104 60 110Q68 114 62 116')],
      art: line('M60 95Q48 104 60 110Q68 114 62 116', 3) + paint(k, P.corailFonce) + paint(b, P.corail) + shade('M80 24Q92 34 90 52Q88 72 68 84Q86 60 80 24Z') + gloss('M38 40Q40 26 52 22', 6),
    };
  },
  cerfvolant: () => {
    const kite = D('M60 8L90 46L60 84L30 46Z');
    return {
      sil: [kite, D('M60 84Q46 96 58 104Q70 112 54 116')],
      art:
        line('M60 84Q46 96 58 104Q70 112 54 116', 3) +
        paint(D('M50 92l8 4-8 4zM66 92l-8 4 8 4z'), P.rose) +
        paint(D('M48 104l8 4-8 4zM64 104l-8 4 8 4z'), P.soleil) +
        paint(D('M60 8L60 46H30Z'), P.soleil) +
        paint(D('M60 8L90 46H60Z'), P.corail) +
        paint(D('M30 46H60V84Z'), P.ciel) +
        paint(D('M60 46H90L60 84Z'), P.menthe) +
        gloss('M42 38L56 20'),
    };
  },
  bateau: () => {
    const hull = D('M12 68H108L94 96Q92 100 86 100H34Q28 100 26 96Z');
    const s1 = D('M58 18V68H22Z');
    const s2 = D('M62 26L96 68H62Z');
    return {
      sil: [hull, s1, s2, D('M8 108Q20 100 32 108T56 108T80 108T104 108T114 106')],
      art: line('M8 108Q20 100 32 108T56 108T80 108T104 108', 4, P.ciel) + paint(s1, '#fff') + paint(s2, P.creme) + paint(hull, P.ciel) + gloss('M22 76H60') + face(60, 82, 0.9),
    };
  },
  gland: () => {
    const cap = D('M20 52Q20 24 60 24Q100 24 100 52Q100 58 92 58H28Q20 58 20 52Z');
    const nut = D('M30 58H90Q92 92 60 108Q28 92 30 58Z');
    return {
      sil: [nut, cap, R(55, 10, 10, 18, 5)],
      art:
        paint(R(55, 10, 10, 18, 5), P.boisFonce) +
        paint(nut, '#ecb56c') +
        shade('M80 60H88Q90 88 64 104Q84 84 80 60Z') +
        paint(cap, P.bois) +
        line('M34 34L48 56M50 28L66 56M68 28L82 54M84 36L92 48M30 46L40 32', 3, P.boisFonce) +
        face(60, 78, 1),
    };
  },
  feuille: () => {
    const leaf = D('M60 8Q100 28 100 66Q98 96 60 106Q22 96 20 66Q20 28 60 8Z');
    return {
      sil: [leaf, D('M60 106V116')],
      art:
        line('M60 104V115', 5, P.boisFonce) +
        paint(leaf, '#ff9a4a') +
        shade('M82 22Q98 40 98 66Q96 92 66 104Q90 80 82 22Z', 0.12) +
        line('M60 18V100M60 52L42 38M60 52L78 38M60 74L38 60M60 74L82 60', 3, tint('#ff9a4a', -0.25)) +
        gloss('M32 50Q36 34 48 24'),
    };
  },
  poisson: () => {
    const b = C(54, 60, 34);
    const tail = D('M84 60L106 42Q114 60 106 78Z');
    const f1 = D('M42 30Q54 6 70 30Z');
    const f2 = D('M42 90Q54 114 70 90Z');
    return {
      sil: [b, tail, f1, f2, C(104, 22, 7), C(94, 10, 4)],
      art:
        paint(tail, P.cielFonce) +
        paint(f1, P.cielFonce) +
        paint(f2, P.cielFonce) +
        paint(b, P.ciel) +
        flat(E(54, 74, 22, 12), P.cielClair, 0.8) +
        line('M68 50q5 5 0 10M74 62q5 5 0 10', 3, P.cielFonce) +
        gloss('M30 48Q32 38 42 32') +
        face(44, 58, 1.1) +
        paint(C(104, 22, 6), '#fff') +
        paint(C(94, 10, 3.5), '#fff'),
    };
  },
};
