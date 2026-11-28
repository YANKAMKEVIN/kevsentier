import { COLOR_IDS, COMPANION_IDS, ICON_IDS, SCENE_IDS, STICKER_IDS, isOneOf, type StickerId } from './catalog';
import { isDayKey, isTime } from './dates';
import { HISTORY_CAP, MAX_CHILDREN, MAX_TASKS, cleanName, emptyFamily } from './family';
import type {
  Child, Family, RequestStatus, Reward, RewardRequest, Routine, RoutineLog, StarEntry, StarReason, Task,
} from './types';

/**
 * Validation défensive de tout ce qui vient du stockage ou d'un import :
 * on garde ce qui est sain, on écarte le reste, on ne plante jamais.
 */

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, max = 64): string => (typeof v === 'string' ? v.slice(0, max) : '');
const int = (v: unknown, min: number, max: number, dflt: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : dflt;
const ts = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : undefined);
const ID = /^[a-z][a-z0-9]{0,15}$/;
const isId = (v: unknown): v is string => typeof v === 'string' && ID.test(v);

export function sanitizeTask(v: unknown): Task | null {
  if (!isObj(v) || !isOneOf(ICON_IDS, v.icon)) return null;
  return {
    id: isId(v.id) ? v.id : '',
    label: cleanName(str(v.label, 80), 'Tâche', 40),
    icon: v.icon,
    minutes: int(v.minutes, 0, 60, 0),
  };
}

export function sanitizeRoutine(v: unknown, childIds: Set<string>): Routine | null {
  if (!isObj(v) || !Array.isArray(v.tasks)) return null;
  const tasks = v.tasks.map(sanitizeTask).filter((t): t is Task => t !== null).slice(0, MAX_TASKS);
  const seen = new Set<string>();
  for (const t of tasks) {
    if (t.id && seen.has(t.id)) t.id = '';
    if (t.id) seen.add(t.id);
  }
  const days = Array.isArray(v.days) && v.days.length === 7 ? v.days.map((d) => d === true) : [true, true, true, true, true, true, true];
  return {
    id: isId(v.id) ? v.id : '',
    title: cleanName(str(v.title), 'Ma routine', 30),
    scene: isOneOf(SCENE_IDS, v.scene) ? v.scene : 'aube',
    childIds: Array.isArray(v.childIds) ? [...new Set(v.childIds.filter((id): id is string => typeof id === 'string' && childIds.has(id)))] : [],
    days,
    time: isTime(v.time) ? v.time : '08:00',
    tasks,
    starsPerTask: int(v.starsPerTask, 0, 5, 1),
    bonusStars: int(v.bonusStars, 0, 20, 3),
  };
}

export function sanitizeReward(v: unknown): Reward | null {
  if (!isObj(v)) return null;
  return {
    id: isId(v.id) ? v.id : '',
    title: cleanName(str(v.title, 80), 'Récompense', 40),
    icon: isOneOf(ICON_IDS, v.icon) ? v.icon : 'cadeau',
    cost: int(v.cost, 1, 999, 10),
  };
}

function sanitizeChild(v: unknown): Child | null {
  if (!isObj(v) || !isId(v.id)) return null;
  return {
    id: v.id,
    name: cleanName(str(v.name), 'Mon enfant'),
    companion: isOneOf(COMPANION_IDS, v.companion) ? v.companion : 'renard',
    color: isOneOf(COLOR_IDS, v.color) ? v.color : 'ciel',
    createdAt: ts(v.createdAt) ?? 0,
  };
}

const STATUSES: readonly RequestStatus[] = ['en_attente', 'acceptee', 'refusee'];
const REASONS: readonly StarReason[] = ['tache', 'bonus', 'annulation', 'recompense', 'remboursement', 'ajustement'];

function sanitizeRequest(v: unknown, children: Set<string>): RewardRequest | null {
  if (!isObj(v) || !isId(v.id) || typeof v.childId !== 'string' || !children.has(v.childId)) return null;
  const at = ts(v.at);
  if (at === undefined) return null;
  const out: RewardRequest = {
    id: v.id,
    rewardId: str(v.rewardId, 16),
    title: cleanName(str(v.title, 80), 'Récompense', 40),
    icon: isOneOf(ICON_IDS, v.icon) ? v.icon : 'cadeau',
    cost: int(v.cost, 0, 999, 0),
    childId: v.childId,
    at,
    status: isOneOf(STATUSES, v.status) ? v.status : 'en_attente',
  };
  const decided = ts(v.decidedAt);
  if (decided !== undefined) out.decidedAt = decided;
  return out;
}

function sanitizeLog(v: unknown): RoutineLog | null {
  if (!isObj(v) || !isObj(v.done)) return null;
  const done: Record<string, number> = {};
  for (const [k, t] of Object.entries(v.done)) {
    const at = ts(t);
    if (isId(k) && at !== undefined) done[k] = at;
  }
  const log: RoutineLog = { done };
  const c = ts(v.completedAt);
  if (c !== undefined) log.completedAt = c;
  if (isOneOf(STICKER_IDS, v.sticker)) log.sticker = v.sticker;
  return log;
}

function sanitizeEntry(v: unknown, children: Set<string>): StarEntry | null {
  if (!isObj(v) || typeof v.childId !== 'string' || !children.has(v.childId) || !isOneOf(REASONS, v.reason)) return null;
  const at = ts(v.at);
  if (at === undefined) return null;
  return { childId: v.childId, delta: int(v.delta, -999, 999, 0), at, reason: v.reason, note: str(v.note, 60) };
}

export function sanitizeFamily(v: unknown): Family {
  const f = emptyFamily();
  if (!isObj(v)) return f;
  const seenChild = new Set<string>();
  f.children = (Array.isArray(v.children) ? v.children : [])
    .map(sanitizeChild)
    .filter((c): c is Child => c !== null && !seenChild.has(c.id) && (seenChild.add(c.id), true))
    .slice(0, MAX_CHILDREN);
  const ids = new Set(f.children.map((c) => c.id));

  const seenRoutine = new Set<string>();
  f.routines = (Array.isArray(v.routines) ? v.routines : [])
    .map((r) => sanitizeRoutine(r, ids))
    .filter((r): r is Routine => r !== null && r.id !== '' && !seenRoutine.has(r.id) && (seenRoutine.add(r.id), true));
  f.rewards = (Array.isArray(v.rewards) ? v.rewards : []).map(sanitizeReward).filter((r): r is Reward => r !== null && r.id !== '');
  f.requests = (Array.isArray(v.requests) ? v.requests : []).map((r) => sanitizeRequest(r, ids)).filter((r): r is RewardRequest => r !== null);
  f.history = (Array.isArray(v.history) ? v.history : []).map((e) => sanitizeEntry(e, ids)).filter((e): e is StarEntry => e !== null).slice(-HISTORY_CAP);

  if (isObj(v.logs)) {
    for (const [day, byChild] of Object.entries(v.logs)) {
      if (!isDayKey(day) || !isObj(byChild)) continue;
      for (const [childId, byRoutine] of Object.entries(byChild)) {
        if (!ids.has(childId) || !isObj(byRoutine)) continue;
        for (const [routineId, raw] of Object.entries(byRoutine)) {
          const log = sanitizeLog(raw);
          if (!log || !isId(routineId)) continue;
          ((f.logs[day] ??= {})[childId] ??= {})[routineId] = log;
        }
      }
    }
  }
  for (const id of ids) {
    f.stars[id] = int(isObj(v.stars) ? v.stars[id] : 0, 0, 99_999, 0);
    const raw = isObj(v.stickers) && isObj(v.stickers[id]) ? (v.stickers[id] as Obj) : {};
    const mine: Partial<Record<StickerId, number>> = {};
    for (const s of STICKER_IDS) {
      const n = int(raw[s], 0, 9_999, 0);
      if (n > 0) mine[s] = n;
    }
    f.stickers[id] = mine;
  }
  if (isObj(v.lock) && typeof v.lock.salt === 'string' && typeof v.lock.hash === 'string' && /^[0-9a-f]{64}$/.test(v.lock.hash)) {
    f.lock = { salt: v.lock.salt.slice(0, 64), hash: v.lock.hash };
  }
  if (isObj(v.settings)) {
    f.settings.sound = v.settings.sound !== false;
    f.settings.reduceMotion = v.settings.reduceMotion === true;
    f.settings.voice = v.settings.voice !== false;
    f.settings.dayStartHour = int(v.settings.dayStartHour, 0, 6, 3);
  }
  f.seq = int(v.seq, 0, Number.MAX_SAFE_INTEGER, 0);
  // Le compteur doit dépasser tout identifiant existant pour éviter les collisions.
  const allIds = [...ids, ...f.routines.map((r) => r.id), ...f.routines.flatMap((r) => r.tasks.map((t) => t.id)), ...f.rewards.map((r) => r.id), ...f.requests.map((r) => r.id)];
  for (const id of allIds) {
    const n = parseInt(id.slice(1), 36);
    if (Number.isFinite(n) && n > f.seq) f.seq = n;
  }
  for (const r of f.routines) for (const t of r.tasks) if (!t.id) t.id = `t${(++f.seq).toString(36)}`;
  return f;
}
