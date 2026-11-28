import { STICKERS, type ColorId, type CompanionId, type StickerId } from './catalog';
import { addDays } from './dates';
import {
  HISTORY_CAP, LOG_RETENTION_DAYS, MAX_TASKS, addChild, addDefaultRewards, cleanName, nextId, routineFromTemplate, templateByKey,
} from './family';
import { ensureLog, logOf } from './progress';
import { drawSticker } from './stickers';
import { sanitizeRoutine, sanitizeReward } from './validate';
import type { AppEvent, DayKey, Family, ParentLock, Reward, Routine, Settings, StarReason } from './types';

export type Action =
  | { type: 'enfant/ajouter'; name: string; companion: CompanionId; color: ColorId; now: number; templates?: string[] }
  | { type: 'enfant/modifier'; childId: string; name?: string; companion?: CompanionId; color?: ColorId }
  | { type: 'enfant/supprimer'; childId: string }
  | { type: 'routine/modele'; key: string; childIds: string[] }
  | { type: 'routine/enregistrer'; routine: Routine }
  | { type: 'routine/supprimer'; routineId: string }
  | { type: 'routine/dupliquer'; routineId: string }
  | { type: 'routine/recommencer'; day: DayKey; childId: string; routineId: string }
  | { type: 'tache/basculer'; day: DayKey; childId: string; routineId: string; taskId: string; now: number }
  | { type: 'recompense/enregistrer'; reward: Reward }
  | { type: 'recompense/supprimer'; rewardId: string }
  | { type: 'recompense/defaut' }
  | { type: 'recompense/demander'; childId: string; rewardId: string; now: number }
  | { type: 'demande/decider'; requestId: string; accept: boolean; now: number }
  | { type: 'etoiles/ajuster'; childId: string; delta: number; note: string; now: number }
  | { type: 'reglages/modifier'; patch: Partial<Settings> }
  | { type: 'verrou/definir'; lock: ParentLock | null }
  | { type: 'entretien'; today: DayKey };

export interface Result {
  family: Family;
  events: AppEvent[];
}

export function apply(prev: Family, action: Action): Result {
  const f = structuredClone(prev);
  const events: AppEvent[] = [];
  reduce(f, action, events);
  return { family: f, events };
}

function credit(f: Family, childId: string, delta: number, reason: StarReason, note: string, at: number): void {
  if (delta === 0) return;
  f.stars[childId] = Math.max(0, (f.stars[childId] ?? 0) + delta);
  f.history.push({ childId, delta, at, reason, note });
  if (f.history.length > HISTORY_CAP) f.history.splice(0, f.history.length - HISTORY_CAP);
}

function reduce(f: Family, a: Action, ev: AppEvent[]): void {
  switch (a.type) {
    case 'enfant/ajouter': {
      const child = addChild(f, a.name, a.companion, a.color, a.now);
      for (const key of a.templates ?? []) {
        const t = templateByKey(key);
        if (!t) continue;
        const existing = f.routines.find((r) => r.title === t.title && r.scene === t.scene);
        if (existing) existing.childIds.push(child.id);
        else f.routines.push(routineFromTemplate(f, t, [child.id]));
      }
      return;
    }
    case 'enfant/modifier': {
      const c = f.children.find((x) => x.id === a.childId);
      if (!c) return;
      if (a.name !== undefined) c.name = cleanName(a.name, c.name);
      if (a.companion) c.companion = a.companion;
      if (a.color) c.color = a.color;
      return;
    }
    case 'enfant/supprimer': {
      f.children = f.children.filter((c) => c.id !== a.childId);
      for (const r of f.routines) r.childIds = r.childIds.filter((id) => id !== a.childId);
      delete f.stars[a.childId];
      delete f.stickers[a.childId];
      f.requests = f.requests.filter((r) => r.childId !== a.childId);
      f.history = f.history.filter((h) => h.childId !== a.childId);
      for (const day in f.logs) delete f.logs[day]![a.childId];
      return;
    }
    case 'routine/modele': {
      const t = templateByKey(a.key);
      if (t) f.routines.push(routineFromTemplate(f, t, a.childIds.filter((id) => f.children.some((c) => c.id === id))));
      return;
    }
    case 'routine/enregistrer': {
      const childIds = new Set(f.children.map((c) => c.id));
      const clean = sanitizeRoutine(a.routine, childIds);
      if (!clean) return ev.push({ type: 'refus', raison: 'Routine invalide' }), undefined;
      if (!clean.id) clean.id = nextId(f, 'r');
      for (const t of clean.tasks) if (!t.id) t.id = nextId(f, 't');
      clean.tasks = clean.tasks.slice(0, MAX_TASKS);
      const i = f.routines.findIndex((r) => r.id === clean.id);
      if (i >= 0) f.routines[i] = clean;
      else f.routines.push(clean);
      return;
    }
    case 'routine/supprimer':
      f.routines = f.routines.filter((r) => r.id !== a.routineId);
      return;
    case 'routine/dupliquer': {
      const src = f.routines.find((r) => r.id === a.routineId);
      if (!src) return;
      const copy: Routine = structuredClone(src);
      copy.id = nextId(f, 'r');
      copy.title = cleanName(`${src.title} (copie)`, src.title, 30);
      copy.tasks = copy.tasks.map((t) => ({ ...t, id: nextId(f, 't') }));
      f.routines.push(copy);
      return;
    }
    case 'routine/recommencer': {
      const log = logOf(f, a.day, a.childId, a.routineId);
      if (log && !log.completedAt) log.done = {};
      return;
    }
    case 'tache/basculer':
      return toggleTask(f, a, ev);
    case 'recompense/enregistrer': {
      const clean = sanitizeReward(a.reward);
      if (!clean) return;
      if (!clean.id) clean.id = nextId(f, 'k');
      const i = f.rewards.findIndex((r) => r.id === clean.id);
      if (i >= 0) f.rewards[i] = clean;
      else f.rewards.push(clean);
      return;
    }
    case 'recompense/defaut':
      if (f.rewards.length === 0) addDefaultRewards(f);
      return;
    case 'recompense/supprimer':
      f.rewards = f.rewards.filter((r) => r.id !== a.rewardId);
      return;
    case 'recompense/demander': {
      const reward = f.rewards.find((r) => r.id === a.rewardId);
      if (!reward || !f.children.some((c) => c.id === a.childId)) return;
      if ((f.stars[a.childId] ?? 0) < reward.cost) return ev.push({ type: 'refus', raison: 'Pas encore assez d’étoiles' }), undefined;
      const id = nextId(f, 'd');
      f.requests.push({ id, rewardId: reward.id, title: reward.title, icon: reward.icon, cost: reward.cost, childId: a.childId, at: a.now, status: 'en_attente' });
      credit(f, a.childId, -reward.cost, 'recompense', reward.title, a.now);
      ev.push({ type: 'demande_envoyee', childId: a.childId, requestId: id });
      return;
    }
    case 'demande/decider': {
      const req = f.requests.find((r) => r.id === a.requestId);
      if (!req || req.status !== 'en_attente') return;
      req.status = a.accept ? 'acceptee' : 'refusee';
      req.decidedAt = a.now;
      if (!a.accept) credit(f, req.childId, req.cost, 'remboursement', req.title, a.now);
      return;
    }
    case 'etoiles/ajuster': {
      if (!f.children.some((c) => c.id === a.childId) || !Number.isFinite(a.delta)) return;
      const delta = Math.max(-999, Math.min(999, Math.round(a.delta)));
      credit(f, a.childId, delta, 'ajustement', a.note.slice(0, 60), a.now);
      return;
    }
    case 'reglages/modifier': {
      const p = a.patch;
      if (typeof p.sound === 'boolean') f.settings.sound = p.sound;
      if (typeof p.reduceMotion === 'boolean') f.settings.reduceMotion = p.reduceMotion;
      if (typeof p.voice === 'boolean') f.settings.voice = p.voice;
      if (typeof p.dayStartHour === 'number' && p.dayStartHour >= 0 && p.dayStartHour <= 6) f.settings.dayStartHour = Math.round(p.dayStartHour);
      return;
    }
    case 'verrou/definir':
      f.lock = a.lock;
      return;
    case 'entretien':
      return prune(f, a.today);
  }
}

function toggleTask(f: Family, a: Extract<Action, { type: 'tache/basculer' }>, ev: AppEvent[]): void {
  const routine = f.routines.find((r) => r.id === a.routineId);
  if (!routine || !routine.childIds.includes(a.childId) || !routine.tasks.some((t) => t.id === a.taskId)) return;
  const log = ensureLog(f, a.day, a.childId, a.routineId);
  // Une routine terminée est figée : les étoiles et l'autocollant sont acquis.
  if (log.completedAt) return;
  const label = routine.tasks.find((t) => t.id === a.taskId)?.label ?? '';
  if (log.done[a.taskId] !== undefined) {
    delete log.done[a.taskId];
    credit(f, a.childId, -routine.starsPerTask, 'annulation', label, a.now);
    ev.push({ type: 'tache_annulee', childId: a.childId, routineId: routine.id, taskId: a.taskId });
    return;
  }
  log.done[a.taskId] = a.now;
  credit(f, a.childId, routine.starsPerTask, 'tache', label, a.now);
  ev.push({ type: 'tache_faite', childId: a.childId, routineId: routine.id, taskId: a.taskId, stars: routine.starsPerTask });
  if (!routine.tasks.every((t) => log.done[t.id] !== undefined)) return;

  log.completedAt = a.now;
  credit(f, a.childId, routine.bonusStars, 'bonus', routine.title, a.now);
  const owned = (f.stickers[a.childId] ??= {});
  const sticker: StickerId = drawSticker(owned, `${a.day}|${a.childId}|${routine.id}`);
  const nouveau = (owned[sticker] ?? 0) === 0;
  owned[sticker] = (owned[sticker] ?? 0) + 1;
  log.sticker = sticker;
  ev.push({ type: 'routine_terminee', childId: a.childId, routineId: routine.id, bonus: routine.bonusStars, sticker, nouveau });
  if (nouveau && STICKERS.every((s) => (owned[s.id] ?? 0) > 0)) ev.push({ type: 'album_complet', childId: a.childId });
}

function prune(f: Family, today: DayKey): void {
  const limit = addDays(today, -LOG_RETENTION_DAYS);
  for (const day in f.logs) if (day < limit) delete f.logs[day];
  const reqLimit = addDays(today, -60);
  f.requests = f.requests.filter((r) => r.status === 'en_attente' || new Date(r.at).toISOString().slice(0, 10) >= reqLimit);
}
