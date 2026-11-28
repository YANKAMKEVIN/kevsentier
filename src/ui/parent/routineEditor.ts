import { sceneSvg } from '../../art';
import { SCENES } from '../../core/catalog';
import { WEEKDAY_LONG, WEEKDAY_SHORT } from '../../core/dates';
import { MAX_TASKS, templateByKey } from '../../core/family';
import type { Routine, Task } from '../../core/types';
import { play } from '../../audio/sfx';
import type { App, Screen } from '../app';
import { art, h } from '../dom';
import { PLUS_SVG, childColor, companion, icon, iconPicker, topbar } from '../widgets';

const MINUTES = [0, 1, 2, 3, 5, 10, 15, 20, 30];

/** Éditeur complet d'une routine (copie de travail, enregistrée d'un bloc). */
export function routineEditor(app: App, routineId: string | null, templateKey?: string): Screen {
  const f = app.family;
  const existing = routineId ? f.routines.find((r) => r.id === routineId) : undefined;
  const tpl = templateKey ? templateByKey(templateKey) : undefined;
  const draft: Routine = existing
    ? structuredClone(existing)
    : {
      id: '',
      title: tpl?.title ?? '',
      scene: tpl?.scene ?? 'jardin',
      childIds: f.children.map((c) => c.id),
      days: tpl ? [...tpl.days] : [true, true, true, true, true, true, true],
      time: tpl?.time ?? '17:00',
      tasks: (tpl?.tasks ?? []).map((t) => ({ id: '', label: t.label, icon: t.icon, minutes: t.minutes })),
      starsPerTask: 1,
      bonusStars: 3,
    };

  const root = h('main.ecran-edition');
  const tasksBox = h('div.liste-etapes');

  const renderTasks = (): void => {
    tasksBox.replaceChildren(...draft.tasks.map((t, i) => taskRow(t, i)),
      draft.tasks.length < MAX_TASKS
        ? h('button.btn.secondaire.ajout-etape', { onclick: () => { draft.tasks.push({ id: '', label: '', icon: 'etoile', minutes: 0 }); renderTasks(); tasksBox.querySelector<HTMLInputElement>('.ligne-etape:last-of-type input')?.focus(); } }, art(PLUS_SVG, 'ico-ui'), 'Ajouter une étape')
        : h('p.petit', null, `${MAX_TASKS} étapes maximum : une routine courte marche mieux.`));
  };

  const taskRow = (t: Task, i: number): HTMLElement => {
    const move = (d: number): void => {
      const j = i + d;
      if (j < 0 || j >= draft.tasks.length) return;
      [draft.tasks[i], draft.tasks[j]] = [draft.tasks[j]!, draft.tasks[i]!];
      play('tap');
      renderTasks();
    };
    return h('div.ligne-etape', { dataset: { index: String(i) } },
      h('button.etape-icone', { 'aria-label': `Image de l’étape ${i + 1}`, onclick: () => pickIcon(t) }, icon(t.icon, 'ico')),
      h('input.champ', { type: 'text', maxlength: '40', value: t.label, placeholder: 'Ex. : Je range mon cartable', 'aria-label': `Étape ${i + 1}`, oninput: (e: Event) => { t.label = (e.target as HTMLInputElement).value; } }),
      h('select.champ.minutes', { 'aria-label': 'Minuteur', onchange: (e: Event) => { t.minutes = Number((e.target as HTMLSelectElement).value); } },
        MINUTES.map((m) => h('option', { value: String(m), selected: m === t.minutes }, m === 0 ? 'Sans minuteur' : `${m} min`))),
      h('div.etape-ordre', null,
        h('button.btn-mini', { 'aria-label': 'Monter', disabled: i === 0, onclick: () => move(-1) }, '↑'),
        h('button.btn-mini', { 'aria-label': 'Descendre', disabled: i === draft.tasks.length - 1, onclick: () => move(1) }, '↓'),
        h('button.btn-mini.supprimer', { 'aria-label': 'Supprimer l’étape', onclick: () => { draft.tasks.splice(i, 1); renderTasks(); } }, '×')));
  };

  const pickIcon = (t: Task): void => {
    const close = app.modal(h('div.choix-image-modal', null, h('h2', null, 'Choisir l’image'),
      iconPicker(t.icon, (id) => { t.icon = id; if (!t.label.trim()) t.label = ''; close(); renderTasks(); })), { cls: 'modal-large' });
  };

  const save = (): void => {
    const title = draft.title.trim();
    if (!title) return void (app.toast('Donnez un nom à la routine', 'erreur'), root.querySelector<HTMLInputElement>('#titre-routine')?.focus());
    draft.tasks = draft.tasks.filter((t) => t.label.trim());
    if (draft.tasks.length === 0) return void app.toast('Ajoutez au moins une étape', 'erreur');
    if (!draft.days.some(Boolean)) return void app.toast('Choisissez au moins un jour', 'erreur');
    app.store.dispatch({ type: 'routine/enregistrer', routine: draft });
    app.toast('Routine enregistrée', 'ok');
    app.back();
  };

  const scenes = h('div.choix-scenes', { role: 'radiogroup', 'aria-label': 'Décor' });
  const renderScenes = (): void => {
    scenes.replaceChildren(...SCENES.map((s) => h('button', { class: `choix-scene ${s.id === draft.scene ? 'actif' : ''}`, role: 'radio', 'aria-checked': String(s.id === draft.scene), 'aria-label': s.label, onclick: () => { draft.scene = s.id; renderScenes(); } },
      art(sceneSvg(s.id), 'vignette'), h('small', null, s.label))));
  };

  const days = h('div.choix-jours', null, draft.days.map((on, i) => {
    const b = h('button', { class: `jour ${on ? 'actif' : ''}`, 'aria-pressed': String(on), 'aria-label': WEEKDAY_LONG[i], onclick: () => { draft.days[i] = !draft.days[i]; b.classList.toggle('actif', draft.days[i]); b.setAttribute('aria-pressed', String(draft.days[i])); } }, WEEKDAY_SHORT[i]);
    return b;
  }));

  const kids = h('div.choix-enfants', null, f.children.map((c) => {
    const on = draft.childIds.includes(c.id);
    const b = h('button', { class: `enfant-puce ${on ? 'actif' : ''}`, style: `--c:${childColor(c)}`, 'aria-pressed': String(on), onclick: () => {
      draft.childIds = draft.childIds.includes(c.id) ? draft.childIds.filter((x) => x !== c.id) : [...draft.childIds, c.id];
      const now = draft.childIds.includes(c.id);
      b.classList.toggle('actif', now);
      b.setAttribute('aria-pressed', String(now));
    } }, companion(c.companion, 'content', 'compagnon mini'), c.name);
    return b;
  }));

  const stepper = (label: string, get: () => number, set: (n: number) => void, min: number, max: number): HTMLElement => {
    const v = h('b.stepper-val', null, String(get()));
    const upd = (d: number): void => { set(Math.max(min, Math.min(max, get() + d))); v.textContent = String(get()); };
    return h('div.ligne-stepper', null, h('span', null, label), h('div.stepper', null, h('button.rond', { 'aria-label': `${label} : moins`, onclick: () => upd(-1) }, '−'), v, h('button.rond', { 'aria-label': `${label} : plus`, onclick: () => upd(1) }, '+')));
  };

  renderScenes();
  renderTasks();
  root.append(
    topbar(existing ? 'Modifier la routine' : 'Nouvelle routine', { back: () => app.back() }),
    h('div.formulaire', null,
      h('label.etiquette', null, 'Nom', h('input.champ', { id: 'titre-routine', type: 'text', maxlength: '30', value: draft.title, placeholder: 'Ex. : Le matin', oninput: (e: Event) => { draft.title = (e.target as HTMLInputElement).value; } })),
      h('div.deux-colonnes', null,
        h('label.etiquette', null, 'Heure', h('input.champ', { type: 'time', value: draft.time, onchange: (e: Event) => { draft.time = (e.target as HTMLInputElement).value || draft.time; } })),
        h('div.etiquette', null, 'Jours', days)),
      h('div.etiquette', null, 'Pour qui ?', f.children.length ? kids : h('small', null, 'Ajoutez d’abord un enfant.')),
      h('div.etiquette', null, 'Décor', scenes),
      h('h2', null, 'Étapes'),
      h('p.aide', null, 'Une image par étape : c’est elle que l’enfant reconnaît. Le minuteur affiche un disque qui se vide.'),
      tasksBox,
      h('h2', null, 'Étoiles'),
      stepper('Par étape', () => draft.starsPerTask, (n) => { draft.starsPerTask = n; }, 0, 5),
      stepper('Bonus de fin', () => draft.bonusStars, (n) => { draft.bonusStars = n; }, 0, 20),
      h('div.actions-bas', null,
        existing ? h('button.btn.secondaire', { onclick: () => { app.store.dispatch({ type: 'routine/dupliquer', routineId: existing.id }); app.toast('Copie créée', 'ok'); app.back(); } }, 'Dupliquer') : null,
        existing ? h('button.btn.danger', { onclick: async () => { if (await app.confirm('Supprimer la routine ?', `« ${existing.title} » disparaîtra pour tous les enfants.`, 'Supprimer', true)) { app.store.dispatch({ type: 'routine/supprimer', routineId: existing.id }); app.back(); } } }, 'Supprimer') : null,
        h('button.btn.primaire.enregistrer', { onclick: save }, 'Enregistrer'))));
  return { el: root, update() {} };
}
