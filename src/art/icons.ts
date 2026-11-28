/**
 * Icônes d'objets et de gestes du quotidien, style « autocollant plat ».
 * viewBox 0 0 64 64, lisibles à 40 px : l'icône remplace le mot.
 */
import type { IconId } from '../core/catalog';
import { svgDoc } from './kit';
import { ICONS_MAISON } from './icons-maison';
import { ICONS_MATIN } from './icons-matin';
import { ICONS_SOIR } from './icons-soir';

/** Dessins disponibles, par identifiant (exposé pour les tests de couverture). */
export const ICON_ART: Partial<Record<IconId, () => string>> = { ...ICONS_MATIN, ...ICONS_SOIR, ...ICONS_MAISON };

export function iconSvg(id: IconId): string {
  const draw = ICON_ART[id] ?? ICON_ART.etoile;
  return svgDoc('0 0 64 64', draw ? draw() : '');
}
