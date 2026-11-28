// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/art', () => {
  const svg = (): string => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"></svg>';
  return {
    companionSvg: svg, iconSvg: svg, sceneSvg: svg, stickerSvg: svg, logoSvg: svg, starSvg: svg, lockedStickerSvg: svg,
    scenePathD: () => 'M60 300 L740 300',
  };
});

import { MemoryKV } from '../src/app/storage';
import { Store } from '../src/app/store';
import { makeLock } from '../src/core/lock';
import { progressOf, routinesFor } from '../src/core/progress';
import { App } from '../src/ui/app';
import { screenFor } from '../src/ui/router';
import { DAY0, T0, famille } from './helpers';

const NOW = new Date(2026, 10, 2, 7, 30).getTime();
const flush = (): Promise<void> => new Promise((r) => setTimeout(r, 0));
const click = (sel: string): void => {
  const el = document.querySelector<HTMLElement>(sel);
  if (!el) throw new Error(`absent : ${sel}`);
  el.click();
};
const byText = (text: string): HTMLElement => {
  const el = [...document.querySelectorAll<HTMLElement>('button')].find((b) => b.textContent?.includes(text));
  if (!el) throw new Error(`bouton absent : ${text}`);
  return el;
};

function mount(withFamily = true): { app: App; store: Store; root: HTMLElement } {
  document.body.innerHTML = '<div id="app"></div>';
  const root = document.getElementById('app')!;
  const f = famille().f;
  if (!withFamily) Object.assign(f, { children: [], routines: [], stars: {}, stickers: {} });
  const store = new Store(f, new MemoryKV(), () => NOW, 5);
  const app = new App(root, store, screenFor);
  return { app, store, root };
}

beforeEach(() => {
  window.scrollTo = (() => undefined) as typeof window.scrollTo;
  history.pushState = () => undefined;
});

describe('interface', () => {
  it('premier lancement : parcours de bienvenue jusqu’au premier enfant', async () => {
    const { app, store } = mount(false);
    app.start({ name: 'bienvenue' });
    byText('Commencer').click();
    byText('Plus tard').click();
    const input = document.querySelector<HTMLInputElement>('input[aria-label="Prénom de l’enfant"]')!;
    input.value = 'Inès';
    input.dispatchEvent(new Event('input'));
    byText('Continuer').click();
    byText('C’est prêt').click();
    expect(store.family.children.map((c) => c.name)).toEqual(['Inès']);
    expect(store.family.routines.length).toBe(2);
    expect(store.family.rewards.length).toBeGreaterThan(0);
    byText('C’est parti').click();
    expect(document.querySelector('.ecran-accueil')).not.toBeNull();
  });

  it('l’espace parents est protégé par le code', async () => {
    const { app, store } = mount();
    store.dispatch({ type: 'verrou/definir', lock: await makeLock('1234', 'sel') });
    app.start({ name: 'accueil' });
    click('.btn-parent');
    expect(document.querySelector('.ecran-verrou')).not.toBeNull();
    for (const d of '1234') click(`[data-touche="${d}"]`);
    await new Promise((r) => setTimeout(r, 200));
    await flush();
    expect(document.querySelector('.ecran-parent')).not.toBeNull();
    app.home();
    expect(app.parentUnlocked()).toBe(false);
  });

  it('cocher une étape dans la routine crédite l’enfant et avance', () => {
    const { app, store } = mount();
    const child = store.family.children[0]!;
    const routine = routinesFor(store.family, child.id, DAY0)[0]!;
    app.start({ name: 'accueil' });
    click(`[data-enfant="${child.id}"]`);
    click(`[data-routine="${routine.id}"]`);
    expect(document.querySelector('.tache-label')?.textContent).toBe(routine.tasks[0]!.label);
    click('.tache-actions .fait');
    expect(store.family.stars[child.id]).toBe(1);
    expect(progressOf(store.family, DAY0, child.id, routine).done).toBe(1);
    expect(document.querySelector('.tache-label')?.textContent).toBe(routine.tasks[1]!.label);
    expect(document.querySelectorAll('.pastille-tache.faite').length).toBe(1);
  });

  it('la boutique refuse quand il manque des étoiles et accepte sinon', async () => {
    const { app, store } = mount();
    store.dispatch({ type: 'recompense/defaut' });
    const child = store.family.children[0]!;
    const cheapest = [...store.family.rewards].sort((a, b) => a.cost - b.cost)[0]!;
    app.start({ name: 'enfant', childId: child.id, tab: 'boutique' });
    expect(document.querySelector(`[data-recompense="${cheapest.id}"]`)?.classList.contains('bientot')).toBe(true);
    store.dispatch({ type: 'etoiles/ajuster', childId: child.id, delta: cheapest.cost, note: '', now: T0 });
    const card = document.querySelector<HTMLElement>(`[data-recompense="${cheapest.id}"]`)!;
    expect(card.classList.contains('possible')).toBe(true);
    card.click();
    await flush();
    byText('Je la veux').click();
    await flush();
    expect(store.family.requests).toHaveLength(1);
    expect(store.family.stars[child.id]).toBe(0);
  });
});
