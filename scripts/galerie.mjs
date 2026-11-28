/* global console, process */
/**
 * Planche-galerie de toute la direction artistique Kevsentier.
 * Bundle src/art/index.ts avec esbuild (fourni par vite), puis rend des PNG
 * avec playwright dans e2e/out/galerie/.
 *   node scripts/galerie.mjs [section…]   (companions icons scenes stickers brand)
 */
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'e2e/out/galerie');
mkdirSync(out, { recursive: true });

const bundle = await build({
  entryPoints: [resolve(root, 'src/art/index.ts')],
  bundle: true,
  format: 'iife',
  globalName: 'KArt',
  write: false,
  target: 'es2020',
});
const js = bundle.outputFiles[0].text;
const catalog = await build({
  entryPoints: [resolve(root, 'src/core/catalog.ts')],
  bundle: true,
  format: 'iife',
  globalName: 'KCat',
  write: false,
  target: 'es2020',
});

const style = `
  body{margin:0;padding:24px;background:#fff6e9;font-family:system-ui,sans-serif;color:#3b2a4a}
  h1{font-size:22px;margin:0 0 12px}
  h2{font-size:15px;margin:18px 0 8px;opacity:.7}
  .row{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}
  .cell{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px}
  .cell svg{display:block}
  .tile{background:#fff;border-radius:16px;box-shadow:0 2px 0 #f0dcc0;padding:8px}
  .dark{background:#2a2350}
`;

const pages = {
  companions: `
    const ids = KCat.COMPANION_IDS, moods = ['content','bravo','dodo'];
    let h = '<h1>Compagnons</h1>';
    for (const m of moods) {
      h += '<h2>' + m + '</h2><div class="row">';
      for (const id of ids) h += '<div class="cell"><div class="tile" style="width:170px;height:170px">' + KArt.companionSvg(id, m) + '</div>' + id + '</div>';
      h += '</div>';
    }
    h += '<h2>petite taille (64 px)</h2><div class="row">';
    for (const m of moods) for (const id of ids) h += '<div style="width:64px;height:64px">' + KArt.companionSvg(id, m) + '</div>';
    h += '</div>';
    document.body.innerHTML = h;`,
  icons: `
    const ids = KCat.ICON_IDS;
    let h = '<h1>Icônes — 40 px</h1><div class="row">';
    for (const id of ids) h += '<div class="cell"><div class="tile" style="width:40px;height:40px;padding:6px">' + KArt.iconSvg(id) + '</div>' + id + '</div>';
    h += '</div><h1 style="margin-top:20px">Icônes — 96 px</h1><div class="row">';
    for (const id of ids) h += '<div class="cell"><div class="tile" style="width:96px;height:96px">' + KArt.iconSvg(id) + '</div>' + id + '</div>';
    h += '</div>';
    document.body.innerHTML = h;`,
  'icons-xl': `
    let h = '<h1>Icônes — 150 px (contrôle détail)</h1><div class="row">';
    for (const id of KCat.ICON_IDS) h += '<div class="cell"><div class="tile" style="width:150px;height:150px">' + KArt.iconSvg(id) + '</div>' + id + '</div>';
    document.body.innerHTML = h + '</div>';`,
  scenes: `
    const ids = KCat.SCENE_IDS;
    let h = '<h1>Scènes (sentier = pointillé rouge)</h1><div class="row">';
    for (const id of ids) {
      const s = KArt.sceneSvg(id);
      const d = KArt.scenePathD(id);
      h += '<div class="cell"><div style="position:relative;width:760px;height:399px">' + s +
        '<svg viewBox="0 0 800 420" style="position:absolute;inset:0"><path d="' + d + '" fill="none" stroke="red" stroke-width="3" stroke-dasharray="8 6"/><line x1="0" y1="360" x2="800" y2="360" stroke="#000" stroke-opacity=".25"/></svg></div>' + id + ' — ' + s.length + ' o</div>';
    }
    h += '</div>';
    document.body.innerHTML = h;
    document.querySelectorAll('.cell > div > svg:first-child').forEach(e => { e.style.width='100%'; e.style.height='100%'; });`,
  stickers: `
    const all = KCat.STICKERS;
    let h = '<h1>Autocollants</h1><div class="row">';
    for (const st of all) h += '<div class="cell"><div style="width:120px;height:120px">' + KArt.stickerSvg(st.id) + '</div>' + st.id + ' · ' + st.rarity + '</div>';
    h += '<div class="cell"><div style="width:120px;height:120px">' + KArt.lockedStickerSvg() + '</div>verrouillé</div>';
    h += '</div><h2>petite taille (56 px)</h2><div class="row">';
    for (const st of all) h += '<div style="width:56px;height:56px">' + KArt.stickerSvg(st.id) + '</div>';
    h += '</div>';
    document.body.innerHTML = h;`,
  brand: `
    let h = '<h1>Marque</h1><div class="row">';
    h += '<div class="cell"><div style="width:256px;height:256px">' + KArt.logoSvg() + '</div>logo 256</div>';
    h += '<div class="cell"><div style="width:96px;height:96px;border-radius:50%;overflow:hidden">' + KArt.logoSvg() + '</div>masquable</div>';
    h += '<div class="cell"><div style="width:48px;height:48px">' + KArt.logoSvg() + '</div>48</div>';
    h += '<div class="cell"><div style="width:96px;height:96px">' + KArt.starSvg() + '</div>étoile</div>';
    h += '<div class="cell"><div style="width:32px;height:32px">' + KArt.starSvg() + '</div>32</div>';
    h += '<div class="cell"><div style="width:120px;height:120px">' + KArt.lockedStickerSvg() + '</div>mystère</div>';
    h += '</div>';
    document.body.innerHTML = h;`,
};

const wanted = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(pages);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1240, height: 800 }, deviceScaleFactor: 1 });
for (const name of wanted) {
  const html = `<!doctype html><meta charset="utf-8"><style>${style}</style><body></body><script>${catalog.outputFiles[0].text};${js};try{${pages[name]}}catch(e){document.body.textContent='ERREUR '+e.message}</script>`;
  writeFileSync(resolve(out, `${name}.html`), html);
  await page.setContent(html);
  const file = resolve(out, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  console.log('→', file);
}
await browser.close();
