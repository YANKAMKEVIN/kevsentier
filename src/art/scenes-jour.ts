/** Scènes de jour : aube, étude (cabane à savoir) et jardin des jeux. */
import { P, sparkle } from './kit';
import { cloud, flower, glowGrad, grass, pine, rect, shape, skyGrad, trail, tree } from './scene-kit';

export interface SceneArt {
  defs: string;
  body: string;
}

const birds = (x: number, y: number, c: string): string =>
  `<path d="M${x} ${y}q6 -6 12 0q6 -6 12 0M${x + 34} ${y - 14}q5 -5 10 0q5 -5 10 0" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`;

function rays(cx: number, cy: number, n: number, len: number, fill: string, op: number): string {
  let d = '';
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    const b = a + 0.07;
    const c = a - 0.07;
    d += `M${cx} ${cy}L${(cx + Math.cos(b) * len).toFixed(0)} ${(cy + Math.sin(b) * len).toFixed(0)}L${(cx + Math.cos(c) * len).toFixed(0)} ${(cy + Math.sin(c) * len).toFixed(0)}Z`;
  }
  return shape(d, fill, op);
}

export function aube(u: string, path: string): SceneArt {
  const defs =
    skyGrad(`${u}-s`, [
      [0, '#a9b6ff'],
      [0.42, '#ffc0c8'],
      [0.78, '#ffe0a6'],
    ]) + glowGrad(`${u}-g`, '#fff4c8', 0.9);
  const body =
    rect(`url(#${u}-s)`) +
    rays(520, 232, 16, 300, '#fff6d8', 0.2) +
    `<circle cx="520" cy="232" r="180" fill="url(#${u}-g)"/>` +
    `<circle cx="520" cy="232" r="66" fill="#ffd45c"/><circle cx="520" cy="232" r="52" fill="#ffe380"/>` +
    cloud(170, 118, 1.25, '#fff', 0.85) +
    cloud(690, 96, 0.95, '#fff', 0.8) +
    cloud(360, 66, 0.6, '#fff', 0.6) +
    birds(250, 150, P.encre) +
    shape('M0 236Q110 182 250 214T520 206T800 196V420H0Z', '#d9b2e6') +
    shape('M0 258Q150 214 320 244T620 226T800 230V420H0Z', '#b4dc93') +
    tree(90, 262, 0.8, '#8fd27a', '#6fb65f') +
    tree(370, 252, 0.65, '#8fd27a', '#6fb65f') +
    tree(720, 240, 0.9, '#8fd27a', '#6fb65f') +
    pine(760, 244, 0.7, '#7cc46a', '#5aa64c') +
    shape('M0 300C150 268 270 262 400 272S640 214 800 208V420H0Z', '#8fd07a') +
    shape('M0 352Q400 334 800 346V420H0Z', '#7cc46a') +
    trail(path, '#f0c98f', '#ffe7bd', '#fff6df', '#e3b77c') +
    flower(150, 290, 1.2, P.rose) +
    flower(176, 300, 1, P.creme) +
    flower(430, 262, 1.1, P.lilas) +
    flower(600, 330, 1.1, P.corail) +
    flower(640, 220, 1, P.rose) +
    grass(250, 318, '#6fb65f') +
    grass(520, 262, '#6fb65f') +
    grass(700, 296, '#6fb65f') +
    grass(330, 350, '#6fb65f');
  return { defs, body };
}

function pencil(x: number, base: number, h: number, c: string, dark: string): string {
  const top = base - h;
  return (
    `<rect x="${x - 13}" y="${top}" width="26" height="${h}" fill="${c}"/>` +
    `<rect x="${x + 4}" y="${top}" width="9" height="${h}" fill="${dark}" opacity=".45"/>` +
    `<path d="M${x - 13} ${top}L${x} ${top - 34}L${x + 13} ${top}Z" fill="#f6d3a2"/>` +
    `<path d="M${x - 4.5} ${top - 22}L${x} ${top - 34}L${x + 4.5} ${top - 22}Z" fill="${dark}"/>` +
    `<rect x="${x - 13}" y="${base - 18}" width="26" height="7" fill="#d9d3ea"/>`
  );
}

export function etude(u: string, path: string): SceneArt {
  const defs =
    skyGrad(`${u}-s`, [
      [0, '#78c4ff'],
      [0.6, '#cdeeff'],
      [1, '#fff4d6'],
    ]) + glowGrad(`${u}-g`, '#fff7cf', 0.85);
  const shelf = (y: number): string =>
    `<rect x="548" y="${y}" width="6" height="16" fill="${P.corail}"/><rect x="555" y="${y + 3}" width="5" height="13" fill="${P.ciel}"/><rect x="561" y="${y}" width="6" height="16" fill="${P.soleil}"/><rect x="568" y="${y + 2}" width="5" height="14" fill="${P.menthe}"/><rect x="574" y="${y + 4}" width="6" height="12" fill="${P.lilas}"/><rect x="546" y="${y + 16}" width="36" height="3" fill="${P.boisFonce}"/>`;
  const body =
    rect(`url(#${u}-s)`) +
    `<circle cx="120" cy="84" r="110" fill="url(#${u}-g)"/><circle cx="120" cy="84" r="34" fill="#ffd45c"/>` +
    cloud(300, 72, 0.9, '#fff', 0.9) +
    cloud(760, 60, 0.75, '#fff', 0.8) +
    `<path d="M196 132Q250 96 300 120" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round"/>` +
    `<path d="M300 112L346 104L316 128Z" fill="#fff"/><path d="M300 112L316 128L318 116Z" fill="#d9d3ea"/>` +
    shape('M0 232Q140 196 300 222T620 214T800 206V420H0Z', '#bfe6a8') +
    tree(40, 248, 0.8, '#9fdc86', '#7cc46a') +
    pencil(108, 286, 116, P.soleil, P.soleilFonce) +
    pencil(150, 290, 84, P.corail, P.corailFonce) +
    pencil(192, 284, 132, P.ciel, P.cielFonce) +
    shape('M0 290C130 266 260 262 380 272S620 238 800 236V420H0Z', '#94d47e') +
    `<path d="M586 300Q594 220 590 130H612Q608 220 620 300Z" fill="${P.boisFonce}"/>` +
    `<path d="M598 200Q560 170 532 176M606 180Q650 160 672 168" fill="none" stroke="${P.boisFonce}" stroke-width="10" stroke-linecap="round"/>` +
    `<circle cx="600" cy="92" r="86" fill="#5fb85a"/><circle cx="520" cy="128" r="50" fill="#5fb85a"/><circle cx="684" cy="122" r="54" fill="#5fb85a"/>` +
    `<circle cx="590" cy="78" r="70" fill="#7cc46a"/><circle cx="534" cy="112" r="38" fill="#7cc46a"/><circle cx="672" cy="108" r="42" fill="#7cc46a"/>` +
    `<circle cx="560" cy="48" r="18" fill="#fff" opacity=".18"/>` +
    `<rect x="516" y="194" width="168" height="10" rx="5" fill="${P.bois}"/>` +
    `<rect x="534" y="126" width="132" height="70" rx="6" fill="#fff1dc"/>` +
    `<path d="M520 132L592 82Q600 76 608 82L680 132Z" fill="${P.corail}"/>` +
    `<path d="M520 132H680V138H520Z" fill="${P.corailFonce}"/>` +
    `<rect x="542" y="140" width="44" height="46" rx="5" fill="#fff8ec"/>` +
    shelf(142) +
    shelf(164) +
    `<rect x="600" y="148" width="26" height="48" rx="13" fill="${P.ciel}"/><circle cx="620" cy="174" r="2.5" fill="${P.soleil}"/>` +
    `<circle cx="648" cy="156" r="10" fill="${P.soleilClair}"/>` +
    `<path d="M640 204V276M664 204V276M640 222H664M640 242H664M640 262H664" fill="none" stroke="${P.boisFonce}" stroke-width="5" stroke-linecap="round"/>` +
    shape('M0 352Q400 336 800 346V420H0Z', '#7cc46a') +
    trail(path, '#e9c58f', '#fbe4bb', '#fff5df', '#d9ad74') +
    `<g transform="translate(84 30)"><rect x="360" y="246" width="56" height="12" rx="3" fill="${P.lilas}"/><rect x="364" y="234" width="48" height="12" rx="3" fill="${P.menthe}"/><rect x="358" y="222" width="52" height="12" rx="3" fill="${P.corail}"/>` +
    `<path d="M366 228H402M370 240H404M366 252H408" stroke="#fff" stroke-width="2" opacity=".6"/></g>` +
    flower(244, 266, 1.1, P.rose) +
    flower(470, 266, 1, P.soleil, P.corail) +
    flower(720, 290, 1.1, P.lilas) +
    grass(300, 352, '#6fb65f') +
    grass(560, 314, '#6fb65f') +
    sparkle(470, 176, 7, '#fff') +
    sparkle(250, 190, 5, '#fff');
  return { defs, body };
}

function swing(x: number, top: number, len: number, ang: number): string {
  return (
    `<g transform="rotate(${ang} ${x} ${top})">` +
    `<path d="M${x - 12} ${top}V${top + len}M${x + 12} ${top}V${top + len}" stroke="#7a6a86" stroke-width="3"/>` +
    `<rect x="${x - 17}" y="${top + len - 3}" width="34" height="9" rx="4.5" fill="${P.soleil}"/>` +
    `</g>`
  );
}

export function jardin(u: string, path: string): SceneArt {
  const defs =
    skyGrad(`${u}-s`, [
      [0, '#4fb0ff'],
      [0.65, '#aee0ff'],
      [1, '#eaf8ff'],
    ]) + glowGrad(`${u}-g`, '#fff3b0', 0.8);
  const body =
    rect(`url(#${u}-s)`) +
    `<circle cx="690" cy="74" r="120" fill="url(#${u}-g)"/>` +
    rays(690, 74, 12, 92, '#ffe27a', 0.5) +
    `<circle cx="690" cy="74" r="40" fill="#ffd34f"/><circle cx="690" cy="74" r="30" fill="#ffe27a"/>` +
    cloud(140, 92, 1.1) +
    cloud(470, 64, 0.85) +
    `<path d="M236 150Q250 190 230 220Q216 246 238 270" fill="none" stroke="#fff" stroke-width="2.5"/>` +
    `<path d="M236 104L262 132L236 160L210 132Z" fill="${P.corail}"/><path d="M236 104L262 132H210Z" fill="${P.soleil}"/>` +
    `<path d="M236 160l-8 14 12 -4z M232 186l-10 10 13 -2z" fill="${P.lilas}"/>` +
    shape('M0 230Q130 196 280 220T580 212T800 210V420H0Z', '#aee39a') +
    tree(56, 260, 0.9, '#8fd27a', '#6fb65f') +
    tree(770, 246, 1, '#8fd27a', '#6fb65f') +
    pine(470, 228, 0.6, '#7cc46a', '#5aa64c') +
    shape('M0 286C140 262 260 256 400 266S640 236 800 236V420H0Z', '#90d27b') +
    `<path d="M250 276L282 152M372 276L340 152M246 152H376" fill="none" stroke="${P.corail}" stroke-width="9" stroke-linecap="round"/>` +
    swing(288, 152, 82, 0) +
    swing(334, 152, 82, -16) +
    `<path d="M560 252L576 150M592 252L606 150M564 228H596M568 204H600M572 180H604" fill="none" stroke="${P.ciel}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M576 150H606Q620 150 628 164L672 232Q680 246 700 246V258Q672 260 660 240L616 172Q610 164 600 164H574Z" fill="${P.soleil}"/>` +
    `<path d="M612 162L660 238" stroke="${P.soleilClair}" stroke-width="4" stroke-linecap="round"/>` +
    shape('M0 352Q400 336 800 346V420H0Z', '#7cc46a') +
    trail(path, '#e9c58f', '#fde6bd', '#fff6e0', '#d9ad74') +
    `<path d="M430 214H500L494 236H436Z" fill="#f6d79c"/><rect x="426" y="208" width="78" height="10" rx="5" fill="${P.bois}"/>` +
    `<path d="M448 206L452 194H462L466 206Z" fill="${P.ciel}"/>` +
    flower(160, 292, 1.2, P.rose) +
    flower(186, 300, 1, P.soleil, P.corail) +
    flower(520, 270, 1.1, P.lilas) +
    flower(720, 300, 1.2, P.corail) +
    grass(100, 330, '#6fb65f') +
    grass(410, 350, '#6fb65f') +
    grass(640, 300, '#6fb65f') +
    birds(380, 120, P.encre);
  return { defs, body };
}
