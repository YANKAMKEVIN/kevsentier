import { lockedStickerSvg, stickerSvg } from '../../art';
import { STICKERS, colorHex } from '../../core/catalog';
import type { AppEvent, Child, Routine } from '../../core/types';
import { play } from '../../audio/sfx';
import { speak } from '../../audio/voice';
import type { App } from '../app';
import { art, h } from '../dom';
import { companion, stars } from '../widgets';

const CONFETTI = ['#ff7a6b', '#ffc23d', '#3ec99a', '#4aa8ff', '#a78bfa', '#ff8fc4'];

/** Fête de fin de routine : bonus d'étoiles puis autocollant à retourner. */
export function celebrate(app: App, child: Child, routine: Routine, ev: Extract<AppEvent, { type: 'routine_terminee' }>): void {
  play('fanfare');
  speak(`Bravo ${child.name} ! ${routine.title} : c’est terminé !`);
  const info = STICKERS.find((s) => s.id === ev.sticker)!;
  const confetti = h('div.confettis', { 'aria-hidden': 'true' });
  if (!app.family.settings.reduceMotion) {
    for (let i = 0; i < 36; i++) {
      confetti.appendChild(h('i', { style: `--x:${(i * 37) % 100}%;--d:${(i % 7) * 0.12}s;--r:${(i * 53) % 360}deg;--c:${CONFETTI[i % CONFETTI.length]};--dur:${2.2 + (i % 5) * 0.3}s` }));
    }
  }
  const card = h('button.carte-autocollant', { 'aria-label': 'Retourner la carte surprise', dataset: { sticker: ev.sticker } },
    h('span.face.dos', null, art(lockedStickerSvg(), 'autocollant'), h('span.indice', null, 'Touche-moi !')),
    h('span.face.recto', null, art(stickerSvg(ev.sticker), 'autocollant'), h('span.nom-autocollant', null, info.name),
      h('span', { class: `badge ${ev.nouveau ? 'nouveau' : 'double'}` }, ev.nouveau ? 'Nouveau !' : 'Encore un !')));
  const done = h('button.btn.primaire.enorme.cache', { onclick: () => { close(); app.back(); } }, 'Super !');
  card.addEventListener('click', () => {
    if (card.classList.contains('retournee')) return;
    card.classList.add('retournee');
    play('autocollant');
    speak(ev.nouveau ? `Un nouvel autocollant : ${info.name} !` : `${info.name}, encore un !`);
    done.classList.remove('cache');
  });
  const close = app.modal(
    h('div.fete', { style: `--c:${colorHex(child.color)}` },
      confetti,
      companion(child.companion, 'bravo', 'compagnon fete-compagnon'),
      h('h2', null, `Bravo ${child.name} !`),
      h('p.fete-sous', null, `${routine.title} : terminé`),
      h('div.fete-bonus', null, h('span', null, 'Bonus'), stars(ev.bonus, 'gros')),
      card,
      done),
    { cls: 'modal-fete' },
  );
}
