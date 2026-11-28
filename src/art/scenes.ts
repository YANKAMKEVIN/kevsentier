/**
 * Paysages des routines (viewBox 0 0 800 420), en plusieurs plans, avec un
 * sentier sinueux de x≈60 à x≈740. Le bas (y > 360) reste calme pour l'UI.
 */
import type { SceneId } from '../core/catalog';
import { svgDoc, uid } from './kit';
import { aube, etude, jardin, type SceneArt } from './scenes-jour';
import { maison, nuit } from './scenes-soir';

/** Ligne médiane exacte du sentier de chaque scène (pour getPointAtLength). */
const PATHS: Record<SceneId, string> = {
  aube: 'M60 330C150 330 186 270 276 270S396 320 476 304S606 240 686 244S726 248 740 248',
  nuit: 'M60 322C140 322 176 262 262 264S404 326 500 308S626 240 740 244',
  etude: 'M60 336C170 336 196 282 292 286S424 330 520 304S646 254 740 258',
  maison: 'M60 336C170 336 230 316 320 316S450 300 530 282S660 258 740 262',
  jardin: 'M60 332C140 332 190 278 280 278S384 322 484 314S620 256 740 262',
};

const DRAW: Record<SceneId, (u: string, path: string) => SceneArt> = { aube, nuit, etude, maison, jardin };

export function scenePathD(id: SceneId): string {
  return PATHS[id];
}

export function sceneSvg(id: SceneId): string {
  const u = uid();
  const { defs, body } = DRAW[id](u, PATHS[id]);
  return svgDoc('0 0 800 420', body, defs);
}
