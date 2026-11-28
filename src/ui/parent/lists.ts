import { sceneSvg } from '../../art';
import { WEEKDAY_SHORT } from '../../core/dates';
import { ROUTINE_TEMPLATES } from '../../core/templates';
import type { Reward } from '../../core/types';
import type { App } from '../app';
import { art, h, plural } from '../dom';
import { PLUS_SVG, childColor, companion, icon, iconPicker, stars } from '../widgets';

export function routinesTab(app: App): HTMLElement {
  const f = app.family;
  const kid = (id: string) => f.children.find((c) => c.id === id);
  return h('div.onglet-routines', null,
    h('button.btn.primaire.ajout', { onclick: () => newRoutine(app) }, art(PLUS_SVG, 'ico-ui'), 'Nouvelle routine'),
    f.routines.length === 0 ? h('p.vide', null, 'Aucune routine pour l’instant.') : null,
    f.routines.map((r) => h('button.carte-parent', { dataset: { routine: r.id }, onclick: () => app.go({ name: 'edition-routine', routineId: r.id }) },
      art(sceneSvg(r.scene), 'vignette'),
      h('span.carte-parent-texte', null,
        h('b', null, r.title),
        h('small', null, `${r.time.replace(':', ' h ')} · ${plural(r.tasks.length, 'étape', 'étapes')}`),
        h('span.jours', null, r.days.map((on, i) => h('i', { class: on ? 'on' : '' }, WEEKDAY_SHORT[i])))),
      h('span.avatars', null, r.childIds.map((id) => { const c = kid(id); return c ? h('span.avatar', { style: `--c:${childColor(c)}` }, companion(c.companion, 'content', 'compagnon')) : null; })))));
}

function newRoutine(app: App): void {
  const close = app.modal(h('div.nouvelle-routine', null,
    h('h2', null, 'Partir d’un modèle'),
    h('div.choix-modeles.compact', null, ROUTINE_TEMPLATES.map((t) =>
      h('button.modele', { dataset: { modele: t.key }, onclick: () => { close(); app.go({ name: 'edition-routine', routineId: null, template: t.key }); } },
        art(sceneSvg(t.scene), 'vignette'), h('span.modele-texte', null, h('b', null, t.title), h('small', null, t.pitch))))),
    h('button.btn.secondaire', { onclick: () => { close(); app.go({ name: 'edition-routine', routineId: null }); } }, 'Routine vide')));
}

export function childrenTab(app: App): HTMLElement {
  const f = app.family;
  return h('div.onglet-enfants', null,
    f.children.map((c) => h('button.carte-parent', { dataset: { enfant: c.id }, style: `--c:${childColor(c)}`, onclick: () => app.go({ name: 'edition-enfant', childId: c.id }) },
      h('span.avatar.grand', null, companion(c.companion, 'content', 'compagnon')),
      h('span.carte-parent-texte', null, h('b', null, c.name), h('small', null, plural(f.routines.filter((r) => r.childIds.includes(c.id)).length, 'routine', 'routines'))),
      stars(f.stars[c.id] ?? 0))),
    f.children.length < 6
      ? h('button.btn.primaire.ajout', { onclick: () => app.go({ name: 'bienvenue' }) }, art(PLUS_SVG, 'ico-ui'), 'Ajouter un enfant')
      : h('p.petit', null, 'Six enfants maximum.'));
}

export function rewardsTab(app: App): HTMLElement {
  const f = app.family;
  const recent = f.requests.filter((r) => r.status !== 'en_attente').slice(-6).reverse();
  const name = (id: string): string => f.children.find((c) => c.id === id)?.name ?? '?';
  return h('div.onglet-recompenses', null,
    h('p.aide', null, 'Les enfants échangent leurs étoiles contre ces récompenses. Chaque demande attend votre accord.'),
    [...f.rewards].sort((a, b) => a.cost - b.cost).map((r) => h('button.carte-parent', { dataset: { recompense: r.id }, onclick: () => editReward(app, r) },
      icon(r.icon, 'ico-grand'), h('span.carte-parent-texte', null, h('b', null, r.title)), stars(r.cost))),
    h('button.btn.primaire.ajout', { onclick: () => editReward(app, { id: '', title: '', icon: 'cadeau', cost: 20 }) }, art(PLUS_SVG, 'ico-ui'), 'Nouvelle récompense'),
    recent.length ? h('section.bloc', null, h('h2', null, 'Historique'), recent.map((r) =>
      h('div.ligne-historique', null, icon(r.icon, 'ico-mini'), h('span', null, `${name(r.childId)} · ${r.title}`), h('small', { class: r.status }, r.status === 'acceptee' ? 'accordée' : 'refusée')))) : null);
}

function editReward(app: App, reward: Reward): void {
  const draft = { ...reward };
  const preview = h('span.apercu-icone', null, icon(draft.icon, 'ico-grand'));
  const title = h('input.champ', { type: 'text', maxlength: '40', value: draft.title, placeholder: 'Ex. : choisir le film du soir', 'aria-label': 'Nom de la récompense' });
  const cost = h('input.champ', { type: 'number', min: '1', max: '999', value: String(draft.cost), inputmode: 'numeric', 'aria-label': 'Coût en étoiles' });
  const picker = iconPicker(draft.icon, (id) => { draft.icon = id; preview.replaceChildren(icon(id, 'ico-grand')); });
  const close = app.modal(h('div.edition-recompense', null,
    h('h2', null, reward.id ? 'Modifier la récompense' : 'Nouvelle récompense'),
    h('div.rangee-champ', null, preview, title),
    h('label.etiquette', null, 'Coût en étoiles', cost),
    h('details.choix-image', null, h('summary', null, 'Changer l’image'), picker),
    h('div.rangee', null,
      reward.id ? h('button.btn.danger', { onclick: async () => { close(); if (await app.confirm('Supprimer ?', `Supprimer « ${reward.title} » ?`, 'Supprimer', true)) app.store.dispatch({ type: 'recompense/supprimer', rewardId: reward.id }); } }, 'Supprimer') : null,
      h('button.btn.primaire', { onclick: () => {
        draft.title = title.value;
        draft.cost = Number(cost.value) || 1;
        if (!draft.title.trim()) { title.focus(); return; }
        app.store.dispatch({ type: 'recompense/enregistrer', reward: draft });
        close();
      } }, 'Enregistrer'))), { cls: 'modal-large' });
}
