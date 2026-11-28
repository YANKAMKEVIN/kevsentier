import { play } from '../audio/sfx';
import { buzz, h } from './dom';

export interface PinPad {
  el: HTMLElement;
  reset(): void;
  shake(): void;
  setDisabled(v: boolean): void;
}

/** Pavé numérique à 4 chiffres (gros boutons, clavier physique accepté). */
export function pinPad(onComplete: (pin: string) => void): PinPad {
  let value = '';
  let disabled = false;
  const dots = h('div.pin-points', { 'aria-live': 'polite', 'aria-label': '0 chiffre saisi' });
  const renderDots = (): void => {
    dots.replaceChildren(...[0, 1, 2, 3].map((i) => h('span', { class: i < value.length ? 'plein' : '' })));
    dots.setAttribute('aria-label', `${value.length} chiffre${value.length > 1 ? 's' : ''} saisi${value.length > 1 ? 's' : ''}`);
  };
  const press = (d: string): void => {
    if (disabled) return;
    if (d === 'del') value = value.slice(0, -1);
    else if (value.length < 4) value += d;
    play('tap');
    buzz(8);
    renderDots();
    if (value.length === 4) {
      const v = value;
      setTimeout(() => onComplete(v), 120);
    }
  };
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
  const pad = h('div.pin-pave', null, keys.map((k) =>
    k === ''
      ? h('span', null)
      : h('button', { class: `pin-touche ${k === 'del' ? 'effacer' : ''}`, 'aria-label': k === 'del' ? 'Effacer' : k, dataset: { touche: k }, onclick: () => press(k) }, k === 'del' ? '⌫' : k)));
  const onKey = (e: KeyboardEvent): void => {
    if (!document.body.contains(el)) return document.removeEventListener('keydown', onKey);
    if (/^\d$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('del');
  };
  document.addEventListener('keydown', onKey);
  const el = h('div.pin', null, dots, pad);
  renderDots();
  return {
    el,
    reset: () => { value = ''; renderDots(); },
    shake: () => {
      play('erreur');
      buzz(60);
      dots.classList.remove('secoue');
      void dots.offsetWidth;
      dots.classList.add('secoue');
    },
    setDisabled: (v) => { disabled = v; el.classList.toggle('bloque', v); },
  };
}
