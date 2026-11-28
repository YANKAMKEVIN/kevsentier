import '@fontsource/baloo-2/latin-600.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-700.css';
import './styles/base.css';
import './styles/enfant.css';
import './styles/parent.css';
import { load, type KV } from './app/storage';
import { Store } from './app/store';
import { emptyFamily } from './core/family';
import { App } from './ui/app';
import { h } from './ui/dom';
import { screenFor } from './ui/router';

/** Horloge réelle, décalable pour les démonstrations et le parcours automatisé (?t=epoch_ms). */
function makeClock(): () => number {
  const t = Number(new URLSearchParams(location.search).get('t'));
  const offset = Number.isFinite(t) && t > 0 ? t - Date.now() : 0;
  return () => Date.now() + offset;
}

function storage(): KV {
  try {
    const k = '__kevsentier_test__';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return localStorage;
  } catch {
    // Navigation privée stricte : on fonctionne en mémoire.
    const mem = new Map<string, string>();
    return { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v), removeItem: (k) => void mem.delete(k) };
  }
}

function boot(): void {
  const root = document.getElementById('app')!;
  const kv = storage();
  const outcome = load(kv);
  const family = outcome.kind === 'ok' || outcome.kind === 'secours' ? outcome.family : emptyFamily();
  const store = new Store(family, kv, makeClock());
  const app = new App(root, store, screenFor);
  store.dispatch({ type: 'entretien', today: store.today() });
  app.start(family.children.length ? { name: 'accueil' } : { name: 'bienvenue' });

  if (outcome.kind === 'secours') app.toast('Sauvegarde abîmée : la copie précédente a été restaurée.', 'erreur');
  if (outcome.kind === 'perdu') {
    app.modal(h('div.confirm', null, h('h2', null, 'Sauvegarde illisible'), h('p', null, `${outcome.error}. Si vous avez un fichier exporté, importez-le depuis Réglages.`)));
  }
  // Sauvegarde immédiate quand l'appli passe en arrière-plan (fermeture d'onglet, verrouillage).
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') store.flush(); });
  window.addEventListener('pagehide', () => store.flush());
  // Passage de minuit pendant que l'appli est ouverte : on rafraîchit l'écran.
  let day = store.today();
  setInterval(() => {
    const now = store.today();
    if (now !== day) { day = now; app.rerender(); }
  }, 60_000);

  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => void navigator.serviceWorker.register('./sw.js').catch(() => undefined));
  }
  (window as unknown as { __kevsentier: unknown }).__kevsentier = { store, app };
}

boot();
