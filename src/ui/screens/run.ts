import { scenePathD, sceneSvg } from '../../art';
import { COMPANIONS } from '../../core/catalog';
import { progressOf } from '../../core/progress';
import type { AppEvent, Routine, Task } from '../../core/types';
import { play } from '../../audio/sfx';
import { speak } from '../../audio/voice';
import type { App, Screen } from '../app';
import { art, buzz, h } from '../dom';
import { CHECK_SVG, SPEAK_SVG, TIMER_SVG, childColor, companion, icon, stars, topbar } from '../widgets';
import { celebrate } from './celebrate';
import { openTimer } from './timer';

const VB_W = 800;
const VB_H = 420;

/** L'écran phare : la routine vécue comme un sentier que parcourt le compagnon. */
export function runScreen(app: App, childId: string, routineId: string): Screen {
  const child = app.family.children.find((c) => c.id === childId);
  const routine0 = app.family.routines.find((r) => r.id === routineId);
  if (!child || !routine0) return { el: h('main', null, topbar('Introuvable', { back: () => app.back() })) };
  const day = app.today();
  const routine = (): Routine => app.family.routines.find((r) => r.id === routineId) ?? routine0;
  const done = (t: Task): boolean => app.family.logs[day]?.[childId]?.[routineId]?.done[t.id] !== undefined;
  const reduce = (): boolean => app.family.settings.reduceMotion;

  let selected: string | null = progressOf(app.family, day, childId, routine()).nextTaskId;
  let walker = progressOf(app.family, day, childId, routine()).ratio;
  let raf = 0;

  /* ---------------------------- Scène et sentier ---------------------------- */
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', scenePathD(routine().scene));
  const marks = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  marks.setAttribute('viewBox', `0 0 ${VB_W} ${VB_H}`);
  marks.setAttribute('class', 'jalons');
  marks.setAttribute('aria-hidden', 'true');
  const ghost = path.cloneNode() as SVGPathElement;
  ghost.setAttribute('class', 'sentier-fantome');
  marks.appendChild(ghost);
  const buddy = h('div.marcheur', null, companion(child.companion, 'content', 'compagnon'));
  const scene = h('div.scene', null, art(sceneSvg(routine().scene), 'scene-fond'), marks, buddy);

  const pointAt = (ratio: number): { x: number; y: number } => {
    const len = ghost.getTotalLength?.() ?? 0;
    if (!len) return { x: 60 + ratio * 680, y: 300 };
    const p = ghost.getPointAtLength(Math.max(0, Math.min(1, ratio)) * len);
    return { x: p.x, y: p.y };
  };

  const placeBuddy = (ratio: number): void => {
    const p = pointAt(ratio);
    buddy.style.left = `${(p.x / VB_W) * 100}%`;
    buddy.style.top = `${(p.y / VB_H) * 100}%`;
  };

  const drawMarks = (): void => {
    for (const el of [...marks.querySelectorAll('.jalon')]) el.remove();
    const tasks = routine().tasks;
    tasks.forEach((t, i) => {
      const p = pointAt((i + 1) / tasks.length);
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      const last = i === tasks.length - 1;
      g.setAttribute('class', `jalon ${done(t) ? 'fait' : ''} ${t.id === selected ? 'courant' : ''} ${last ? 'arrivee' : ''}`);
      g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
      g.innerHTML = last
        ? '<path d="M-2 0V-46" class="mat"/><path d="M-2 -46 L26 -38 L-2 -28z" class="fanion"/><circle r="11" class="pierre"/>'
        : '<circle r="11" class="pierre"/><circle r="5" class="coeur"/>';
      marks.appendChild(g);
    });
  };

  const walkTo = (target: number): void => {
    cancelAnimationFrame(raf);
    const from = walker;
    if (reduce() || Math.abs(target - from) < 0.001) {
      walker = target;
      placeBuddy(target);
      return;
    }
    const t0 = performance.now();
    const dur = 900;
    buddy.classList.add('marche');
    const step = (now: number): void => {
      const k = Math.min(1, (now - t0) / dur);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      walker = from + (target - from) * e;
      placeBuddy(walker);
      if (k < 1) raf = requestAnimationFrame(step);
      else buddy.classList.remove('marche');
    };
    raf = requestAnimationFrame(step);
  };

  /* ------------------------------ Tâche courante ----------------------------- */
  const panel = h('section.panneau-tache', { 'aria-live': 'polite' });
  const strip = h('div.bande-taches', { role: 'list', 'aria-label': 'Toutes les étapes' });
  const starsSlot = h('span.slot-etoiles', null, stars(app.family.stars[childId] ?? 0, 'gros'));

  const toggle = (taskId: string): void => {
    app.store.dispatch({ type: 'tache/basculer', day, childId, routineId, taskId, now: app.now() });
  };

  const renderPanel = (): void => {
    const r = routine();
    const p = progressOf(app.family, day, childId, r);
    if (p.complete) {
      panel.replaceChildren(h('div.panneau-fini', null, companion(child.companion, 'bravo', 'compagnon moyen'), h('p', null, 'Routine terminée !'),
        h('button.btn.primaire.enorme', { onclick: () => app.back() }, 'Retour')));
      return;
    }
    const t = r.tasks.find((x) => x.id === selected) ?? r.tasks.find((x) => !done(x)) ?? r.tasks[0]!;
    selected = t.id;
    const idx = r.tasks.indexOf(t);
    const isDone = done(t);
    panel.replaceChildren(
      h('div.tache-carte', { class: isDone ? 'faite' : '', dataset: { tache: t.id } },
        h('span.etape', null, `Étape ${idx + 1} sur ${r.tasks.length}`),
        h('button.tache-illu', { 'aria-label': `Écouter : ${t.label}`, onclick: () => speak(t.label) }, icon(t.icon, 'ico-geant'), art(SPEAK_SVG, 'ico-ui ecoute')),
        h('h2.tache-label', null, t.label),
        h('div.tache-actions', null,
          t.minutes > 0 && !isDone
            ? h('button.btn.secondaire.minuteur', { onclick: () => openTimer(app, child, t, () => toggle(t.id)) }, art(TIMER_SVG, 'ico-ui'), `${t.minutes} min`)
            : null,
          isDone
            ? h('button.btn.secondaire', { onclick: () => toggle(t.id) }, 'Pas encore fait')
            : h('button.btn.primaire.enorme.fait', { onclick: (e: Event) => { buzz(18); flyStar(e.currentTarget as HTMLElement); toggle(t.id); } }, art(CHECK_SVG, 'ico-ui'), 'C’est fait !'))));
  };

  const renderStrip = (): void => {
    const r = routine();
    strip.replaceChildren(...r.tasks.map((t, i) =>
      h('button', {
        class: `pastille-tache ${done(t) ? 'faite' : ''} ${t.id === selected ? 'courante' : ''}`,
        role: 'listitem',
        'aria-label': `${i + 1}. ${t.label}${done(t) ? ' (fait)' : ''}`,
        dataset: { tache: t.id },
        onclick: () => { play('tap'); selected = t.id; speak(t.label); renderPanel(); renderStrip(); drawMarks(); },
      }, icon(t.icon, 'ico'), done(t) ? art(CHECK_SVG, 'coche') : null)));
  };

  const flyStar = (from: HTMLElement): void => {
    if (reduce()) return;
    const a = from.getBoundingClientRect();
    const b = starsSlot.getBoundingClientRect();
    const s = h('span.etoile-vol', { style: `left:${a.left + a.width / 2}px;top:${a.top}px` });
    document.body.appendChild(s);
    requestAnimationFrame(() => {
      s.style.transform = `translate(${b.left + 20 - (a.left + a.width / 2)}px, ${b.top + 10 - a.top}px) scale(.6)`;
      s.style.opacity = '0.2';
    });
    setTimeout(() => s.remove(), 750);
  };

  const comp = COMPANIONS.find((c) => c.id === child.companion);
  const el = h('main.ecran-routine', { style: `--c:${childColor(child)}`, dataset: { scene: routine().scene } },
    topbar(routine().title, { back: () => app.back(), right: starsSlot, cls: 'barre-routine' }),
    scene,
    panel,
    strip,
    h('p.astuce', null, comp ? `${comp.name} avance d’un pas à chaque étape.` : ''));

  renderPanel();
  renderStrip();
  // Le chemin doit être dans le DOM pour être mesuré.
  requestAnimationFrame(() => { placeBuddy(walker); drawMarks(); });
  setTimeout(() => { const t = routine().tasks.find((x) => x.id === selected); if (t) speak(t.label); }, 400);

  return {
    el,
    update(events: AppEvent[]): void {
      const mine = events.filter((e) => 'childId' in e && e.childId === childId);
      const finished = mine.find((e) => e.type === 'routine_terminee');
      for (const e of mine) {
        if (e.type === 'tache_faite') { play('tache'); setTimeout(() => play('etoile'), 260); }
        if (e.type === 'tache_annulee') play('annule');
      }
      const p = progressOf(app.family, day, childId, routine());
      if (mine.some((e) => e.type === 'tache_faite')) selected = p.nextTaskId;
      starsSlot.replaceChildren(stars(app.family.stars[childId] ?? 0, 'gros bondit'));
      renderPanel();
      renderStrip();
      drawMarks();
      walkTo(p.ratio);
      if (finished && finished.type === 'routine_terminee') {
        buddy.replaceChildren(companion(child.companion, 'bravo', 'compagnon'));
        setTimeout(() => celebrate(app, child, routine(), finished), reduce() ? 50 : 950);
      } else if (selected) {
        const t = routine().tasks.find((x) => x.id === selected);
        if (t && mine.some((e) => e.type === 'tache_faite')) setTimeout(() => speak(t.label), 700);
      }
    },
    destroy(): void {
      cancelAnimationFrame(raf);
    },
  };
}
