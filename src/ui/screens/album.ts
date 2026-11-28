import { lockedStickerSvg, stickerSvg } from '../../art';
import { STICKERS } from '../../core/catalog';
import { albumCount } from '../../core/stickers';
import type { Child } from '../../core/types';
import { play } from '../../audio/sfx';
import { speak } from '../../audio/voice';
import type { App } from '../app';
import { art, h } from '../dom';

/** Album d'autocollants : les manquants restent des silhouettes mystère. */
export function albumView(app: App, child: Child): HTMLElement {
  const mine = app.family.stickers[child.id] ?? {};
  const { owned, total } = albumCount(app.family, child.id);
  const grid = h('div.album-grille', null, STICKERS.map((s) => {
    const n = mine[s.id] ?? 0;
    if (n === 0) return h('div.case-album.vide', { 'aria-label': 'Autocollant à découvrir' }, art(lockedStickerSvg(), 'autocollant'));
    return h('button', {
      class: `case-album ${s.rarity}`,
      'aria-label': `${s.name}${n > 1 ? `, ${n} exemplaires` : ''}`,
      dataset: { sticker: s.id },
      onclick: () => { play('autocollant'); speak(s.name); zoom(app, s.id, s.name, s.rarity, n); },
    }, art(stickerSvg(s.id), 'autocollant'), n > 1 ? h('span.compte', null, `×${n}`) : null);
  }));
  return h('section.vue-album', null,
    h('div.album-tete', null,
      h('h2', null, 'Mon album'),
      h('div.jauge', { role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(owned) },
        h('span', { style: `width:${(owned / total) * 100}%` })),
      h('p', null, owned === total ? 'Album complet ! Incroyable !' : `${owned} sur ${total} — termine tes routines pour en gagner !`)),
    grid);
}

function zoom(app: App, id: (typeof STICKERS)[number]['id'], name: string, rarity: string, n: number): void {
  const label = rarity === 'brillant' ? 'Brillant' : rarity === 'rare' ? 'Rare' : 'Commun';
  const close = app.modal(
    h('div.zoom-autocollant', { onclick: () => close() },
      art(stickerSvg(id), `autocollant geant ${rarity}`),
      h('h2', null, name),
      h('p', null, `${label}${n > 1 ? ` · ${n} exemplaires` : ''}`)),
    { cls: 'modal-zoom' },
  );
}
