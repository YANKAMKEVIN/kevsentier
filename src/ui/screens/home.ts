import { logoSvg } from '../../art';
import { COMPANIONS } from '../../core/catalog';
import { formatDayLong } from '../../core/dates';
import { progressOf, routinesFor } from '../../core/progress';
import { play } from '../../audio/sfx';
import { speak } from '../../audio/voice';
import type { App, Screen } from '../app';
import { art, h } from '../dom';
import { LOCK_SVG, childColor, companion, ring, stars } from '../widgets';

/** « Qui est là ? » : choix de l'enfant, accès discret à l'espace parents. */
export function homeScreen(app: App): Screen {
  const f = app.family;
  const day = app.today();
  const pending = f.requests.filter((r) => r.status === 'en_attente').length;
  const cards = f.children.map((c) => {
    const list = routinesFor(f, c.id, day);
    const done = list.filter((r) => progressOf(f, day, c.id, r).complete).length;
    const ratio = list.length ? done / list.length : 0;
    const comp = COMPANIONS.find((x) => x.id === c.companion);
    return h('button.carte-enfant', {
      style: `--c:${childColor(c)}`,
      dataset: { enfant: c.id },
      'aria-label': `${c.name} : ${done} routines sur ${list.length} terminées aujourd’hui`,
      onclick: () => { play('tap'); speak(`C’est parti, ${c.name} !`); app.go({ name: 'enfant', childId: c.id, tab: 'routines' }); },
    },
    ring(ratio, childColor(c), companion(c.companion, list.length > 0 && done === list.length ? 'bravo' : 'content'), 132),
    h('span.nom', null, c.name),
    h('span.sous', null, comp ? `avec ${comp.name}` : ''),
    h('span.ligne-etoiles', null, stars(f.stars[c.id] ?? 0), h('span.texte-jour', null, list.length ? `${done}/${list.length} aujourd’hui` : 'Journée libre')));
  });
  return {
    el: h('main.ecran-accueil', null,
      h('div.ciel-deco', { 'aria-hidden': 'true' }),
      h('header.accueil-tete', null,
        art(logoSvg(), 'logo'),
        h('div', null, h('p.marque', null, 'Kevsentier'), h('p.date', null, formatDayLong(day))),
        h('button.btn-parent', { 'aria-label': 'Espace parents', onclick: () => app.go({ name: 'parent', tab: 'jour' }) },
          art(LOCK_SVG, 'ico-ui'), h('span', null, 'Parents'), pending ? h('span.pastille-num', null, String(pending)) : null)),
      h('h1.titre-accueil', null, 'Qui est là ?'),
      h('div.grille-enfants', { class: cards.length === 1 ? 'seul' : '' }, cards)),
  };
}
