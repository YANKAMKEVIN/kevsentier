import { apply, type Action } from '../core/actions';
import { dayKeyOf } from '../core/dates';
import type { AppEvent, Family } from '../core/types';
import { save, type KV } from './storage';

type Listener = (f: Family, events: AppEvent[]) => void;

/**
 * Conteneur d'état unique : chaque action passe par le réducteur pur,
 * puis l'état est sauvegardé (regroupé) et diffusé aux écrans.
 */
export class Store {
  private listeners = new Set<Listener>();
  private timer: ReturnType<typeof setTimeout> | null = null;
  lastError: string | null = null;

  constructor(
    public family: Family,
    private kv: KV,
    readonly clock: () => number = Date.now,
    private delayMs = 250,
  ) {}

  today(): string {
    return dayKeyOf(this.clock(), this.family.settings.dayStartHour);
  }

  dispatch(action: Action): AppEvent[] {
    const { family, events } = apply(this.family, action);
    this.family = family;
    this.schedule();
    for (const l of this.listeners) l(family, events);
    return events;
  }

  replace(family: Family): void {
    this.family = family;
    this.flush();
    for (const l of this.listeners) l(family, []);
  }

  subscribe(l: Listener): () => void {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }

  private schedule(): void {
    if (this.timer !== null) return;
    this.timer = setTimeout(() => this.flush(), this.delayMs);
  }

  flush(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
    const r = save(this.kv, this.family, this.clock());
    this.lastError = r.ok ? null : r.error;
  }
}
