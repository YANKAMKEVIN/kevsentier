import { companionSvg, iconSvg, starSvg } from '../art';
import { CHILD_COLORS, COMPANIONS, ICONS, colorHex, type ColorId, type CompanionId, type IconId, type Mood } from '../core/catalog';
import type { Child } from '../core/types';
import { art, h } from './dom';
import { play } from '../audio/sfx';

/** Anneau de progression (SVG) avec contenu centré. */
export function ring(ratio: number, color: string, inner: Node | null, size = 64): HTMLElement {
  const r = 26;
  const c = 2 * Math.PI * r;
  const wrap = h('span.anneau', { style: `--taille:${size}px` });
  wrap.innerHTML = `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="${r}" class="fond"/><circle cx="30" cy="30" r="${r}" class="plein" stroke="${color}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - Math.max(0, Math.min(1, ratio)))).toFixed(1)}"/></svg>`;
  if (inner) wrap.appendChild(h('span.anneau-centre', null, inner));
  return wrap;
}

export function stars(n: number, cls = ''): HTMLElement {
  return h('span', { class: `etoiles ${cls}`, 'aria-label': `${n} étoiles` }, art(starSvg(), 'etoile-ico'), h('b', null, String(n)));
}

export function companion(id: CompanionId, mood: Mood = 'content', cls = 'compagnon'): HTMLElement {
  return art(companionSvg(id, mood), cls);
}

export function icon(id: IconId, cls = 'ico'): HTMLElement {
  return art(iconSvg(id), cls);
}

export function childColor(c: Child): string {
  return colorHex(c.color);
}

export function topbar(title: string, opts: { back?: () => void; right?: Node | null; cls?: string } = {}): HTMLElement {
  return h('header', { class: `barre ${opts.cls ?? ''}` },
    opts.back ? h('button.rond', { 'aria-label': 'Retour', onclick: () => { play('tap'); opts.back?.(); } }, art(BACK_SVG, 'ico-ui')) : h('span.rond-vide', null),
    h('h1', null, title),
    opts.right ?? h('span.rond-vide', null));
}

export const BACK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const LOCK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
export const SPEAK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
export const TIMER_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 9.5v4.5l3 2M9.5 3h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
export const CHECK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const PLUS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
export const HOME_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-6.5 8 6.5v8.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" fill="currentColor"/></svg>';

/** Grille de choix d'icône (éditeurs parents). */
export function iconPicker(selected: IconId, onPick: (id: IconId) => void): HTMLElement {
  const grid = h('div.grille-icones', { role: 'listbox', 'aria-label': 'Choisir une image' });
  for (const i of ICONS) {
    const b = h('button', { class: `choix-icone ${i.id === selected ? 'actif' : ''}`, 'aria-label': i.label, title: i.label, 'aria-selected': String(i.id === selected), dataset: { icone: i.id }, onclick: () => {
      for (const o of grid.querySelectorAll('.choix-icone')) { o.classList.remove('actif'); o.setAttribute('aria-selected', 'false'); }
      b.classList.add('actif');
      b.setAttribute('aria-selected', 'true');
      play('tap');
      onPick(i.id);
    } }, icon(i.id));
    grid.appendChild(b);
  }
  return grid;
}

export function companionPicker(selected: CompanionId, onPick: (id: CompanionId) => void): HTMLElement {
  const row = h('div.choix-compagnons', { role: 'radiogroup', 'aria-label': 'Compagnon' });
  const render = (sel: CompanionId): void => {
    row.replaceChildren(...COMPANIONS.map((c) =>
      h('button', { class: `choix-compagnon ${c.id === sel ? 'actif' : ''}`, role: 'radio', 'aria-checked': String(c.id === sel), 'aria-label': `${c.name}, le ${c.species}`, style: `--c:${c.color}`, onclick: () => { play('tap'); render(c.id); onPick(c.id); } },
        companion(c.id, c.id === sel ? 'bravo' : 'content', 'compagnon'),
        h('span', null, c.name))));
  };
  render(selected);
  return row;
}

export function colorPicker(selected: ColorId, onPick: (id: ColorId) => void): HTMLElement {
  const row = h('div.choix-couleurs', { role: 'radiogroup', 'aria-label': 'Couleur' });
  const render = (sel: ColorId): void => {
    row.replaceChildren(...CHILD_COLORS.map((c) =>
      h('button', { class: `pastille ${c.id === sel ? 'actif' : ''}`, role: 'radio', 'aria-checked': String(c.id === sel), 'aria-label': c.id, style: `--c:${c.hex}`, onclick: () => { render(c.id); onPick(c.id); } })));
  };
  render(selected);
  return row;
}

export function greeting(name: string, ts: number): string {
  const hr = new Date(ts).getHours();
  if (hr < 5 || hr >= 21) return `Bonne nuit, ${name}`;
  if (hr < 12) return `Bonjour, ${name} !`;
  if (hr < 18) return `Coucou, ${name} !`;
  return `Bonsoir, ${name} !`;
}
export const FLAME_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.8 3.2 4.8 5.4 4.8 10.2A4.8 4.8 0 0 1 12 21.5a4.8 4.8 0 0 1-4.8-4.8c0-2.4 1.3-3.8 2.3-4.9.3 1.5 1 2.4 1.9 2.7-.6-3.4.3-6.7.6-12z" fill="#ff8a3d"/><path d="M12 21.5a2.6 2.6 0 0 1-2.6-2.6c0-1.6 1.3-2.4 2-3.6.4 1.1 1 1.6 1.7 1.8a2.6 2.6 0 0 1-1.1 4.4z" fill="#ffd25e"/></svg>';
