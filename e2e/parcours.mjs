// Parcours complet joué par un robot dans Chromium, sur la version de production (dist/).
// Premier lancement → deux enfants → routine du matin complète → fête et autocollant →
// espace parents (code, étoiles, édition, récompense) → persistance → série sur plusieurs jours
// → tablette paysage → hors ligne. Captures dans e2e/out/.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const OUT = 'e2e/out';
const PORT = 4173;
const BASE = `http://localhost:${PORT}/`;
const PIN = '2468';
const LUNDI_7H20 = new Date(2026, 10, 2, 7, 20).getTime();
const JOUR = 86_400_000;
mkdirSync(OUT, { recursive: true });

let failures = 0;
function check(cond, msg) {
  if (cond) console.log(`  ✓ ${msg}`);
  else { failures++; console.log(`  ✗ ${msg}`); }
}
const step = (t) => console.log(`\n▸ ${t}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitServer() {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(BASE)).ok) return; } catch { /* pas encore */ }
    await sleep(250);
  }
  throw new Error('Serveur de prévisualisation injoignable');
}

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore', detached: true });
const stop = () => { try { process.kill(-server.pid); } catch { /* déjà arrêté */ } };
process.on('exit', stop);

await waitServer();
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'fr-FR' });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

const shot = async (name) => { await sleep(450); await page.screenshot({ path: `${OUT}/${name}.png` }); };
const state = () => page.evaluate(() => window.__kevsentier.store.family);
const tap = (sel) => page.locator(sel).first().click();
const tapText = (text) => page.getByRole('button', { name: text, exact: false }).first().click();
const pin = async (code) => { for (const d of code) await tap(`[data-touche="${d}"]`); await sleep(400); };
const open = async (t) => { await page.goto(`${BASE}?t=${t}`); await page.waitForSelector('.screen'); };

try {
  step('Premier lancement');
  await open(LUNDI_7H20);
  await page.evaluate(() => { localStorage.clear(); });
  await open(LUNDI_7H20);
  check(await page.locator('.bienvenue-intro').isVisible(), 'écran de bienvenue');
  await shot('01_bienvenue');
  await tapText('Commencer');
  await pin(PIN);
  await pin(PIN);
  check((await state()).lock !== null, 'code parent enregistré (haché)');
  check(!JSON.stringify(await state()).includes(PIN), 'le code n’apparaît jamais en clair');

  step('Premier enfant');
  await page.fill('input[aria-label="Prénom de l’enfant"]', 'Léa');
  await tap('.choix-compagnon:nth-child(3)');
  await shot('02_enfant');
  await tapText('Continuer');
  await tap('[data-modele="devoirs"]');
  await shot('03_modeles');
  await tapText('C’est prêt');
  await shot('04_pret');
  await tapText('Ajouter un autre enfant');
  await page.fill('input[aria-label="Prénom de l’enfant"]', 'Noé');
  await tap('.choix-compagnon:nth-child(6)');
  await tapText('Continuer');
  await tapText('C’est prêt');
  await tapText('C’est parti');
  let f = await state();
  check(f.children.length === 2, 'deux enfants créés');
  check(f.routines.length === 3, 'routines partagées : matin, soir, devoirs');
  check(f.rewards.length >= 5, 'récompenses de départ proposées');
  await shot('05_qui_est_la');

  step('Routine du matin de Léa');
  const lea = f.children[0].id;
  await tap(`[data-enfant="${lea}"]`);
  await shot('06_accueil_enfant');
  const matin = f.routines.find((r) => r.title === 'Le matin');
  await tap(`[data-routine="${matin.id}"]`);
  await page.waitForSelector('.tache-carte');
  await shot('07_routine_debut');
  for (let i = 0; i < matin.tasks.length; i++) {
    const t = matin.tasks[i];
    if (t.minutes > 0) {
      await tap('.minuteur');
      await page.waitForSelector('.minuteur-disque');
      await sleep(1200);
      await shot('09_minuteur');
      await page.locator('.modal-minuteur').getByRole('button', { name: 'C’est fait' }).click();
    } else {
      await tap('.tache-actions .fait');
    }
    await sleep(i === 3 ? 1100 : 350);
    if (i === 3) await shot('08_routine_milieu');
  }
  await page.waitForSelector('.carte-autocollant', { timeout: 5000 });
  await sleep(900);
  await shot('10_fete');
  await tap('.carte-autocollant');
  await sleep(900);
  await shot('11_autocollant');
  f = await state();
  const attendu = matin.tasks.length + matin.bonusStars;
  check(f.stars[lea] === attendu, `étoiles de Léa = ${attendu} (${f.stars[lea]})`);
  const day0 = Object.keys(f.logs)[0];
  check(!!f.logs[day0][lea][matin.id].completedAt, 'routine marquée terminée');
  check(Object.keys(f.stickers[lea]).length === 1, 'un autocollant gagné');
  await tapText('Super');

  step('Annuler une étape par erreur');
  const soir = f.routines.find((r) => r.title === 'Le soir');
  await tap(`[data-routine="${soir.id}"]`);
  await tap('.tache-actions .fait');
  await sleep(300);
  await tap(`.pastille-tache[data-tache="${soir.tasks[0].id}"]`);
  await tapText('Pas encore fait');
  await sleep(300);
  check((await state()).stars[lea] === attendu, 'décocher retire l’étoile gagnée');
  await tap('.barre .rond');
  await sleep(300);

  step('Album et récompenses');
  await tap('[data-onglet="album"]');
  check(await page.locator('.case-album:not(.vide)').count() === 1, 'album : 1 autocollant visible');
  await shot('12_album');
  await tap('[data-onglet="boutique"]');
  await shot('13_recompenses');

  step('Espace parents');
  await page.goto(`${BASE}?t=${LUNDI_7H20 + 3600_000}`);
  await page.waitForSelector('.ecran-accueil');
  await tap('.btn-parent');
  await pin('1111');
  check(await page.locator('.pin-message').textContent().then((t) => t.includes('incorrect')), 'mauvais code refusé');
  await pin(PIN);
  check(await page.locator('.ecran-parent').isVisible(), 'bon code : espace parents ouvert');
  await shot('14_parents_jour');
  await page.locator('.enfant-jour').first().getByRole('button', { name: '± étoiles' }).click();
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Plus' }).click();
  await tapText('Valider');
  check((await state()).stars[lea] === attendu + 10, 'ajustement +10 étoiles');
  await tap('[data-onglet="routines"]');
  await shot('15_parents_routines');
  await tap(`.carte-parent[data-routine="${matin.id}"]`);
  await page.fill('#titre-routine', 'Matin malin');
  await tapText('Ajouter une étape');
  await page.locator('.ligne-etape').last().locator('input').fill('Je bois un verre d’eau');
  await page.locator('.ligne-etape').last().locator('.etape-icone').click();
  await tap('.grille-icones [data-icone="eau"]');
  await shot('16_edition_routine');
  await tap('.enregistrer');
  f = await state();
  const edited = f.routines.find((r) => r.id === matin.id);
  check(edited.title === 'Matin malin' && edited.tasks.length === matin.tasks.length + 1, 'routine renommée et étape ajoutée');
  check(edited.tasks.at(-1).icon === 'eau', 'image de la nouvelle étape choisie');
  await tap('[data-onglet="semaine"]');
  await shot('17_parents_semaine');
  await tap('[data-onglet="recompenses"]');
  await shot('18_parents_recompenses');
  await tap('[data-onglet="reglages"]');
  await shot('19_parents_reglages');
  await tapText('Quitter');

  step('Demande de récompense puis accord');
  await tap(`[data-enfant="${lea}"]`);
  await tap('[data-onglet="boutique"]');
  const dessert = f.rewards.find((r) => r.title === 'Choisir le dessert');
  await tap(`[data-recompense="${dessert.id}"]`);
  await tapText('Je la veux');
  await sleep(300);
  f = await state();
  check(f.requests.length === 1 && f.stars[lea] === attendu + 10 - dessert.cost, 'demande créée, étoiles réservées');
  await shot('20_demande_envoyee');
  await tap('.enfant-tete .rond');
  check(await page.locator('.btn-parent .pastille-num').textContent() === '1', 'pastille de demande sur l’accueil');
  await tap('.btn-parent');
  await pin(PIN);
  await page.locator('.demande').getByRole('button', { name: 'Accorder' }).click();
  check((await state()).requests[0].status === 'acceptee', 'demande accordée');

  step('Persistance après rechargement');
  const before = JSON.stringify(await state());
  await page.waitForTimeout(400);
  await page.reload();
  await page.waitForSelector('.screen');
  check(JSON.stringify(await state()) === before, 'état identique après rechargement');
  check(await page.locator('.ecran-accueil').isVisible(), 'l’espace parents se reverrouille au rechargement');

  step('Une semaine de routines : série');
  for (let d = 1; d <= 3; d++) {
    await open(LUNDI_7H20 + d * JOUR);
    await page.evaluate(({ id }) => {
      const { store } = window.__kevsentier;
      const day = store.today();
      for (const r of store.family.routines.filter((x) => x.childIds.includes(id))) {
        const wd = (new Date(store.clock()).getDay() + 6) % 7;
        if (!r.days[wd]) continue;
        for (const t of r.tasks) store.dispatch({ type: 'tache/basculer', day, childId: id, routineId: r.id, taskId: t.id, now: store.clock() });
      }
      store.flush();
    }, { id: lea });
  }
  await open(LUNDI_7H20 + 4 * JOUR);
  await tap(`[data-enfant="${lea}"]`);
  const serie = await page.locator('.serie').textContent().catch(() => '');
  check(/3 jours/.test(serie), `série affichée : « ${serie} »`);
  await shot('21_serie');
  f = await state();
  check(Object.values(f.stickers[lea]).reduce((a, b) => a + b, 0) >= 7, 'autocollants accumulés sur plusieurs jours');

  step('Le soir : décor de nuit');
  await open(LUNDI_7H20 + 4 * JOUR + 12 * 3600_000);
  await tap(`[data-enfant="${lea}"]`);
  await tap(`[data-routine="${soir.id}"]`);
  await tap('.tache-actions .fait');
  await tap('.tache-actions .fait');
  await sleep(1100);
  await shot('22_routine_nuit');

  step('Export de sauvegarde');
  await open(LUNDI_7H20 + 4 * JOUR);
  await tap('.btn-parent');
  await pin(PIN);
  await tap('[data-onglet="reglages"]');
  const [dl] = await Promise.all([page.waitForEvent('download'), tapText('Exporter')]);
  const path = await dl.path();
  const { readFileSync } = await import('node:fs');
  const exported = JSON.parse(readFileSync(path, 'utf8'));
  check(exported.app === 'kevsentier' && exported.v >= 1 && exported.data.children.length === 2, `export valide (${dl.suggestedFilename()})`);
  writeFileSync(`${OUT}/corrompu.json`, '{"app":"kevsentier","v":2,"sum":"0","data":{}}');
  await page.locator('input[type=file]').setInputFiles(`${OUT}/corrompu.json`);
  await sleep(400);
  check(await page.locator('.toast.erreur').isVisible(), 'import d’un fichier corrompu refusé proprement');
  check((await state()).children.length === 2, 'données intactes après import refusé');

  step('Tablette en paysage');
  const tab = await browser.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, storageState: await context.storageState() });
  await tab.goto(`${BASE}?t=${LUNDI_7H20 + 7 * JOUR}`);
  await tab.waitForSelector('.ecran-accueil');
  await tab.screenshot({ path: `${OUT}/23_tablette_accueil.png` });
  await tab.locator(`[data-enfant="${lea}"]`).click();
  await tab.locator(`[data-routine="${matin.id}"]`).click();
  await tab.locator('.tache-actions .fait').click();
  await sleep(1200);
  await tab.screenshot({ path: `${OUT}/24_tablette_routine.png` });
  await tab.close();

  step('Hors ligne (service worker)');
  await page.goto(BASE);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await page.waitForSelector('.screen');
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('.screen', { timeout: 8000 });
  check(await page.locator('.ecran-accueil').isVisible(), 'l’appli démarre sans réseau');
  await context.setOffline(false);

  step('Console');
  check(errors.length === 0, `aucune erreur JavaScript${errors.length ? ` : ${errors.join(' | ')}` : ''}`);
} catch (e) {
  failures++;
  console.error('\n✗ Parcours interrompu :', e);
  await page.screenshot({ path: `${OUT}/echec.png` }).catch(() => undefined);
} finally {
  await browser.close();
  stop();
}
console.log(failures ? `\n${failures} vérification(s) en échec` : '\nParcours complet : tout est vert');
process.exit(failures ? 1 : 0);
