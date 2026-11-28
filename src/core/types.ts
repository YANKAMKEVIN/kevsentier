import type { ColorId, CompanionId, IconId, SceneId, StickerId } from './catalog';

/** Jour local au format AAAA-MM-JJ (après application de l'heure de bascule). */
export type DayKey = string;

export interface Child {
  id: string;
  name: string;
  companion: CompanionId;
  color: ColorId;
  createdAt: number;
}

export interface Task {
  id: string;
  label: string;
  icon: IconId;
  /** Durée du minuteur visuel en minutes ; 0 = pas de minuteur. */
  minutes: number;
}

export interface Routine {
  id: string;
  title: string;
  scene: SceneId;
  childIds: string[];
  /** Index 0 = lundi … 6 = dimanche. */
  days: boolean[];
  /** Heure indicative « HH:MM » (sert au tri et à la mise en avant). */
  time: string;
  tasks: Task[];
  starsPerTask: number;
  bonusStars: number;
}

export interface Reward {
  id: string;
  title: string;
  icon: IconId;
  cost: number;
}

export type RequestStatus = 'en_attente' | 'acceptee' | 'refusee';

export interface RewardRequest {
  id: string;
  rewardId: string;
  /** Copie du titre et du coût au moment de la demande (la récompense peut changer). */
  title: string;
  icon: IconId;
  cost: number;
  childId: string;
  at: number;
  status: RequestStatus;
  decidedAt?: number;
}

export interface RoutineLog {
  /** taskId -> horodatage de validation. */
  done: Record<string, number>;
  completedAt?: number;
  sticker?: StickerId;
}

export type StarReason = 'tache' | 'bonus' | 'annulation' | 'recompense' | 'remboursement' | 'ajustement';

export interface StarEntry {
  childId: string;
  delta: number;
  at: number;
  reason: StarReason;
  note: string;
}

export interface ParentLock {
  salt: string;
  hash: string;
}

export interface Settings {
  sound: boolean;
  reduceMotion: boolean;
  /** Lecture à voix haute des consignes (enfants qui ne lisent pas encore). */
  voice: boolean;
  /** Avant cette heure, on est encore « la veille » (couchers tardifs). */
  dayStartHour: number;
}

export interface Family {
  children: Child[];
  routines: Routine[];
  rewards: Reward[];
  requests: RewardRequest[];
  /** logs[jour][enfant][routine] */
  logs: Record<DayKey, Record<string, Record<string, RoutineLog>>>;
  stars: Record<string, number>;
  history: StarEntry[];
  /** stickers[enfant][sticker] = nombre d'exemplaires */
  stickers: Record<string, Partial<Record<StickerId, number>>>;
  lock: ParentLock | null;
  settings: Settings;
  /** Compteur pour des identifiants courts et stables. */
  seq: number;
}

/** Événements produits par les actions, consommés par l'interface (sons, animations). */
export type AppEvent =
  | { type: 'tache_faite'; childId: string; routineId: string; taskId: string; stars: number }
  | { type: 'tache_annulee'; childId: string; routineId: string; taskId: string }
  | { type: 'routine_terminee'; childId: string; routineId: string; bonus: number; sticker: StickerId; nouveau: boolean }
  | { type: 'album_complet'; childId: string }
  | { type: 'demande_envoyee'; childId: string; requestId: string }
  | { type: 'refus'; raison: string };
