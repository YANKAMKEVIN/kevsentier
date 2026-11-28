/**
 * Catalogue figé des identifiants visuels de l'appli.
 * Les données (sauvegardes) ne référencent que ces identifiants : la couche
 * art/ fournit un dessin SVG pour chacun, et les tests vérifient la couverture.
 */

export const COMPANIONS = [
  { id: 'renard', name: 'Filou', species: 'renard', color: '#f08a4b' },
  { id: 'ourson', name: 'Câlin', species: 'ourson', color: '#b07a52' },
  { id: 'chouette', name: 'Plume', species: 'chouette', color: '#8f7ad8' },
  { id: 'lapin', name: 'Pompon', species: 'lapin', color: '#f2a7c3' },
  { id: 'tortue', name: 'Tic-Tac', species: 'tortue', color: '#5bbf8a' },
  { id: 'dragon', name: 'Braise', species: 'petit dragon', color: '#4fb3e8' },
] as const;
export type CompanionId = (typeof COMPANIONS)[number]['id'];
export const COMPANION_IDS: readonly CompanionId[] = COMPANIONS.map((c) => c.id);
export type Mood = 'content' | 'bravo' | 'dodo';

export const SCENES = [
  { id: 'aube', label: 'Lever de soleil' },
  { id: 'nuit', label: 'Nuit étoilée' },
  { id: 'etude', label: 'Cabane à savoir' },
  { id: 'maison', label: 'Maison douce' },
  { id: 'jardin', label: 'Jardin des jeux' },
] as const;
export type SceneId = (typeof SCENES)[number]['id'];
export const SCENE_IDS: readonly SceneId[] = SCENES.map((s) => s.id);

export const ICONS = [
  // Matin
  { id: 'reveil', label: 'Réveil' },
  { id: 'etirement', label: "S'étirer" },
  { id: 'toilettes', label: 'Toilettes' },
  { id: 'visage', label: 'Se laver le visage' },
  { id: 'mains', label: 'Se laver les mains' },
  { id: 'habits', label: "S'habiller" },
  { id: 'petitdej', label: 'Petit-déjeuner' },
  { id: 'dents', label: 'Brosse à dents' },
  { id: 'coiffer', label: 'Se coiffer' },
  { id: 'cartable', label: 'Cartable' },
  { id: 'chaussures', label: 'Chaussures' },
  { id: 'manteau', label: 'Manteau' },
  { id: 'eau', label: "Boire de l'eau" },
  // Soir
  { id: 'jouets', label: 'Ranger les jouets' },
  { id: 'bain', label: 'Bain' },
  { id: 'pyjama', label: 'Pyjama' },
  { id: 'histoire', label: 'Histoire' },
  { id: 'dodo', label: 'Dodo' },
  { id: 'calin', label: 'Câlin' },
  // Devoirs
  { id: 'gouter', label: 'Goûter' },
  { id: 'devoirs', label: 'Devoirs' },
  { id: 'lecture', label: 'Lecture' },
  { id: 'dessin', label: 'Dessin' },
  { id: 'musique', label: 'Musique' },
  // Maison
  { id: 'table', label: 'Mettre la table' },
  { id: 'debarrasser', label: 'Débarrasser' },
  { id: 'animal', label: "Nourrir l'animal" },
  { id: 'plantes', label: 'Arroser les plantes' },
  { id: 'lit', label: 'Faire son lit' },
  { id: 'linge', label: 'Linge au panier' },
  { id: 'cuisine', label: 'Cuisiner' },
  // Activités et récompenses
  { id: 'sport', label: 'Sport' },
  { id: 'velo', label: 'Vélo' },
  { id: 'parc', label: 'Parc' },
  { id: 'ecran', label: 'Écran' },
  { id: 'film', label: 'Film' },
  { id: 'jeu', label: 'Jeu de société' },
  { id: 'glace', label: 'Glace' },
  { id: 'dessert', label: 'Dessert' },
  { id: 'cadeau', label: 'Surprise' },
  { id: 'etoile', label: 'Étoile' },
] as const;
export type IconId = (typeof ICONS)[number]['id'];
export const ICON_IDS: readonly IconId[] = ICONS.map((i) => i.id);

export type Rarity = 'commun' | 'rare' | 'brillant';
export const STICKERS = [
  { id: 'soleil', name: 'Soleil rieur', rarity: 'commun' },
  { id: 'nuage', name: 'Nuage doudou', rarity: 'commun' },
  { id: 'arcenciel', name: 'Arc-en-ciel', rarity: 'commun' },
  { id: 'fleur', name: 'Fleur des champs', rarity: 'commun' },
  { id: 'champignon', name: 'Champignon', rarity: 'commun' },
  { id: 'escargot', name: 'Escargot voyageur', rarity: 'commun' },
  { id: 'papillon', name: 'Papillon', rarity: 'commun' },
  { id: 'coccinelle', name: 'Coccinelle', rarity: 'commun' },
  { id: 'pomme', name: 'Pomme croquante', rarity: 'commun' },
  { id: 'fraise', name: 'Fraise', rarity: 'commun' },
  { id: 'ballon', name: 'Ballon rouge', rarity: 'commun' },
  { id: 'cerfvolant', name: 'Cerf-volant', rarity: 'commun' },
  { id: 'bateau', name: 'Bateau en papier', rarity: 'commun' },
  { id: 'gland', name: 'Gland', rarity: 'commun' },
  { id: 'feuille', name: "Feuille d'automne", rarity: 'commun' },
  { id: 'poisson', name: 'Poisson-lune', rarity: 'commun' },
  { id: 'baleine', name: 'Baleine', rarity: 'rare' },
  { id: 'fusee', name: 'Fusée', rarity: 'rare' },
  { id: 'montgolfiere', name: 'Montgolfière', rarity: 'rare' },
  { id: 'chateau', name: 'Château de sable', rarity: 'rare' },
  { id: 'licorne', name: 'Licorne', rarity: 'rare' },
  { id: 'phare', name: 'Phare', rarity: 'rare' },
  { id: 'planete', name: 'Planète à anneaux', rarity: 'rare' },
  { id: 'cactus', name: 'Cactus fier', rarity: 'rare' },
  { id: 'couronne', name: 'Couronne', rarity: 'brillant' },
  { id: 'comete', name: 'Comète', rarity: 'brillant' },
  { id: 'tresor', name: 'Coffre au trésor', rarity: 'brillant' },
  { id: 'cristal', name: 'Cristal magique', rarity: 'brillant' },
  { id: 'lune', name: 'Lune dorée', rarity: 'brillant' },
  { id: 'trophee', name: 'Trophée', rarity: 'brillant' },
] as const satisfies readonly { id: string; name: string; rarity: Rarity }[];
export type StickerId = (typeof STICKERS)[number]['id'];
export const STICKER_IDS: readonly StickerId[] = STICKERS.map((s) => s.id);

export const CHILD_COLORS = [
  { id: 'corail', hex: '#ff7a6b' },
  { id: 'soleil', hex: '#ffc23d' },
  { id: 'menthe', hex: '#3ec99a' },
  { id: 'ciel', hex: '#4aa8ff' },
  { id: 'lilas', hex: '#a78bfa' },
  { id: 'rose', hex: '#ff8fc4' },
] as const;
export type ColorId = (typeof CHILD_COLORS)[number]['id'];
export const COLOR_IDS: readonly ColorId[] = CHILD_COLORS.map((c) => c.id);

export function colorHex(id: ColorId): string {
  return CHILD_COLORS.find((c) => c.id === id)?.hex ?? '#4aa8ff';
}
export function iconLabel(id: IconId): string {
  return ICONS.find((i) => i.id === id)?.label ?? id;
}
export function isOneOf<T extends string>(list: readonly T[], v: unknown): v is T {
  return typeof v === 'string' && (list as readonly string[]).includes(v);
}
