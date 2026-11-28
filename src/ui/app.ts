import { play, setSoundEnabled } from '../audio/sfx';
import { setVoiceEnabled, stopSpeaking } from '../audio/voice';
import type { Store } from '../app/store';
import type { AppEvent, Family } from '../core/types';
import { clear, h } from './dom';
import { isParentRoute, type Route } from './routes';

export interface Screen {
  el: HTMLElement;
  /** Mise à jour en place (animations) ; sinon l'écran est reconstruit. */
  update?(events: AppEvent[]): void;
  destroy?(): void;
}
export type ScreenFactory = (app: App, route: Route) => Screen;

const PARENT_IDLE_MS = 5 * 60_000;

export class App {
  private screen: Screen | null = null;
  private stack: Route[] = [];
  private parentUntil = 0;
  route: Route = { name: 'accueil' };

  constructor(
    readonly root: HTMLElement,
    readonly store: Store,
    private factory: ScreenFactory,
  ) {
    store.subscribe((f, events) => this.onChange(f, events));
    this.applySettings(store.family);
    window.addEventListener('popstate', () => this.onPop());
  }

  get family(): Family {
    return this.store.family;
  }

  now(): number {
    return this.store.clock();
  }

  today(): string {
    return this.store.today();
  }

  start(route: Route): void {
    this.stack = [];
    this.show(route, 'none');
  }

  go(route: Route, replace = false): void {
    if (isParentRoute(route) && !this.parentUnlocked()) {
      this.pendingAfterUnlock = route;
      route = { name: 'verrou' };
    }
    if (!replace) {
      this.stack.push(this.route);
      try {
        history.pushState({ d: this.stack.length }, '');
      } catch {
        /* contexte sans historique */
      }
    }
    this.show(route, 'avant');
  }

  private pendingAfterUnlock: Route | null = null;

  /** Appelé par l'écran du code quand le bon code est saisi. */
  unlockParent(): void {
    this.parentUntil = this.now() + PARENT_IDLE_MS;
    const next = this.pendingAfterUnlock ?? { name: 'parent', tab: 'jour' };
    this.pendingAfterUnlock = null;
    this.show(next, 'avant');
  }

  lockParent(): void {
    this.parentUntil = 0;
  }

  parentUnlocked(): boolean {
    return this.family.lock === null || this.now() < this.parentUntil;
  }

  /** Retour : passe par l'historique du navigateur (bouton retour Android compris). */
  back(): void {
    if (this.stack.length === 0) return this.home();
    history.back();
  }

  private onPop(): void {
    const prev = this.stack.pop();
    let target: Route = prev ?? { name: this.family.children.length ? 'accueil' : 'bienvenue' };
    if (target.name === 'verrou' || (isParentRoute(target) && !this.parentUnlocked())) target = { name: 'accueil' };
    if (!isParentRoute(target) && isParentRoute(this.route)) this.lockParent();
    this.show(target, 'arriere');
  }

  /** Quitte une zone vers l'accueil en vidant la pile. */
  home(): void {
    if (isParentRoute(this.route)) this.lockParent();
    this.stack = [];
    this.show(this.family.children.length ? { name: 'accueil' } : { name: 'bienvenue' }, 'arriere');
  }

  private show(route: Route, dir: 'avant' | 'arriere' | 'none'): void {
    stopSpeaking();
    this.screen?.destroy?.();
    this.route = route;
    if (isParentRoute(route)) this.parentUntil = Math.max(this.parentUntil, this.now() + PARENT_IDLE_MS);
    const screen = this.factory(this, route);
    this.screen = screen;
    screen.el.classList.add('screen');
    if (dir !== 'none' && !this.family.settings.reduceMotion) screen.el.classList.add(`entre-${dir}`);
    clear(this.root);
    this.root.appendChild(screen.el);
    this.root.dataset.route = route.name;
    window.scrollTo(0, 0);
    if (dir !== 'none') play('page');
  }

  private onChange(f: Family, events: AppEvent[]): void {
    this.applySettings(f);
    if (isParentRoute(this.route)) this.parentUntil = this.now() + PARENT_IDLE_MS;
    if (this.screen?.update) {
      this.screen.update(events);
      return;
    }
    this.rerender();
  }

  rerender(): void {
    const y = window.scrollY;
    this.screen?.destroy?.();
    const screen = this.factory(this, this.route);
    screen.el.classList.add('screen');
    this.screen = screen;
    clear(this.root);
    this.root.appendChild(screen.el);
    window.scrollTo(0, y);
  }

  private applySettings(f: Family): void {
    setSoundEnabled(f.settings.sound);
    setVoiceEnabled(f.settings.voice);
    document.documentElement.classList.toggle('calme', f.settings.reduceMotion);
  }

  /* ----------------------------- Superpositions ----------------------------- */

  modal(content: HTMLElement, opts: { onClose?: () => void; cls?: string } = {}): () => void {
    const close = (): void => {
      overlay.classList.add('sort');
      setTimeout(() => overlay.remove(), this.family.settings.reduceMotion ? 0 : 180);
      document.removeEventListener('keydown', onKey);
      opts.onClose?.();
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') close();
    };
    const overlay = h('div.overlay', { role: 'dialog', 'aria-modal': 'true', onclick: (e: Event) => e.target === overlay && close() },
      h('div', { class: `modal ${opts.cls ?? ''}` }, content));
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
    const focusable = overlay.querySelector<HTMLElement>('button, input, select');
    focusable?.focus({ preventScroll: true });
    return close;
  }

  confirm(title: string, text: string, ok: string, danger = false): Promise<boolean> {
    return new Promise((resolve) => {
      let done = false;
      const finish = (v: boolean): void => {
        if (done) return;
        done = true;
        resolve(v);
        close();
      };
      const close = this.modal(
        h('div.confirm', null,
          h('h2', null, title),
          h('p', null, text),
          h('div.rangee', null,
            h('button.btn.secondaire', { onclick: () => finish(false) }, 'Annuler'),
            h('button', { class: `btn ${danger ? 'danger' : 'primaire'}`, onclick: () => finish(true) }, ok))),
        { onClose: () => finish(false) },
      );
    });
  }

  toast(text: string, kind: 'info' | 'ok' | 'erreur' = 'info'): void {
    const el = h('div', { class: `toast ${kind}`, role: 'status' }, text);
    document.body.appendChild(el);
    setTimeout(() => el.classList.add('sort'), 2600);
    setTimeout(() => el.remove(), 3000);
  }
}
