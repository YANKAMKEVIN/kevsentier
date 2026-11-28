import type { IconId, SceneId } from './catalog';

export interface TaskTemplate {
  label: string;
  icon: IconId;
  minutes: number;
}

export interface RoutineTemplate {
  key: string;
  title: string;
  scene: SceneId;
  time: string;
  days: boolean[];
  pitch: string;
  tasks: TaskTemplate[];
}

const SEMAINE = [true, true, true, true, true, false, false];
const TOUS = [true, true, true, true, true, true, true];
const ECOLE = [true, true, false, true, true, false, false];

export const ROUTINE_TEMPLATES: readonly RoutineTemplate[] = [
  {
    key: 'matin',
    title: 'Le matin',
    scene: 'aube',
    time: '07:15',
    days: SEMAINE,
    pitch: 'Se préparer pour l’école sans courir.',
    tasks: [
      { label: 'Je m’étire', icon: 'etirement', minutes: 0 },
      { label: 'Je vais aux toilettes', icon: 'toilettes', minutes: 0 },
      { label: 'Je me lave le visage', icon: 'visage', minutes: 0 },
      { label: 'Je m’habille', icon: 'habits', minutes: 0 },
      { label: 'Je prends mon petit-déjeuner', icon: 'petitdej', minutes: 0 },
      { label: 'Je me brosse les dents', icon: 'dents', minutes: 2 },
      { label: 'Je me coiffe', icon: 'coiffer', minutes: 0 },
      { label: 'Je mets mes chaussures', icon: 'chaussures', minutes: 0 },
    ],
  },
  {
    key: 'soir',
    title: 'Le soir',
    scene: 'nuit',
    time: '19:30',
    days: TOUS,
    pitch: 'Un coucher doux et sans négociation.',
    tasks: [
      { label: 'Je range mes jouets', icon: 'jouets', minutes: 5 },
      { label: 'Je prends mon bain', icon: 'bain', minutes: 0 },
      { label: 'Je mets mon pyjama', icon: 'pyjama', minutes: 0 },
      { label: 'Je me brosse les dents', icon: 'dents', minutes: 2 },
      { label: 'Je prépare mes habits', icon: 'habits', minutes: 0 },
      { label: 'On lit une histoire', icon: 'histoire', minutes: 0 },
      { label: 'Câlin et dodo', icon: 'dodo', minutes: 0 },
    ],
  },
  {
    key: 'devoirs',
    title: 'Après l’école',
    scene: 'etude',
    time: '16:45',
    days: ECOLE,
    pitch: 'Goûter, devoirs, lecture : dans l’ordre.',
    tasks: [
      { label: 'Je me lave les mains', icon: 'mains', minutes: 0 },
      { label: 'Je goûte', icon: 'gouter', minutes: 0 },
      { label: 'Je fais mes devoirs', icon: 'devoirs', minutes: 20 },
      { label: 'Je lis un peu', icon: 'lecture', minutes: 15 },
      { label: 'Je prépare mon cartable', icon: 'cartable', minutes: 0 },
    ],
  },
  {
    key: 'maison',
    title: 'Coup de main',
    scene: 'maison',
    time: '18:30',
    days: TOUS,
    pitch: 'Participer à la vie de la maison.',
    tasks: [
      { label: 'Je fais mon lit', icon: 'lit', minutes: 0 },
      { label: 'Je mets la table', icon: 'table', minutes: 0 },
      { label: 'Je débarrasse mon assiette', icon: 'debarrasser', minutes: 0 },
      { label: 'Linge sale au panier', icon: 'linge', minutes: 0 },
    ],
  },
  {
    key: 'weekend',
    title: 'Matin du week-end',
    scene: 'jardin',
    time: '09:00',
    days: [false, false, false, false, false, true, true],
    pitch: 'Un rythme plus léger les jours sans école.',
    tasks: [
      { label: 'Je m’habille', icon: 'habits', minutes: 0 },
      { label: 'Je me brosse les dents', icon: 'dents', minutes: 2 },
      { label: 'Je fais mon lit', icon: 'lit', minutes: 0 },
      { label: 'Je bouge dehors', icon: 'parc', minutes: 0 },
    ],
  },
];

export const REWARD_TEMPLATES: readonly { title: string; icon: IconId; cost: number }[] = [
  { title: 'Choisir le dessert', icon: 'dessert', cost: 15 },
  { title: '15 min de dessin animé', icon: 'film', cost: 20 },
  { title: 'Une partie de jeu avec papa ou maman', icon: 'jeu', cost: 25 },
  { title: 'Sortie au parc', icon: 'parc', cost: 40 },
  { title: 'Une glace', icon: 'glace', cost: 50 },
  { title: 'Petite surprise', icon: 'cadeau', cost: 100 },
];
