import type { Child, Task } from '../../core/types';
import { play } from '../../audio/sfx';
import { speak } from '../../audio/voice';
import type { App } from '../app';
import { h } from '../dom';
import { companion, icon } from '../widgets';

/** Minuteur visuel : un disque qui se vide, lisible sans savoir lire l'heure. */
export function openTimer(app: App, child: Child, task: Task, onDone: () => void): void {
  const total = task.minutes * 60_000;
  let remaining = total;
  let last = performance.now();
  let running = true;
  let finished = false;
  const disc = h('div.minuteur-disque', { role: 'timer', 'aria-label': `Minuteur ${task.minutes} minutes` });
  const label = h('span.minuteur-temps', null, '');
  const pause = h('button.btn.secondaire', { onclick: () => { running = !running; pause.textContent = running ? 'Pause' : 'Reprendre'; last = performance.now(); } }, 'Pause');
  const render = (): void => {
    const ratio = remaining / total;
    disc.style.setProperty('--reste', `${(ratio * 360).toFixed(1)}deg`);
    const s = Math.ceil(remaining / 1000);
    label.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  const tick = (): void => {
    const now = performance.now();
    if (running && !finished) {
      remaining = Math.max(0, remaining - (now - last));
      if (remaining === 0) {
        finished = true;
        play('cloche');
        speak('C’est l’heure ! Bravo !');
        disc.classList.add('fini');
        pause.remove();
      }
    }
    last = now;
    render();
  };
  const timer = setInterval(tick, 200);
  render();
  speak(`${task.label}. C’est parti pour ${task.minutes} minute${task.minutes > 1 ? 's' : ''} !`);
  const close = app.modal(
    h('div.minuteur', null,
      h('h2', null, task.label),
      h('div.minuteur-centre', null, disc, h('span.minuteur-ico', null, icon(task.icon, 'ico-grand')), companion(child.companion, 'content', 'compagnon minuteur-compagnon')),
      label,
      h('div.rangee', null,
        pause,
        h('button.btn.primaire', { onclick: () => { close(); onDone(); } }, 'C’est fait !'))),
    { onClose: () => clearInterval(timer), cls: 'modal-minuteur' },
  );
}
