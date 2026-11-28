import { sceneSvg } from '../../art';
import { periodOf } from '../../core/dates';
import { progressOf, routinesFor } from '../../core/progress';
import { albumCount } from '../../core/stickers';
import { streakOf } from '../../core/streak';
import { play } from '../../audio/sfx';
import { speak } from '../../audio/voice';
import type { App, Screen } from '../app';
import { art, h, plural } from '../dom';
import type { ChildTab } from '../routes';
import { CHECK_SVG, FLAME_SVG, HOME_SVG, SPEAK_SVG, childColor, companion, ring, stars } from '../widgets';
import { albumView } from './album';
import { shopView } from './shop';

/** Accueil de l'enfant : ses routines du jour, son album, ses récompenses. */
export function childScreen(app: App, childId: string, tab: ChildTab): Screen {
  const f = app.family;
  const child = f.children.find((c) => c.id === childId);
  if (!child) return { el: h('main', null, 'Enfant introuvable') };
  const color = childColor(child);
  const go = (t: ChildTab): void => { play('tap'); app.go({ name: 'enfant', childId, tab: t }, true); };

  let body: HTMLElement;
  if (tab === 'album') body = albumView(app, child);
  else if (tab === 'boutique') body = shopView(app, child);
  else body = routinesView(app, childId);

  const streak = streakOf(f, childId, app.today());
  const album = albumCount(f, childId);
  return {
    el: h('main.ecran-enfant', { style: `--c:${color}` },
      h('header.enfant-tete', null,
        h('button.rond', { 'aria-label': 'Changer d’enfant', onclick: () => app.home() }, art(HOME_SVG, 'ico-ui')),
        h('div.enfant-id', null, companion(child.companion, 'content', 'compagnon mini'), h('span', null, child.name)),
        stars(f.stars[childId] ?? 0, 'gros')),
      streak >= 2 ? h('p.serie', null, art(FLAME_SVG, 'ico-ui'), `${plural(streak, 'jour', 'jours')} de suite !`) : null,
      body,
      h('nav.onglets-enfant', { 'aria-label': 'Sections' },
        tabBtn('routines', 'Mes routines', tab, go),
        tabBtn('album', `Album ${album.owned}/${album.total}`, tab, go),
        tabBtn('boutique', 'Récompenses', tab, go))),
  };
}

function tabBtn(id: ChildTab, label: string, cur: ChildTab, go: (t: ChildTab) => void): HTMLElement {
  return h('button', { class: `onglet ${id === cur ? 'actif' : ''}`, 'aria-current': id === cur ? 'page' : undefined, dataset: { onglet: id }, onclick: () => go(id) },
    h('span', { class: `onglet-ico ${id}` }), h('span', null, label));
}

function routinesView(app: App, childId: string): HTMLElement {
  const f = app.family;
  const child = f.children.find((c) => c.id === childId)!;
  const day = app.today();
  const list = routinesFor(f, childId, day);
  const period = periodOf(app.now());
  const mood = period === 'nuit' ? 'dodo' : 'content';
  const allDone = list.length > 0 && list.every((r) => progressOf(f, day, childId, r).complete);
  const line = list.length === 0
    ? 'Pas de routine aujourd’hui. Profite bien !'
    : allDone ? 'Tout est fait ! Tu es formidable.' : 'Choisis ta routine et c’est parti !';

  const bubble = h('div.bulle-compagnon', null,
    companion(child.companion, allDone ? 'bravo' : mood, 'compagnon grand flotte'),
    h('button.bulle', { onclick: () => speak(line), 'aria-label': `${line} (écouter)` }, h('span', null, line), art(SPEAK_SVG, 'ico-ui petit')));

  const firstOpen = list.find((r) => !progressOf(f, day, childId, r).complete);
  const cards = list.map((r) => {
    const p = progressOf(f, day, childId, r);
    return h('button', {
      class: `carte-routine ${p.complete ? 'finie' : ''} ${r === firstOpen ? 'suivante' : ''}`,
      dataset: { routine: r.id },
      'aria-label': `${r.title}, ${p.done} sur ${p.total}${p.complete ? ', terminée' : ''}`,
      onclick: () => { play('tap'); speak(r.title); app.go({ name: 'routine', childId, routineId: r.id }); },
    },
    art(sceneSvg(r.scene), 'vignette'),
    h('span.carte-routine-info', null,
      h('span.titre', null, r.title),
      h('span.heure', null, r.time.replace(':', ' h '))),
    p.complete
      ? h('span.tampon', null, art(CHECK_SVG, 'ico-ui'))
      : ring(p.ratio, 'var(--c)', h('b', null, `${p.done}/${p.total}`), 58));
  });
  return h('section.vue-routines', null, bubble, h('div.liste-routines', null, cards));
}
