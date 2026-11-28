import { WEEKDAY_SHORT, formatDayLong, weekdayOf } from '../../core/dates';
import { progressOf, routinesFor } from '../../core/progress';
import { weekSummary } from '../../core/stats';
import type { App } from '../app';
import { h, plural } from '../dom';
import { childColor, companion, icon, stars } from '../widgets';

export function todayTab(app: App): HTMLElement {
  const f = app.family;
  const day = app.today();
  const pending = f.requests.filter((r) => r.status === 'en_attente');
  const name = (id: string): string => f.children.find((c) => c.id === id)?.name ?? '?';

  const requests = pending.length
    ? h('section.bloc', null, h('h2', null, 'Demandes de récompense'),
      pending.map((r) => h('div.demande', { dataset: { demande: r.id } },
        icon(r.icon, 'ico'),
        h('div.demande-texte', null, h('b', null, r.title), h('small', null, `${name(r.childId)} · ${r.cost} étoiles`)),
        h('button.btn.secondaire.petit', { onclick: () => app.store.dispatch({ type: 'demande/decider', requestId: r.id, accept: false, now: app.now() }) }, 'Refuser'),
        h('button.btn.primaire.petit', { onclick: () => { app.store.dispatch({ type: 'demande/decider', requestId: r.id, accept: true, now: app.now() }); app.toast(`${r.title} : accordé !`, 'ok'); } }, 'Accorder'))))
    : null;

  const kids = f.children.map((c) => {
    const list = routinesFor(f, c.id, day);
    return h('section.bloc.enfant-jour', { style: `--c:${childColor(c)}` },
      h('div.bloc-tete', null, companion(c.companion, 'content', 'compagnon mini'), h('h2', null, c.name), stars(f.stars[c.id] ?? 0),
        h('button.btn.secondaire.petit', { onclick: () => adjust(app, c.id, c.name) }, '± étoiles')),
      list.length === 0
        ? h('p.vide', null, 'Aucune routine prévue aujourd’hui.')
        : list.map((r) => {
          const p = progressOf(f, day, c.id, r);
          return h('div.ligne-routine', null,
            h('span.titre', null, r.title),
            h('span.barre-prog', null, h('i', { style: `width:${p.ratio * 100}%` })),
            h('span.compte', null, p.complete ? 'Terminée' : `${p.done}/${p.total}`),
            p.done > 0 && !p.complete
              ? h('button.lien.petit', { onclick: async () => { if (await app.confirm('Recommencer ?', `Décocher les étapes de « ${r.title} » pour ${c.name} ? Les étoiles déjà gagnées restent acquises.`, 'Recommencer')) app.store.dispatch({ type: 'routine/recommencer', day, childId: c.id, routineId: r.id }); } }, 'Recommencer')
              : null);
        }));
  });

  return h('div.onglet-jour', null,
    h('p.date-parent', null, formatDayLong(day)),
    requests,
    f.children.length ? kids : h('p.vide', null, 'Ajoutez un enfant dans l’onglet Enfants.'));
}

function adjust(app: App, childId: string, name: string): void {
  let delta = 5;
  const val = h('b.stepper-val', null, '+5');
  const note = h('input.champ', { type: 'text', placeholder: 'Raison (facultatif)', maxlength: '60' });
  const set = (d: number): void => { delta = Math.max(-99, Math.min(99, d)); val.textContent = delta > 0 ? `+${delta}` : String(delta); };
  const close = app.modal(h('div.ajuster', null,
    h('h2', null, `Étoiles de ${name}`),
    h('div.stepper', null, h('button.rond', { onclick: () => set(delta - 1), 'aria-label': 'Moins' }, '−'), val, h('button.rond', { onclick: () => set(delta + 1), 'aria-label': 'Plus' }, '+')),
    note,
    h('div.rangee', null,
      h('button.btn.secondaire', { onclick: () => close() }, 'Annuler'),
      h('button.btn.primaire', { onclick: () => { app.store.dispatch({ type: 'etoiles/ajuster', childId, delta, note: note.value || 'Ajustement parent', now: app.now() }); close(); } }, 'Valider'))));
}

export function weekTab(app: App): HTMLElement {
  const f = app.family;
  const day = app.today();
  if (!f.children.length) return h('p.vide', null, 'Pas encore d’enfant.');
  return h('div.onglet-semaine', null, f.children.map((c) => {
    const s = weekSummary(f, c.id, day, app.now());
    return h('section.bloc.bilan', { style: `--c:${childColor(c)}` },
      h('div.bloc-tete', null, companion(c.companion, s.rate >= 0.8 ? 'bravo' : 'content', 'compagnon mini'), h('h2', null, c.name)),
      h('div.semaine-points', null, s.days.map((d) =>
        h('div', { class: `jour-point ${d.status}`, title: `${d.done}/${d.planned}` }, h('span', null, WEEKDAY_SHORT[weekdayOf(d.day)]), h('i', null)))),
      h('div.chiffres', null,
        chiffre(`${Math.round(s.rate * 100)} %`, 'routines terminées'),
        chiffre(String(s.starsEarned), 'étoiles gagnées'),
        chiffre(plural(s.streak, 'jour', 'jours'), 'de série'),
        chiffre(s.medianMinutes === null ? '—' : `${s.medianMinutes} min`, 'par routine')),
      h('p.conseil', null, advice(s.rate, s.hardestTask, c.name)));
  }));
}

function chiffre(v: string, l: string): HTMLElement {
  return h('div.chiffre', null, h('b', null, v), h('small', null, l));
}

function advice(rate: number, hardest: { label: string; missed: number } | null, name: string): string {
  if (hardest) return `« ${hardest.label} » a été oubliée ${hardest.missed} fois. Essayez de la placer plus tôt, d’ajouter un minuteur, ou de la faire ensemble les premiers jours.`;
  if (rate >= 0.9) return `Superbe semaine pour ${name} ! Pensez à une récompense un peu spéciale.`;
  if (rate >= 0.5) return `Bon rythme. Une routine plus courte (5 étapes maximum) aide souvent les plus jeunes.`;
  return `Démarrage en douceur : commencez par une seule routine, celle du soir par exemple, et faites-la ensemble.`;
}
