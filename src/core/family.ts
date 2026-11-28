import { STICKERS, type ColorId, type CompanionId, type StickerId } from './catalog';
import { REWARD_TEMPLATES, ROUTINE_TEMPLATES, type RoutineTemplate } from './templates';
import type { Child, Family, Routine } from './types';

export const MAX_CHILDREN = 6;
export const MAX_TASKS = 12;
export const MAX_NAME = 24;
export const HISTORY_CAP = 400;
export const LOG_RETENTION_DAYS = 120;

export function emptyFamily(): Family {
  return {
    children: [],
    routines: [],
    rewards: [],
    requests: [],
    logs: {},
    stars: {},
    history: [],
    stickers: {},
    lock: null,
    settings: { sound: true, reduceMotion: false, voice: true, dayStartHour: 3 },
    seq: 0,
  };
}

export function nextId(f: Family, prefix: string): string {
  f.seq += 1;
  return `${prefix}${f.seq.toString(36)}`;
}

export function cleanName(raw: string, fallback: string, max = MAX_NAME): string {
  const s = raw.replace(/\s+/g, ' ').trim().slice(0, max);
  return s || fallback;
}

export function addChild(f: Family, name: string, companion: CompanionId, color: ColorId, now: number): Child {
  if (f.children.length >= MAX_CHILDREN) throw new Error('Nombre maximal d’enfants atteint');
  const child: Child = { id: nextId(f, 'e'), name: cleanName(name, 'Mon enfant'), companion, color, createdAt: now };
  f.children.push(child);
  f.stars[child.id] = 0;
  f.stickers[child.id] = {};
  return child;
}

export function routineFromTemplate(f: Family, t: RoutineTemplate, childIds: string[]): Routine {
  return {
    id: nextId(f, 'r'),
    title: t.title,
    scene: t.scene,
    childIds: [...childIds],
    days: [...t.days],
    time: t.time,
    tasks: t.tasks.map((task) => ({ id: nextId(f, 't'), label: task.label, icon: task.icon, minutes: task.minutes })),
    starsPerTask: 1,
    bonusStars: 3,
  };
}

export function templateByKey(key: string): RoutineTemplate | undefined {
  return ROUTINE_TEMPLATES.find((t) => t.key === key);
}

export function addDefaultRewards(f: Family): void {
  for (const r of REWARD_TEMPLATES) f.rewards.push({ id: nextId(f, 'k'), title: r.title, icon: r.icon, cost: r.cost });
}

export function rarityOf(id: StickerId): string {
  return STICKERS.find((s) => s.id === id)?.rarity ?? 'commun';
}
