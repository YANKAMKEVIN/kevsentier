import type { Child } from '../../core/types';
import { play } from '../../audio/sfx';
import { speak } from '../../audio/voice';
import type { App } from '../app';
import { h } from '../dom';
import { icon, stars } from '../widgets';

/** Récompenses : l'enfant échange ses étoiles, un parent valide ensuite. */
export function shopView(app: App, child: Child): HTMLElement {
  const f = app.family;
  const balance = f.stars[child.id] ?? 0;
  const pending = f.requests.filter((r) => r.childId === child.id && r.status === 'en_attente');
  const recent = f.requests.filter((r) => r.childId === child.id && r.status === 'acceptee').slice(-3).reverse();
  const sorted = [...f.rewards].sort((a, b) => a.cost - b.cost);

  const ask = async (rewardId: string): Promise<void> => {
    const reward = f.rewards.find((r) => r.id === rewardId);
    if (!reward) return;
    play('tap');
    speak(`${reward.title} ? Ça coûte ${reward.cost} étoiles.`);
    const ok = await app.confirm(reward.title, `Échanger ${reward.cost} étoiles ? Papa ou maman devra dire oui.`, 'Je la veux !');
    if (!ok) return;
    const events = app.store.dispatch({ type: 'recompense/demander', childId: child.id, rewardId, now: app.now() });
    if (events.some((e) => e.type === 'demande_envoyee')) {
      play('etoile');
      speak('C’est demandé ! Va le dire à papa ou maman.');
      app.toast('Demande envoyée !', 'ok');
    }
  };

  return h('section.vue-boutique', null,
    h('div.solde', null, h('span', null, 'Mes étoiles'), stars(balance, 'geant')),
    pending.length
      ? h('div.en-attente', null, h('h3', null, 'En attente de papa ou maman'),
        pending.map((r) => h('div.ligne-attente', null, icon(r.icon, 'ico'), h('span', null, r.title), h('span.sablier', { 'aria-label': 'en attente' }))))
      : null,
    sorted.length === 0
      ? h('p.vide', null, 'Pas encore de récompense. Demande à papa ou maman d’en ajouter !')
      : h('div.grille-recompenses', null, sorted.map((r) => {
        const can = balance >= r.cost;
        const missing = r.cost - balance;
        return h('button', {
          class: `carte-recompense ${can ? 'possible' : 'bientot'}`,
          dataset: { recompense: r.id },
          'aria-label': `${r.title}, ${r.cost} étoiles${can ? '' : `, il en manque ${missing}`}`,
          onclick: () => (can ? void ask(r.id) : (play('erreur'), speak(`Encore ${missing} étoiles pour ${r.title} !`))),
        },
        icon(r.icon, 'ico-grand'),
        h('span.titre', null, r.title),
        stars(r.cost),
        can ? null : h('span.manque', { style: `--p:${Math.round((balance / r.cost) * 100)}%` }, h('i', null), h('small', null, `encore ${missing}`)));
      })),
    recent.length ? h('div.obtenues', null, h('h3', null, 'Déjà obtenues'), recent.map((r) => h('span.puce', null, icon(r.icon, 'ico-mini'), r.title))) : null);
}
