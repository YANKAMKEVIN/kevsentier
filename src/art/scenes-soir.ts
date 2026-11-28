/** Scènes du soir : nuit étoilée et maison douce en fin de journée. */
import { P, sparkle } from './kit';
import { cloud, cottage, crescentD, flower, glowGrad, grass, pine, rect, shape, skyGrad, trail, tree } from './scene-kit';
import type { SceneArt } from './scenes-jour';

const STARS: readonly [number, number, number][] = [
  [40, 40, 1.6], [92, 96, 2.2], [150, 30, 1.4], [210, 74, 2], [262, 132, 1.3], [300, 36, 2.4], [356, 90, 1.5],
  [410, 24, 1.8], [452, 120, 1.3], [500, 60, 2.2], [548, 150, 1.4], [580, 22, 1.6], [730, 40, 1.8], [770, 120, 1.4],
  [700, 170, 1.3], [30, 150, 1.3], [128, 180, 1.5], [380, 170, 1.2], [470, 186, 1.4], [250, 196, 1.2], [760, 196, 1.2],
];

export function nuit(u: string, path: string): SceneArt {
  const defs =
    skyGrad(`${u}-s`, [
      [0, '#1c1742'],
      [0.55, '#332e6c'],
      [1, '#5a4f98'],
    ]) +
    glowGrad(`${u}-g`, '#fff1b8', 0.45) +
    glowGrad(`${u}-w`, '#ffd56b', 0.7);
  const stars = STARS.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff7d6" opacity="${i % 3 === 0 ? 0.6 : 0.9}"/>`).join('');
  const lamp = (x: number, y: number): string =>
    `<circle cx="${x}" cy="${y - 52}" r="34" fill="url(#${u}-w)"/>` +
    `<rect x="${x - 2.5}" y="${y - 50}" width="5" height="50" rx="2" fill="#241f4a"/>` +
    `<rect x="${x - 8}" y="${y - 62}" width="16" height="16" rx="5" fill="#ffd56b"/><path d="M${x - 10} ${y - 62}H${x + 10}L${x} ${y - 70}Z" fill="#241f4a"/>`;
  const house = (x: number, y: number, s: number): string =>
    `<circle cx="${x}" cy="${y - 20 * s}" r="${40 * s}" fill="url(#${u}-w)"/>` + cottage(x, y, s, '#3a3577', '#2a2556', '#ffd56b');
  const body =
    rect(`url(#${u}-s)`) +
    stars +
    sparkle(120, 60, 7, '#fff3c4') +
    sparkle(440, 70, 6, '#fff3c4') +
    sparkle(540, 110, 4, '#fff3c4') +
    sparkle(250, 40, 5, '#fff3c4') +
    `<circle cx="650" cy="96" r="120" fill="url(#${u}-g)"/>` +
    `<circle cx="650" cy="96" r="62" fill="#fff1b8" opacity=".08"/>` +
    shape(crescentD(650, 96, 44, 22, -14, 38), '#ffefb0') +
    `<circle cx="626" cy="108" r="5" fill="#f1dc92"/><circle cx="640" cy="124" r="3.5" fill="#f1dc92"/>` +
    cloud(520, 160, 0.8, '#7a70c0', 0.45) +
    cloud(160, 210, 0.7, '#7a70c0', 0.35) +
    shape('M0 240Q120 196 270 224T560 214T800 206V420H0Z', '#3f3b82') +
    house(150, 236, 1) +
    house(236, 230, 0.8) +
    house(500, 226, 0.9) +
    pine(320, 236, 0.9, '#2c4c78', '#243f68') +
    pine(560, 224, 0.75, '#2c4c78', '#243f68') +
    pine(60, 240, 0.8, '#2c4c78', '#243f68') +
    shape('M0 286C140 262 270 256 400 268S640 230 800 226V420H0Z', '#2f5072') +
    tree(720, 250, 0.9, '#2f6a74', '#27596a', '#1f3046') +
    shape('M0 352Q400 336 800 346V420H0Z', '#2b4a68') +
    trail(path, '#4f4a94', '#8178c8', '#a9a0e6', '#5f58a8') +
    lamp(200, 278) +
    lamp(560, 258) +
    flower(120, 292, 1, '#b9a9f5', '#ffd56b') +
    flower(660, 228, 1, '#b9a9f5', '#ffd56b') +
    grass(380, 352, '#264561') +
    grass(470, 268, '#264561') +
    `<g fill="#ffe680">` +
    `<circle cx="300" cy="300" r="2.6"/><circle cx="420" cy="232" r="2.2"/><circle cx="640" cy="196" r="2.6"/><circle cx="96" cy="270" r="2.2"/><circle cx="760" cy="300" r="2.4"/>` +
    `</g>` +
    `<g fill="#ffe680" opacity=".25"><circle cx="300" cy="300" r="7"/><circle cx="640" cy="196" r="7"/><circle cx="760" cy="300" r="7"/></g>`;
  return { defs, body };
}

export function maison(u: string, path: string): SceneArt {
  const defs =
    skyGrad(`${u}-s`, [
      [0, '#8d86e8'],
      [0.5, '#ffa3b0'],
      [0.88, '#ffd38c'],
    ]) +
    glowGrad(`${u}-g`, '#fff0b8', 0.85) +
    glowGrad(`${u}-w`, '#ffd56b', 0.6);
  const carrot = (x: number, y: number): string =>
    `<path d="M${x} ${y}l-5 -10M${x} ${y}l0 -12M${x} ${y}l5 -10" stroke="${P.prairieFonce}" stroke-width="3.5" stroke-linecap="round"/><path d="M${x - 5} ${y}H${x + 5}L${x} ${y + 7}Z" fill="${P.corail}"/>`;
  const cabbage = (x: number, y: number): string =>
    `<circle cx="${x}" cy="${y}" r="9" fill="#8fd27a"/><circle cx="${x}" cy="${y + 1}" r="5" fill="#bfe6a8"/>`;
  const row = (y: number, x0: number, x1: number, f: (x: number, y: number) => string, step: number): string => {
    let s = `<rect x="${x0 - 14}" y="${y - 4}" width="${x1 - x0 + 28}" height="12" rx="6" fill="#b97a4f"/>`;
    for (let x = x0; x <= x1; x += step) s += f(x, y);
    return s;
  };
  const picket = (x0: number, x1: number, y: number): string => {
    let d = `M${x0 - 6} ${y - 14}H${x1 + 6}M${x0 - 6} ${y - 4}H${x1 + 6}`;
    let posts = '';
    for (let x = x0; x <= x1; x += 18) posts += `<path d="M${x - 5} ${y}V${y - 22}L${x} ${y - 27}L${x + 5} ${y - 22}V${y}Z" fill="#fff8ec"/>`;
    d = `<path d="${d}" stroke="#fff8ec" stroke-width="4"/>`;
    return d + posts;
  };
  const body =
    rect(`url(#${u}-s)`) +
    `<circle cx="170" cy="236" r="190" fill="url(#${u}-g)"/>` +
    `<circle cx="170" cy="236" r="58" fill="#ffd060"/><circle cx="170" cy="236" r="46" fill="#ffe08a"/>` +
    cloud(400, 92, 1, '#ffe4ea', 0.75) +
    cloud(700, 64, 0.8, '#ffe4ea', 0.65) +
    `<path d="M290 120q6 -6 12 0q6 -6 12 0M324 106q5 -5 10 0q5 -5 10 0" fill="none" stroke="${P.encre}" stroke-width="3" stroke-linecap="round" opacity=".45"/>` +
    shape('M0 236Q130 200 290 226T600 210T800 214V420H0Z', '#d89cc4') +
    pine(40, 248, 0.8, '#8fbf6e', '#76a95c') +
    shape('M0 272Q150 236 330 258T640 236T800 240V420H0Z', '#a6d486') +
    `<rect x="616" y="96" width="20" height="44" rx="3" fill="${P.corailFonce}"/>` +
    `<circle cx="630" cy="78" r="11" fill="#fff" opacity=".7"/><circle cx="644" cy="58" r="14" fill="#fff" opacity=".55"/><circle cx="664" cy="36" r="17" fill="#fff" opacity=".4"/>` +
    `<circle cx="580" cy="186" r="120" fill="url(#${u}-w)"/>` +
    `<rect x="508" y="152" width="148" height="104" rx="10" fill="#fff1dc"/>` +
    `<rect x="508" y="236" width="148" height="20" fill="#f3dcc0"/>` +
    `<path d="M490 160L572 96Q582 88 592 96L674 160Q678 166 670 166H494Q486 166 490 160Z" fill="${P.corail}"/>` +
    `<path d="M494 160H670V168H494Z" fill="${P.corailFonce}"/>` +
    `<circle cx="582" cy="130" r="13" fill="#ffd56b"/><path d="M582 117V143M569 130H595" stroke="#fff1dc" stroke-width="3"/>` +
    `<rect x="522" y="184" width="36" height="34" rx="6" fill="#ffd56b"/><path d="M540 184V218M522 201H558" stroke="#fff1dc" stroke-width="3"/>` +
    `<rect x="518" y="218" width="44" height="9" rx="4" fill="${P.menthe}"/>` +
    `<circle cx="526" cy="216" r="4" fill="${P.rose}"/><circle cx="540" cy="215" r="4" fill="${P.soleil}"/><circle cx="554" cy="216" r="4" fill="${P.rose}"/>` +
    `<path d="M594 256V202Q594 186 612 186Q630 186 630 202V256Z" fill="${P.ciel}"/><circle cx="622" cy="224" r="3" fill="${P.soleil}"/>` +
    `<rect x="640" y="184" width="10" height="34" rx="3" fill="#ffd56b"/>` +
    tree(740, 262, 1.05, '#8fd27a', '#6fb65f') +
    shape('M0 300C150 278 270 272 400 280S640 250 800 252V420H0Z', '#94cf78') +
    picket(70, 340, 262) +
    row(276, 110, 220, carrot, 22) +
    row(276, 250, 330, cabbage, 26) +
    shape('M0 352Q400 336 800 346V420H0Z', '#86c46e') +
    trail(path, '#e9bf8a', '#fde2b8', '#fff3dc', '#d9a874') +
    flower(440, 270, 1.1, P.rose) +
    flower(470, 262, 0.9, P.lilas) +
    flower(690, 296, 1.1, P.soleil, P.corail) +
    grass(380, 350, '#76b45e') +
    grass(600, 320, '#76b45e') +
    sparkle(720, 150, 5, '#fff7d0');
  return { defs, body };
}
