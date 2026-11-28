import { adultChallenge, checkPin, lockoutMs, makeLock } from '../../core/lock';
import type { App, Screen } from '../app';
import { h } from '../dom';
import { pinPad } from '../pinpad';
import { topbar } from '../widgets';

let failures = 0;
let blockedUntil = 0;

/** Porte de l'espace parents. */
export function gateScreen(app: App): Screen {
  const msg = h('p.pin-message', { 'aria-live': 'assertive' }, 'Entrez votre code parent');
  const pad = pinPad(async (pin) => {
    const lock = app.family.lock;
    if (!lock) return app.unlockParent();
    if (await checkPin(lock, pin)) {
      failures = 0;
      app.unlockParent();
      return;
    }
    failures += 1;
    pad.shake();
    pad.reset();
    const wait = lockoutMs(failures);
    if (wait > 0) {
      blockedUntil = Date.now() + wait;
      pad.setDisabled(true);
      msg.textContent = `Code incorrect. Patientez ${Math.round(wait / 1000)} s.`;
      setTimeout(() => { pad.setDisabled(false); msg.textContent = 'Entrez votre code parent'; }, wait);
    } else msg.textContent = 'Code incorrect, réessayez';
  });
  if (Date.now() < blockedUntil) {
    pad.setDisabled(true);
    setTimeout(() => pad.setDisabled(false), blockedUntil - Date.now());
  }
  const forgot = h('button.lien', { onclick: () => recover(app) }, 'Code oublié ?');
  return {
    el: h('main.ecran-verrou', null,
      topbar('Espace parents', { back: () => app.back() }),
      h('div.verrou-corps', null, h('div.cadenas', { 'aria-hidden': 'true' }), msg, pad.el, forgot)),
    update() {},
  };
}

/** Réinitialisation : question réservée aux adultes, puis nouveau code. */
function recover(app: App): void {
  const ch = adultChallenge(Math.floor(Math.random() * 1000));
  const input = h('input.champ', { type: 'number', inputmode: 'numeric', 'aria-label': 'Réponse', placeholder: '?' });
  const err = h('p.erreur', null);
  const body = h('div.recup', null,
    h('h2', null, 'Question pour les grands'),
    h('p', null, `Combien font ${ch.question} ?`),
    input, err,
    h('button.btn.primaire', {
      onclick: () => {
        if (Number(input.value) !== ch.answer) { err.textContent = 'Ce n’est pas ça.'; return; }
        close();
        chooseNewPin(app, (pin) => {
          void makeLock(pin).then((lock) => {
            app.store.dispatch({ type: 'verrou/definir', lock });
            app.toast('Nouveau code enregistré', 'ok');
            app.unlockParent();
          });
        });
      },
    }, 'Valider'));
  const close = app.modal(body);
}

export function chooseNewPin(app: App, done: (pin: string) => void): void {
  let first = '';
  const title = h('h2', null, 'Nouveau code à 4 chiffres');
  const pad = pinPad((pin) => {
    if (!first) {
      first = pin;
      title.textContent = 'Confirmez le code';
      pad.reset();
      return;
    }
    if (pin !== first) {
      first = '';
      title.textContent = 'Les codes diffèrent. Recommencez';
      pad.shake();
      pad.reset();
      return;
    }
    close();
    done(pin);
  });
  const close = app.modal(h('div.nouveau-code', null, title, pad.el));
}
