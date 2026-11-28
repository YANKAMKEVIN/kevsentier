import type { App, Screen } from '../app';
import { art, h } from '../dom';
import type { ParentTab } from '../routes';
import { HOME_SVG } from '../widgets';
import { childrenTab, rewardsTab, routinesTab } from './lists';
import { settingsTab } from './settings';
import { todayTab, weekTab } from './today';

const TABS: { id: ParentTab; label: string }[] = [
  { id: 'jour', label: 'Aujourd’hui' },
  { id: 'semaine', label: 'Semaine' },
  { id: 'routines', label: 'Routines' },
  { id: 'enfants', label: 'Enfants' },
  { id: 'recompenses', label: 'Récompenses' },
  { id: 'reglages', label: 'Réglages' },
];

/** Espace parents : onglets de pilotage. */
export function parentScreen(app: App, tab: ParentTab): Screen {
  const pending = app.family.requests.filter((r) => r.status === 'en_attente').length;
  let body: HTMLElement;
  switch (tab) {
    case 'jour': body = todayTab(app); break;
    case 'semaine': body = weekTab(app); break;
    case 'routines': body = routinesTab(app); break;
    case 'enfants': body = childrenTab(app); break;
    case 'recompenses': body = rewardsTab(app); break;
    case 'reglages': body = settingsTab(app); break;
  }
  return {
    el: h('main.ecran-parent', null,
      h('header.parent-tete', null,
        h('div', null, h('p.sur-titre', null, 'Espace parents'), h('h1', null, TABS.find((t) => t.id === tab)?.label ?? '')),
        h('button.btn.secondaire.petit', { onclick: () => app.home(), 'aria-label': 'Quitter l’espace parents' }, art(HOME_SVG, 'ico-ui'), 'Quitter')),
      h('nav.parent-onglets', { 'aria-label': 'Sections parents' }, TABS.map((t) =>
        h('button', { class: `puce-onglet ${t.id === tab ? 'actif' : ''}`, 'aria-current': t.id === tab ? 'page' : undefined, dataset: { onglet: t.id }, onclick: () => app.go({ name: 'parent', tab: t.id }, true) },
          t.label, t.id === 'jour' && pending ? h('span.pastille-num', null, String(pending)) : null))),
      h('div.parent-corps', null, body)),
  };
}
