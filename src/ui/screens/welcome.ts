import { logoSvg, sceneSvg } from '../../art';
import { COMPANIONS, type ColorId, type CompanionId } from '../../core/catalog';
import { makeLock } from '../../core/lock';
import { ROUTINE_TEMPLATES } from '../../core/templates';
import { play } from '../../audio/sfx';
import type { App, Screen } from '../app';
import { art, h } from '../dom';
import { pinPad } from '../pinpad';
import { CHECK_SVG, colorPicker, companion, companionPicker, icon } from '../widgets';

type Step = 'accueil' | 'code' | 'enfant' | 'routines' | 'pret';

/** Premier lancement : code parent, premier enfant, routines de départ. */
export function welcomeScreen(app: App): Screen {
  const firstTime = app.family.children.length === 0;
  let step: Step = firstTime ? 'accueil' : 'enfant';
  let name = '';
  let comp: CompanionId = COMPANIONS[app.family.children.length % COMPANIONS.length]!.id;
  let color: ColorId = (['corail', 'ciel', 'menthe', 'lilas', 'soleil', 'rose'] as const)[app.family.children.length % 6]!;
  const chosen = new Set<string>(['matin', 'soir']);
  let pinFirst = '';

  const root = h('main.ecran-bienvenue');
  const go = (s: Step): void => {
    step = s;
    play('page');
    render();
  };

  const dots = (): HTMLElement => {
    const order: Step[] = ['code', 'enfant', 'routines'];
    const i = order.indexOf(step);
    return h('div.etapes', { 'aria-hidden': 'true' }, order.map((_, k) => h('span', { class: k <= i ? 'faite' : '' })));
  };

  const render = (): void => {
    root.replaceChildren(content());
    root.querySelector<HTMLElement>('input')?.focus({ preventScroll: true });
  };

  const content = (): HTMLElement => {
    switch (step) {
      case 'accueil':
        return h('section.bienvenue-intro', null,
          art(sceneSvg('aube'), 'bienvenue-scene'),
          art(logoSvg(), 'logo grand'),
          h('h1', null, 'Kevsentier'),
          h('p.accroche', null, 'Les routines du quotidien, un petit pas après l’autre.'),
          h('ul.atouts', null,
            h('li', null, icon('reveil', 'ico'), h('span', null, h('b', null, 'Des images, pas des mots'), ' : même les petits qui ne lisent pas savent quoi faire.')),
            h('li', null, icon('etoile', 'ico'), h('span', null, h('b', null, 'Des étoiles et un album'), ' à remplir : la motivation sans les cris.')),
            h('li', null, icon('calin', 'ico'), h('span', null, h('b', null, 'Vous gardez la main'), ' : routines, récompenses et bilan de la semaine.'))),
          h('button.btn.primaire.enorme', { onclick: () => go('code') }, 'Commencer'),
          h('p.petit', null, 'Tout reste sur cet appareil. Aucun compte, aucune publicité.'));
      case 'code': {
        const title = h('h2', null, pinFirst ? 'Confirmez le code' : 'Un code pour l’espace parents');
        const pad = pinPad((pin) => {
          if (!pinFirst) { pinFirst = pin; render(); return; }
          if (pin !== pinFirst) { pinFirst = ''; title.textContent = 'Les codes diffèrent. Recommencez'; pad.shake(); pad.reset(); return; }
          void makeLock(pin).then((lock) => { app.store.dispatch({ type: 'verrou/definir', lock }); go('enfant'); });
        });
        return h('section.bienvenue-etape', null, dots(), title,
          h('p', null, 'Il évite que les enfants changent les routines ou s’offrent des récompenses.'),
          pad.el,
          h('button.lien', { onclick: () => go('enfant') }, 'Plus tard'));
      }
      case 'enfant': {
        const input = h('input.champ.grand', { type: 'text', maxlength: '24', value: name, placeholder: 'Prénom', 'aria-label': 'Prénom de l’enfant', autocomplete: 'off', oninput: (e: Event) => { name = (e.target as HTMLInputElement).value; next.disabled = !name.trim(); } });
        const next = h('button.btn.primaire.enorme', { disabled: !name.trim(), onclick: () => go('routines') }, 'Continuer');
        return h('section.bienvenue-etape', null, firstTime ? dots() : null,
          h('h2', null, firstTime ? 'Qui va suivre le sentier ?' : 'Un nouvel aventurier'),
          input,
          h('h3', null, 'Son compagnon de route'),
          companionPicker(comp, (c) => { comp = c; }),
          h('h3', null, 'Sa couleur'),
          colorPicker(color, (c) => { color = c; }),
          next,
          firstTime ? null : h('button.lien', { onclick: () => app.back() }, 'Annuler'));
      }
      case 'routines':
        return h('section.bienvenue-etape', null, firstTime ? dots() : null,
          h('h2', null, `Les routines de ${name.trim() || 'votre enfant'}`),
          h('p', null, 'Choisissez un point de départ, vous pourrez tout modifier ensuite.'),
          h('div.choix-modeles', null, ROUTINE_TEMPLATES.map((t) => {
            const b = h('button', { class: `modele ${chosen.has(t.key) ? 'actif' : ''}`, 'aria-pressed': String(chosen.has(t.key)), dataset: { modele: t.key },
              onclick: () => { if (chosen.has(t.key)) chosen.delete(t.key); else chosen.add(t.key); b.classList.toggle('actif'); b.setAttribute('aria-pressed', String(chosen.has(t.key))); play('tap'); } },
            art(sceneSvg(t.scene), 'vignette'),
            h('span.modele-texte', null, h('b', null, t.title), h('small', null, `${t.tasks.length} étapes · ${t.pitch}`)),
            h('span.coche-ronde', null, art(CHECK_SVG, 'ico-ui')));
            return b;
          })),
          h('button.btn.primaire.enorme', { onclick: finish }, 'C’est prêt !'));
      case 'pret': {
        const child = app.family.children[app.family.children.length - 1];
        return h('section.bienvenue-pret', null,
          companion(comp, 'bravo', 'compagnon geant flotte'),
          h('h2', null, `${child?.name ?? name} et ${COMPANIONS.find((c) => c.id === comp)?.name} sont prêts !`),
          h('p', null, 'Les étoiles s’échangent contre des récompenses que vous choisissez. On en a préparé quelques-unes.'),
          h('button.btn.primaire.enorme', { onclick: () => app.home() }, 'C’est parti !'),
          h('button.btn.secondaire', { onclick: () => { name = ''; chosen.clear(); chosen.add('matin'); chosen.add('soir'); comp = COMPANIONS[app.family.children.length % 6]!.id; go('enfant'); } }, 'Ajouter un autre enfant'));
      }
    }
  };

  const finish = (): void => {
    app.store.dispatch({ type: 'enfant/ajouter', name, companion: comp, color, now: app.now(), templates: [...chosen] });
    if (app.family.rewards.length === 0) app.store.dispatch({ type: 'recompense/defaut' });
    play('fanfare');
    go('pret');
  };

  render();
  return { el: root, update() {} };
}
