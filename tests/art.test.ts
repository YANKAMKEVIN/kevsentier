// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { COMPANION_IDS, ICON_IDS, SCENE_IDS, STICKER_IDS, type Mood } from '../src/core/catalog';
import {
  ICON_ART,
  STICKER_ART,
  companionSvg,
  iconSvg,
  lockedStickerSvg,
  logoSvg,
  scenePathD,
  sceneSvg,
  starSvg,
  stickerSvg,
} from '../src/art';

const MOODS: readonly Mood[] = ['content', 'bravo', 'dodo'];

function parse(svg: string): Document {
  return new DOMParser().parseFromString(svg, 'image/svg+xml');
}

function check(svg: string, viewBox: string, maxBytes: number): void {
  expect(svg.startsWith('<svg')).toBe(true);
  expect(svg.endsWith('</svg>')).toBe(true);
  const doc = parse(svg);
  expect(doc.getElementsByTagName('parsererror').length).toBe(0);
  const root = doc.documentElement;
  expect(root.tagName).toBe('svg');
  expect(root.getAttribute('xmlns')).toBe('http://www.w3.org/2000/svg');
  expect(root.getAttribute('viewBox')).toBe(viewBox);
  expect(root.getAttribute('role')).toBe('img');
  expect(root.getAttribute('aria-hidden')).toBe('true');
  expect(root.hasAttribute('width')).toBe(false);
  expect(root.hasAttribute('height')).toBe(false);
  expect(new TextEncoder().encode(svg).length).toBeLessThanOrEqual(maxBytes);
  expect(svg).not.toMatch(/NaN|undefined/);
  // Toute référence url(#…) / href="#…" pointe vers un id défini dans le même SVG.
  const ids = new Set(Array.from(doc.querySelectorAll('[id]')).map((e) => e.id));
  for (const m of svg.matchAll(/url\(#([^)]+)\)/g)) expect(ids.has(m[1] ?? '')).toBe(true);
}

function ids(svg: string): string[] {
  return Array.from(parse(svg).querySelectorAll('[id]')).map((e) => e.id);
}

function uniqueAcrossCalls(make: () => string): void {
  const a = ids(make());
  const b = ids(make());
  expect(new Set(a).size).toBe(a.length);
  for (const id of a) expect(b).not.toContain(id);
}

describe('compagnons', () => {
  for (const id of COMPANION_IDS) {
    for (const mood of MOODS) {
      it(`${id} / ${mood}`, () => check(companionSvg(id, mood), '0 0 200 200', 12_000));
    }
    it(`${id} : humeur par défaut = content, ids uniques`, () => {
      expect(companionSvg(id).replace(/ks\d+/g, '')).toBe(companionSvg(id, 'content').replace(/ks\d+/g, ''));
      uniqueAcrossCalls(() => companionSvg(id, 'bravo'));
    });
  }
  it('les humeurs sont bien différentes', () => {
    const n = (s: string): string => s.replace(/ks\d+/g, '');
    expect(n(companionSvg('renard', 'content'))).not.toBe(n(companionSvg('renard', 'bravo')));
    expect(n(companionSvg('renard', 'content'))).not.toBe(n(companionSvg('renard', 'dodo')));
  });
});

describe('icônes', () => {
  for (const id of ICON_IDS) {
    it(id, () => {
      expect(ICON_ART[id]).toBeTypeOf('function');
      const svg = iconSvg(id);
      check(svg, '0 0 64 64', 2_500);
      expect(parse(svg).querySelector('text')).toBeNull();
    });
  }
  it('chaque icône a un dessin distinct', () => {
    const all = ICON_IDS.map((id) => iconSvg(id).replace(/ks\d+/g, ''));
    expect(new Set(all).size).toBe(all.length);
  });
  it('ids uniques entre deux appels (ballon de sport découpé)', () => uniqueAcrossCalls(() => iconSvg('sport')));
});

describe('scènes', () => {
  for (const id of SCENE_IDS) {
    it(id, () => {
      check(sceneSvg(id), '0 0 800 420', 12_000);
      uniqueAcrossCalls(() => sceneSvg(id));
    });
    it(`${id} : sentier`, () => {
      const d = scenePathD(id);
      expect(d.startsWith('M')).toBe(true);
      const doc = parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
      expect(doc.getElementsByTagName('parsererror').length).toBe(0);
      const nums = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
      expect(nums.every((v) => Number.isFinite(v))).toBe(true);
      const xs = nums.filter((_, i) => i % 2 === 0);
      const ys = nums.filter((_, i) => i % 2 === 1);
      expect(xs[0]).toBeGreaterThanOrEqual(40);
      expect(xs[0]).toBeLessThanOrEqual(80);
      expect(xs[xs.length - 1]).toBeGreaterThanOrEqual(720);
      expect(xs[xs.length - 1]).toBeLessThanOrEqual(760);
      for (const y of ys) {
        expect(y).toBeGreaterThan(150);
        expect(y).toBeLessThan(360);
      }
    });
  }
});

describe('autocollants', () => {
  for (const id of STICKER_IDS) {
    it(id, () => {
      expect(STICKER_ART[id]).toBeTypeOf('function');
      check(stickerSvg(id), '0 0 120 120', 8_000);
    });
  }
  it('ids uniques entre deux appels (brillant)', () => uniqueAcrossCalls(() => stickerSvg('couronne')));
  it('chaque autocollant a un dessin distinct', () => {
    const all = STICKER_IDS.map((id) => stickerSvg(id).replace(/ks\d+/g, ''));
    expect(new Set(all).size).toBe(all.length);
  });
  it('silhouette mystère', () => check(lockedStickerSvg(), '0 0 120 120', 4_000));
});

describe('marque', () => {
  it('logo', () => {
    check(logoSvg(), '0 0 512 512', 16_000);
    check(logoSvg({ fullBleed: true }), '0 0 512 512', 16_000);
    uniqueAcrossCalls(() => logoSvg());
  });
  it('étoile', () => {
    check(starSvg(), '0 0 64 64', 2_500);
    uniqueAcrossCalls(() => starSvg());
  });
});
