// Panels on top of the world: map for quick trips, wardrobe and friends.
import gsap from 'gsap';
import { h, onTap } from '../core/dom.ts';
import { ASSET } from '../core/art.ts';
import { sfx, say } from '../core/audio.ts';
import { progress, save, isUnlocked, islandStars, missionStars, nextIsland, friendReady } from '../core/store.ts';
import { ISLANDS, REGIONS, MISSIONS } from '../data/islands.ts';
import { PLACES, SHOP, type Wear } from '../data/world.ts';

export const mapSrc = (i: number) => `${ASSET}map/${String(i).padStart(2, '0')}.webp`;
export const friendSrc = (i: number) => `${ASSET}friends/${PLACES[i].friend.kind}.webp`;

function panel(cls: string, title: string, ...kids: (Node | null)[]) {
  const close = h('button.round-btn.close', { 'aria-label': 'Fechar' }, '✕');
  const box = h(`div.panel.${cls}`, h('div.panel-head', h('h2', title), close), ...kids);
  const layer = h('div.modal-layer.w3', box);
  document.body.append(layer);
  gsap.from(box, { y: 60, opacity: 0, duration: 0.35, ease: 'back.out(1.4)' });
  let onClose = () => {};
  const shut = () => { if (!layer.isConnected) return; gsap.to(layer, { opacity: 0, duration: 0.18, onComplete: () => layer.remove() }); onClose(); };
  onTap(close, () => { sfx('tap'); shut(); });
  return { box, layer, shut, set onClose(f: () => void) { onClose = f; } };
}

/** Map of all the islands. `go` receives the chosen one (-1 = home). */
export function openMap(here: number, go: (i: number) => void) {
  sfx('whoosh');
  const next = nextIsland(ISLANDS.length);
  const cell = (i: number) => {
    const open = isUnlocked(i), st = islandStars(i), saved = progress.friends.includes(i);
    const c = h(`button.mc${i === here ? '.here' : ''}${i === next ? '.next' : ''}${open ? '' : '.locked'}`, { 'data-i': String(i), style: { '--c': ISLANDS[i].color } },
      h('img', { src: mapSrc(i), alt: '', loading: 'lazy', draggable: 'false' }),
      h('b', ISLANDS[i].name), h('span.mc-st', '★ ', String(st), h('small', '/15')),
      saved ? h('img.mc-fr', { src: friendSrc(i), alt: '', draggable: 'false' }) : null, i === here ? h('i.mc-you', '📍') : null);
    onTap(c, () => { if (!open) { sfx('wrong'); return; } sfx('tap'); p.shut(); go(i); });
    return c;
  };
  const home = h(`button.mc.home${here < 0 ? '.here' : ''}`, { 'data-i': '-1' }, h('img', { src: `${ASSET}map/home.webp`, alt: '', draggable: 'false' }), h('b', 'A minha ilha'), here < 0 ? h('i.mc-you', '📍') : null);
  onTap(home, () => { sfx('tap'); p.shut(); go(-1); });
  const p = panel('map-panel', 'Para onde vamos?', h('div.map-list', h('div.map-row', home), ...REGIONS.flatMap((r) => [h('h3', r.name), h('div.map-row', ...r.islands.map(cell))])));
  requestAnimationFrame(() => (p.box.querySelector(here >= 0 ? '.here' : '.next') as HTMLElement)?.scrollIntoView({ block: 'center' }));
  return p;
}

export function openFriends(onPick?: () => void) {
  sfx('whoosh');
  const grid = h('div.fr-grid', ...PLACES.map((p, i) => {
    const got = progress.friends.includes(i);
    const c = h(`button.fr${got ? '' : '.no'}`, h('img', { src: friendSrc(i), alt: '', loading: 'lazy', draggable: 'false' }), h('b', got ? p.friend.name : '?'), h('small', got ? p.friend.en : ''));
    onTap(c, () => { if (got) { say('f.' + i); gsap.fromTo(c, { y: 0 }, { y: -14, yoyo: true, repeat: 3, duration: 0.14 }); } else { sfx('wrong', { vol: 0.3 }); } });
    return c;
  }));
  void onPick;
  return panel('fr-panel', `Os meus amigos · ${progress.friends.length} de ${PLACES.length}`, grid);
}

/** Wardrobe: tap to try on (seen live on Yuna), tap again on the price to buy. */
export function openShop(wear: () => void) {
  sfx('whoosh'); say('t.shop');
  const kept = { ...progress.outfit };
  const coins = h('b', String(progress.coins)), list = h('div.shop-grid'), tabs = h('div.shop-tabs');
  const SLOTS: [Wear['slot'], string][] = [['hat', '🎩'], ['back', '🦋'], ['dress', '👗'], ['sail', '⛵']];
  let slot: Wear['slot'] = 'hat';
  const ICON: Record<string, string> = { flor: '🌸', laco: '🎀', festa: '🥳', gatinho: '🐱', pirata: '🏴‍☠️', coroa: '👑', unicornio: '🦄', mochila: '🦸', asas: '🧚', balao: '🎈' };
  const draw = () => {
    coins.textContent = String(progress.coins);
    [...tabs.children].forEach((t, i) => t.classList.toggle('on', SLOTS[i][0] === slot));
    list.innerHTML = '';
    const none = h(`button.wear${progress.outfit[slot] === '' ? '.on' : ''}`, h('span.w-ico', '✖'), h('small', 'Nada')); onTap(none, () => { progress.outfit[slot] = kept[slot] = ''; save(); wear(); sfx('tap'); draw(); });
    list.append(none, ...SHOP.filter((w) => w.slot === slot).map((w) => {
      const own = progress.owned.includes(w.id), on = progress.outfit[slot] === w.id;
      const c = h(`button.wear${on ? '.on' : ''}${own ? '.own' : ''}`, { 'data-id': w.id }, h('span.w-ico', { style: w.color ? { background: w.color === 'rainbow' ? 'linear-gradient(#ff4d4d,#ffd93b,#4fc85a,#3f8fe0,#9a5be0)' : w.color } : {} }, ICON[w.id] ?? ''), h('small', w.name), own ? h('em', on ? '✔' : '') : h('em.pr', h('i.coin.mini', ''), String(w.price)));
      onTap(c, () => {
        if (own) { progress.outfit[slot] = on ? '' : w.id; kept[slot] = progress.outfit[slot]; save(); sfx('pop'); wear(); draw(); return; }
        if (!on) { progress.outfit[slot] = w.id; sfx('pop'); wear(); draw(); return; } // try on first
        if (progress.coins < w.price) { sfx('wrong'); say('t.noCoins'); gsap.fromTo(c, { x: -6 }, { x: 0, duration: 0.4, ease: 'elastic.out' }); return; }
        progress.coins -= w.price; progress.owned.push(w.id); kept[slot] = w.id; save(); sfx('fanfare', { vol: 0.6 }); say('t.bought'); draw();
      });
      return c;
    }));
  };
  tabs.append(...SLOTS.map(([s, i]) => { const t = h('button.tab', i); onTap(t, () => { slot = s; sfx('tap'); draw(); }); return t; }));
  const p = panel('shop-panel', 'Roupeiro', h('div.shop-coins', h('i.coin.mini', ''), coins), tabs, list);
  p.layer.classList.add('side');
  const done = () => { Object.assign(progress.outfit, kept); for (const [s] of SLOTS) if (progress.outfit[s] && !progress.owned.includes(progress.outfit[s])) progress.outfit[s] = ''; save(); wear(); };
  draw();
  return { layer: p.layer, shut: p.shut, set onClose(f: () => void) { p.onClose = () => { done(); f(); }; } };
}

/** Simple mode: every mission without the 3D world (for very old devices). */
export function missionList(i: number, play: (m: number) => void) {
  const row = h('div.ml', ...MISSIONS.filter((m) => m.id !== 1).map((m) => {
    const st = missionStars(i, m.id), lock = m.id === 4 && !friendReady(i) && [0, 2, 3].some((x) => !missionStars(i, x));
    const b = h(`button.ml-b${lock ? '.locked' : ''}`, h('span', lock ? '🔒' : m.icon), h('b', m.name), h('em', '★'.repeat(st)));
    onTap(b, () => { if (lock) { sfx('wrong'); say('t.friendLocked'); return; } sfx('tap'); p.shut(); play(m.id); });
    return b;
  }));
  const p = panel('ml-panel', ISLANDS[i].name, h('img.ml-img', { src: mapSrc(i), alt: '' }), row);
  return p;
}
