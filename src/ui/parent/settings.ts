import { emptyFamily } from '../../core/family';
import { makeLock } from '../../core/lock';
import { SaveError, deserialize, serialize } from '../../core/save';
import { exportFileName } from '../../app/storage';
import type { Settings } from '../../core/types';
import type { App } from '../app';
import { h } from '../dom';
import { chooseNewPin } from '../screens/gate';

declare const __APP_VERSION__: string;

export function settingsTab(app: App): HTMLElement {
  const s = app.family.settings;
  const toggle = (key: 'sound' | 'voice' | 'reduceMotion', label: string, hint: string): HTMLElement => {
    const input = h('input', { type: 'checkbox', checked: s[key], role: 'switch', onchange: (e: Event) => {
      const patch: Partial<Settings> = { [key]: (e.target as HTMLInputElement).checked };
      app.store.dispatch({ type: 'reglages/modifier', patch });
    } });
    return h('label.reglage', null, h('span', null, h('b', null, label), h('small', null, hint)), h('span.interrupteur', null, input, h('i', null)));
  };

  const fileInput = h('input', { type: 'file', accept: 'application/json,.json', class: 'cache', onchange: (e: Event) => void importFile(app, e.target as HTMLInputElement) });

  return h('div.onglet-reglages', null,
    h('section.bloc', null, h('h2', null, 'Expérience enfant'),
      toggle('sound', 'Sons', 'Petits carillons à chaque étape'),
      toggle('voice', 'Lecture à voix haute', 'Les consignes sont lues pour les enfants qui ne lisent pas encore'),
      toggle('reduceMotion', 'Animations réduites', 'Pour les enfants sensibles aux mouvements'),
      h('label.reglage', null, h('span', null, h('b', null, 'Début de journée'), h('small', null, 'Avant cette heure, on compte encore la veille (couchers tardifs)')),
        h('select.champ.court', { onchange: (e: Event) => app.store.dispatch({ type: 'reglages/modifier', patch: { dayStartHour: Number((e.target as HTMLSelectElement).value) } }) },
          [0, 1, 2, 3, 4, 5, 6].map((n) => h('option', { value: String(n), selected: n === s.dayStartHour }, `${n} h`))))),
    h('section.bloc', null, h('h2', null, 'Code parent'),
      h('p.aide', null, app.family.lock ? 'Un code protège cet espace.' : 'Aucun code : les enfants peuvent entrer ici.'),
      h('div.rangee', null,
        h('button.btn.secondaire', { onclick: () => chooseNewPin(app, (pin) => void makeLock(pin).then((lock) => { app.store.dispatch({ type: 'verrou/definir', lock }); app.toast('Code enregistré', 'ok'); })) }, app.family.lock ? 'Changer le code' : 'Créer un code'),
        app.family.lock ? h('button.btn.secondaire', { onclick: async () => { if (await app.confirm('Retirer le code ?', 'L’espace parents sera accessible à tous.', 'Retirer', true)) app.store.dispatch({ type: 'verrou/definir', lock: null }); } }, 'Retirer') : null)),
    h('section.bloc', null, h('h2', null, 'Sauvegarde'),
      h('p.aide', null, 'Tout est enregistré sur cet appareil. Exportez un fichier pour changer de téléphone ou garder une copie.'),
      h('div.rangee', null,
        h('button.btn.secondaire', { onclick: () => exportFile(app) }, 'Exporter'),
        h('button.btn.secondaire', { onclick: () => fileInput.click() }, 'Importer'), fileInput),
      app.store.lastError ? h('p.erreur', null, `Attention : ${app.store.lastError}`) : null),
    h('section.bloc.zone-danger', null, h('h2', null, 'Tout recommencer'),
      h('p.aide', null, 'Efface enfants, routines, étoiles et albums de cet appareil.'),
      h('button.btn.danger', { onclick: () => void resetAll(app) }, 'Tout effacer')),
    h('p.version', null, `Kevsentier ${typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : ''} · fonctionne hors ligne · aucune donnée ne quitte l’appareil`));
}

function exportFile(app: App): void {
  const blob = new Blob([serialize(app.family, app.now())], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: exportFileName(new Date(app.now())) });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  app.toast('Fichier exporté', 'ok');
}

async function importFile(app: App, input: HTMLInputElement): Promise<void> {
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  try {
    if (file.size > 5_000_000) throw new SaveError('Fichier trop gros');
    const { family } = deserialize(await file.text());
    const ok = await app.confirm('Remplacer les données ?', `Ce fichier contient ${family.children.length} enfant(s) et ${family.routines.length} routine(s). Les données actuelles seront remplacées.`, 'Remplacer', true);
    if (!ok) return;
    app.store.replace(family);
    app.toast('Données importées', 'ok');
  } catch (e) {
    app.toast(e instanceof SaveError ? e.message : 'Import impossible', 'erreur');
  }
}

async function resetAll(app: App): Promise<void> {
  if (!(await app.confirm('Tout effacer ?', 'Cette action est définitive. Pensez à exporter une copie avant.', 'Continuer', true))) return;
  if (!(await app.confirm('Vraiment tout effacer ?', 'Dernière confirmation.', 'Tout effacer', true))) return;
  app.lockParent();
  app.store.replace(emptyFamily());
  app.start({ name: 'bienvenue' });
}
