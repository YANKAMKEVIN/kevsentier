// Génère les icônes d'appli (PNG 180/192/512 + SVG) à partir du logo vectoriel.
// Usage : node scripts/icones.mjs   (après un `npx vite build` pour disposer du module)
import { build } from 'vite';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const dir = mkdtempSync(join(tmpdir(), 'kevsentier-icones-'));
await build({
  logLevel: 'silent',
  configFile: false,
  build: { outDir: dir, lib: { entry: 'src/art/brand.ts', formats: ['es'], fileName: 'brand' }, emptyOutDir: true },
});
const { logoSvg } = await import(pathToFileURL(join(dir, 'brand.js')).href);
const svg = logoSvg();
writeFileSync('public/icone.svg', svg);
const browser = await chromium.launch();
const page = await browser.newPage();
for (const size of [180, 192, 512]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.screenshot({ path: `public/icone-${size}.png`, omitBackground: true });
}
await browser.close();
rmSync(dir, { recursive: true, force: true });
console.log('Icônes générées dans public/');
