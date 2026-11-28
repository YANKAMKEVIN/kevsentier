import type { ColorId, CompanionId } from '../../core/catalog';
import type { App, Screen } from '../app';
import { h } from '../dom';
import { colorPicker, companion, companionPicker, topbar } from '../widgets';

export function childEditor(app: App, childId: string | null): Screen {
  const child = app.family.children.find((c) => c.id === childId);
  if (!child) return { el: h('main', null, topbar('Introuvable', { back: () => app.back() })) };
  let name = child.name;
  let comp: CompanionId = child.companion;
  let color: ColorId = child.color;
  const routineIds = new Set(app.family.routines.filter((r) => r.childIds.includes(child.id)).map((r) => r.id));

  const save = (): void => {
    if (!name.trim()) return void app.toast('Le prénom est vide', 'erreur');
    app.store.dispatch({ type: 'enfant/modifier', childId: child.id, name, companion: comp, color });
    for (const r of app.family.routines) {
      const has = r.childIds.includes(child.id);
      const want = routineIds.has(r.id);
      if (has !== want) app.store.dispatch({ type: 'routine/enregistrer', routine: { ...r, childIds: want ? [...r.childIds, child.id] : r.childIds.filter((x) => x !== child.id) } });
    }
    app.toast('Enregistré', 'ok');
    app.back();
  };

  return {
    el: h('main.ecran-edition', null,
      topbar(`Profil de ${child.name}`, { back: () => app.back() }),
      h('div.formulaire', null,
        h('label.etiquette', null, 'Prénom', h('input.champ', { type: 'text', maxlength: '24', value: name, oninput: (e: Event) => { name = (e.target as HTMLInputElement).value; } })),
        h('div.etiquette', null, 'Compagnon', companionPicker(comp, (c) => { comp = c; })),
        h('div.etiquette', null, 'Couleur', colorPicker(color, (c) => { color = c; })),
        h('div.etiquette', null, 'Routines', h('div.choix-routines', null, app.family.routines.map((r) => {
          const b = h('button', { class: `puce-routine ${routineIds.has(r.id) ? 'actif' : ''}`, 'aria-pressed': String(routineIds.has(r.id)), onclick: () => {
            if (routineIds.has(r.id)) routineIds.delete(r.id); else routineIds.add(r.id);
            b.classList.toggle('actif', routineIds.has(r.id));
            b.setAttribute('aria-pressed', String(routineIds.has(r.id)));
          } }, r.title);
          return b;
        }))),
        h('div.actions-bas', null,
          h('button.btn.danger', { onclick: async () => {
            const ok = await app.confirm(`Supprimer ${child.name} ?`, 'Ses étoiles, son album et son historique seront effacés définitivement.', 'Supprimer', true);
            if (!ok) return;
            app.store.dispatch({ type: 'enfant/supprimer', childId: child.id });
            app.back();
          } }, 'Supprimer'),
          h('button.btn.primaire.enregistrer', { onclick: save }, 'Enregistrer')),
        h('div.apercu-enfant', { 'aria-hidden': 'true' }, companion(comp, 'bravo', 'compagnon')))),
    update() {},
  };
}
