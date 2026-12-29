// The adventure as a picture book: a sea map with the 35 islands in a numbered
// line, and inside each island four numbered stones. There is always exactly
// one thing to do next, and it is always the one that glows.
import gsap from 'gsap';
import { h, onTap, svg, wait } from '../core/dom.ts';
import { ASSET, charSrc, islandSrc } from '../core/art.ts';
import { music, preloadVoice, say, sfx, stopVoice, unlock } from '../core/audio.ts';
import { burst } from '../core/fx.ts';
import { isUnlocked, missionStars, nextIsland, progress, save, totalStars } from '../core/store.ts';
import { ISLANDS, REGIONS } from '../data/islands.ts';
import { PLACES } from '../data/world.ts';
import { go } from '../main.ts';
import { runMission } from './play.ts';
import { openParents } from './parents.ts';
import { island3d } from './island3d.ts';
import { webgl } from '../w3/world.ts';

/** Missions in the order they are played. (1, the old 3D hunt, is gone.) */
export const STAGES = [
  { m: 3, name: 'Explorar', face: (i: number) => itemSrc(ISLANDS[i].rewardItem) },
  { m: 2, name: 'English', face: () => charSrc('polly') },
  { m: 0, name: 'Avô Tito', face: () => charSrc('tito') },
  { m: 4, name: 'Salvar', face: (i: number) => friendSrc(i) },
];
const itemSrc = (id: string) => `${ASSET}items/${id}.webp`;
/** Painted animals first; the rest still use the older portraits. */
const PAINTED: Record<string, string> = { vaca: 'vaca', porco: 'porco', coelho: 'coelho', cao: 'cao', caranguejo: 'caranguejo', polvo: 'polvo', passaro: 'passaro', abelha: 'abelha', gatinho: 'gato', alien: 'extraterrestre', elefante: 'elefante', urso: 'peluche' };
export const friendSrc = (i: number) => { const k = PLACES[i].friend.kind; return PAINTED[k] ? itemSrc(PAINTED[k]) : `${ASSET}friends/${k}.webp`; };
export const doneCount = (i: number) => { let n = 0; while (n < 4 && missionStars(i, STAGES[n].m) > 0) n++; return n; };
export const starsOf = (i: number) => STAGES.reduce((s, x) => s + missionStars(i, x.m), 0);

/** Straight to the island where the story continues. */
export const continueScreen = (root: HTMLElement) => openIsland(root, nextIsland(ISLANDS.length));
/** The 3D island, or the drawn one on devices that can't show it (or when an adult prefers it). */
export const openIsland = (root: HTMLElement, i: number, arriving = false) => progress.simple || !webgl() ? islandScreen(root, i, arriving) : island3d(root, i, arriving);

export function hud(left: HTMLElement, onSettings: () => void) {
  const gear = h('button.round-btn', { 'aria-label': 'Área dos adultos' }, '⚙');
  onTap(gear, () => openParents(onSettings));
  const fr = h('button.tr-pill.heart', { 'aria-label': 'Os meus amigos' }, h('i', '♥'), h('b', `${progress.friends.length}/35`));
  onTap(fr, openFriends);
  return h('div.tr-hud', left, h('div.tr-pills', h('span.tr-pill', h('i', '★'), h('b', String(totalStars()))), fr), gear);
}

/** Everyone rescued so far; the others are shadows waiting to be found. */
function openFriends() {
  sfx('whoosh');
  const close = h('button.round-btn.close', { 'aria-label': 'Fechar' }, '✕');
  const layer = h('div.modal-layer', h('div.tr-friends', h('div.tr-fh', h('h2', 'Os meus amigos'), close), h('div.tr-fg', ...PLACES.map((p, i) => {
    const got = progress.friends.includes(i), c = h(`button.tr-fc${got ? '' : '.no'}`, h('img', { src: friendSrc(i), alt: '', loading: 'lazy', draggable: 'false' }), h('b', got ? p.friend.name : `Ilha ${i + 1}`));
    c.addEventListener('click', () => { if (got) { say('f.' + i); gsap.fromTo(c, { y: 0 }, { y: -14, yoyo: true, repeat: 3, duration: 0.14 }); } else sfx('wrong', { vol: 0.3 }); });
    return c;
  }))));
  onTap(close, () => { sfx('tap'); layer.remove(); });
  document.body.append(layer);
}

// Minutes played today, and a gentle reminder to rest.
let nudged = 0;
setInterval(() => {
  if (document.hidden || !document.querySelector('.tr-map, .tr-island, .w3-screen')) return;
  const day = new Date().toDateString(), t = progress.today; if (t.day !== day) { t.day = day; t.min = 0; nudged = 0; }
  t.min++; save();
  if (progress.pauseMin && t.min >= nudged + progress.pauseMin) nudged = t.min, rest = true;
}, 60000);
let rest = false;
/** True once when it is time for a break. */
export const restDue = () => { const r = rest; rest = false; return r; };

// ---------------------------------------------------------------- the sea map
const STEP = 330;
const mapY = (i: number) => 50 + Math.sin(i * 1.15 + 0.4) * 11; // % of the height

export function mapScreen(root: HTMLElement, sailFrom?: number) {
  music('map');
  root.classList.add('tr-map');
  const next = nextIsland(ISLANDS.length), here = sailFrom ?? progress.current ?? next, at = here < 0 ? next : here;
  const W = STEP * ISLANDS.length + 260, sea = h('div.tr-sea', { style: { width: W + 'px' } });
  const X = (i: number) => 250 + i * STEP;
  const road = svg('svg', { class: 'tr-road', viewBox: `0 0 ${W} 100`, preserveAspectRatio: 'none' });
  const path = (a: number, b: number) => { let d = `M ${X(a)} ${mapY(a) + 13}`; for (let i = a; i < b; i++) { const m = X(i) + STEP / 2; d += ` C ${m} ${mapY(i) + 13} ${m} ${mapY(i + 1) + 13} ${X(i + 1)} ${mapY(i + 1) + 13}`; } return d; };
  road.append(svg('path', { d: path(0, ISLANDS.length - 1), class: 'r1' }));
  if (next > 0) road.append(svg('path', { d: path(0, next), class: 'r2' }));
  sea.append(road as unknown as HTMLElement);
  for (const r of REGIONS) sea.append(h('div.tr-region', { style: { left: X(r.islands[0]) - 120 + 'px' } }, r.name));
  ISLANDS.forEach((isl, i) => {
    const saved = progress.friends.includes(i), open = isUnlocked(i);
    const b = h(`button.tr-isl${i === next ? '.next' : ''}${saved ? '.done' : ''}${open ? '' : '.shut'}`, { 'data-i': String(i), style: { left: X(i) + 'px', top: mapY(i) + '%', '--c': isl.color }, 'aria-label': `${i + 1}. ${isl.name}` },
      h('img', { src: islandSrc(i), alt: '', draggable: 'false', loading: 'lazy' }),
      h('span.tr-num', String(i + 1)), h('b', isl.name),
      saved ? h('img.tr-fr', { src: friendSrc(i), alt: '', draggable: 'false', loading: 'lazy' }) : null,
      starsOf(i) ? h('small', `★ ${starsOf(i)}/12`) : null);
    let sx = 0;
    b.addEventListener('pointerdown', (e) => { sx = (e as PointerEvent).clientX; });
    b.addEventListener('click', (e) => { if (Math.abs((e as MouseEvent).clientX - sx) > 12) return; if (!open) { sfx('wrong', { vol: 0.4 }); return; } sail(i); });
    sea.append(b);
  });
  const boat = h('img.tr-boat', { src: charSrc('boat'), alt: '', draggable: 'false', style: { left: X(at) - 118 + 'px', top: mapY(at) + 13 + '%' } });
  sea.append(boat);
  const view = h('div.tr-view', sea), cont = h('button.btn.primary.tr-cont', h('span', '▶'), ` Ilha ${next + 1}`);
  root.append(view, hud(h('span.tr-pill.title', 'Mapa'), () => go((r) => mapScreen(r))), cont);
  const centre = (i: number) => X(i) - view.clientWidth / 2;
  view.scrollLeft = centre(at);
  const bob = gsap.to(boat, { rotation: 3, y: -6, duration: 1.3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  // A mouse can drag the map too.
  let drag = -1, sl = 0;
  view.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { drag = e.clientX; sl = view.scrollLeft; } });
  const mv = (e: PointerEvent) => { if (drag >= 0) view.scrollLeft = sl - (e.clientX - drag); }, up = () => { drag = -1; };
  addEventListener('pointermove', mv); addEventListener('pointerup', up);
  let going = false;
  async function sail(i: number) {
    if (going) return; going = true; unlock(); sfx('sail', { vol: 0.7 }); view.classList.add('lock');
    const hops = Math.abs(i - at), t = i === at ? 0.35 : Math.min(3, 1.3 + hops * 0.25);
    gsap.to(view, { scrollLeft: centre(i), duration: t, ease: 'power1.inOut' });
    await gsap.to(boat, { left: X(i) - 118, top: mapY(i) + 13 + '%', duration: t, ease: 'power1.inOut' });
    progress.current = i; save(); go((r) => openIsland(r, i, true));
  }
  onTap(cont, () => { sfx('tap'); sail(next); });
  if (sailFrom !== undefined && next !== sailFrom) setTimeout(() => sail(next), 1100);
  return () => { bob.kill(); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
}

// ------------------------------------------------------------- one island
export function islandScreen(root: HTMLElement, i: number, arriving = false) {
  music('map');
  const isl = ISLANDS[i], fr = PLACES[i].friend;
  progress.current = i; save();
  root.classList.add('tr-island'); root.style.setProperty('--c', isl.color);
  preloadVoice(['isl.' + i, 's.' + i, 'f.' + i]);
  const mapB = h('button.btn.tr-mapb', { 'aria-label': 'Mapa' }, '🗺 ', h('b', 'Mapa'));
  const scene = h('div.tr-scene'), yuna = h('img.tr-yuna', { src: charSrc('yuna-wave'), alt: 'Yuna', draggable: 'false' }), cat = h('img.tr-cat', { src: charSrc('tanha-sit'), alt: 'Gata Tanha', draggable: 'false' });
  const yBox = h('div.tr-who.y', h('i.tr-sh'), yuna), cBox = h('div.tr-who.c', h('i.tr-sh'), cat);
  const stones = STAGES.map((s, k) => h('button.tr-stone', { 'data-k': String(k), 'aria-label': `Fase ${k + 1}: ${s.name}` },
    h('span.tr-face', h('img', { src: s.face(i), alt: '', draggable: 'false' })), h('span.tr-disc', h('b', String(k + 1))), h('em', k === 3 ? `Salvar ${fr.name}` : s.name), h('span.tr-stars')));
  const playB = h('button.btn.primary.tr-play');
  scene.append(h('div.tr-path', ...stones, cBox, yBox));
  root.append(h('div.tr-sky'), h('div.tr-cloud.a'), h('div.tr-cloud.b'), h('div.tr-water'), h('img.tr-big', { src: islandSrc(i), alt: '', draggable: 'false' }), h('div.tr-sand'), scene,
    hud(mapB, () => go((r) => islandScreen(r, i))), h('div.tr-title', h('span.tr-num', String(i + 1)), h('b', isl.name)), playB);

  let at = Math.min(3, doneCount(i)), busy = false, dead = false, walkIn = true;
  const spot = (k: number) => { const s = stones[k], p = s.offsetParent as HTMLElement; void p; return { x: s.offsetLeft + s.offsetWidth / 2, y: s.offsetTop + s.offsetHeight * 0.62 }; };
  // They stand beside the stone, never on top of its number.
  const stand = (k: number) => { const s = spot(k), w = stones[k].offsetWidth; return { x: s.x - w * 0.78, y: s.y + 6 }; };
  const place = () => { const p = stand(at); gsap.set(yBox, { x: p.x, y: p.y }); gsap.set(cBox, { x: p.x - yBox.offsetWidth * 0.62, y: p.y + 12 }); };
  const paint = () => {
    const n = doneCount(i);
    stones.forEach((s, k) => {
      const st = missionStars(i, STAGES[k].m);
      s.classList.toggle('done', st > 0); s.classList.toggle('next', k === n); s.classList.toggle('later', k > n);
      s.querySelector('.tr-stars')!.textContent = st ? '★'.repeat(st) : '';
    });
    playB.replaceChildren(h('span', '▶'), n < 4 ? ` Fase ${n + 1}` : i + 1 < ISLANDS.length ? ` Ilha ${i + 2}` : ' Mapa');
  };
  // Board-game hops: anticipation, arc, squash. The drawings never bend.
  const hop = async (box: HTMLElement, x: number, y: number) => {
    const img = box.querySelector('img')!, x0 = Number(gsap.getProperty(box, 'x')), n = Math.max(1, Math.round(Math.abs(x - x0) / (box.offsetWidth * 0.9)));
    if (Math.abs(x - x0) < 4 && n === 1) return;
    const y0 = Number(gsap.getProperty(box, 'y')), t = 0.34;
    const mine = walkIn;
    for (let k = 1; k <= n && !dead && mine === walkIn; k++) {
      gsap.to(box, { x: x0 + (x - x0) * k / n, y: y0 + (y - y0) * k / n, duration: t, ease: 'none' });
      const tl = gsap.timeline(); tl.to(img, { y: -box.offsetHeight * 0.17, scaleY: 1.05, scaleX: 0.97, duration: t / 2, ease: 'power2.out' }).to(img, { y: 0, duration: t / 2, ease: 'power2.in' }).to(img, { scaleY: 0.94, scaleX: 1.04, duration: 0.06 }).to(img, { scaleY: 1, scaleX: 1, duration: 0.09 });
      await wait(t * 1000 + 90); if (box === yBox) sfx('drop', { vol: 0.25 });
    }
  };
  const goTo = async (k: number) => { const p = stand(k); at = k; await Promise.all([hop(yBox, p.x, p.y), wait(130).then(() => hop(cBox, p.x - yBox.offsetWidth * 0.62, p.y + 12))]); };
  const pose = (p: string) => yuna.setAttribute('src', charSrc('yuna-' + p));

  async function play(k: number) {
    // A tap while they are still arriving counts: skip the walk and start.
    if (walkIn) { walkIn = false; busy = false; gsap.killTweensOf([yBox, cBox]); place(); }
    if (busy) return;
    if (k > doneCount(i)) { sfx('wrong', { vol: 0.4 }); const s = stones[doneCount(i)]; gsap.fromTo(s, { scale: 1 }, { scale: 1.18, yoyo: true, repeat: 3, duration: 0.16 }); return; }
    busy = true; unlock(); stopVoice(); sfx('tap'); if (k !== at) { await goTo(k); } pose('cheer');
    gsap.fromTo(stones[k], { scale: 1 }, { scale: 1.2, yoyo: true, repeat: 1, duration: 0.14 }); await wait(420); if (dead) return;
    const before = doneCount(i);
    runMission(root, i, STAGES[k].m, async (r) => {
      busy = false; music('map'); pose('wave'); paint(); if (!r) return;
      if (r.friend) { rescue(); return; }
      const n = doneCount(i); if (n > before && n < 4) { busy = true; await wait(350); pose('clap'); if (rest) { rest = false; say('t.pause'); } else if (n === 3) say('t.friendReady'); await goTo(n); pose('point'); busy = false; }
    });
  }
  function rescue() {
    busy = true; pose('cheer'); burst(0.5, 0.4, true); sfx('fanfare'); say(['t.friendFree', 'f.' + i]);
    const last = progress.friends.length >= 35, b = h('button.btn.primary.big-go', last ? '▶ Mapa' : `⛵ Ilha ${nextIsland(ISLANDS.length) + 1}`);
    const card = h('div.tr-resc', h('div.tr-rays'), h('img', { src: friendSrc(i), alt: '' }), h('h2', `${fr.name} está livre!`), h('p', `Já salvaste ${progress.friends.length} de 35 amigos`), h('div.tr-go', b));
    root.append(h('div.result-layer.sun', card));
    gsap.from([...card.children].slice(1), { scale: 0, opacity: 0, stagger: 0.12, duration: 0.6, ease: 'back.out(1.8)' });
    let out = false; onTap(b, () => { if (out) return; out = true; sfx('tap'); go((r) => mapScreen(r, last ? undefined : i)); });
  }
  stones.forEach((s, k) => onTap(s, () => play(k)));
  onTap(playB, () => { const n = doneCount(i); if (n < 4) play(n); else if (!busy) { sfx('tap'); go((r) => mapScreen(r, i)); } });
  onTap(mapB, () => { sfx('tap'); go((r) => mapScreen(r)); });
  onTap(yBox, () => play(Math.min(3, doneCount(i))));
  onTap(cBox, () => { sfx('meow'); gsap.fromTo(cat, { y: 0 }, { y: -34, yoyo: true, repeat: 1, duration: 0.2, ease: 'power2.out' }); });

  paint();
  const breathe = gsap.to([yuna, cat], { scaleY: 1.015, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut', paused: true });
  requestAnimationFrame(() => {
    place(); const p = stand(at);
    gsap.set(yBox, { x: p.x - innerWidth * 0.45 }); gsap.set(cBox, { x: p.x - innerWidth * 0.45 - 90 }); busy = true;
    wait(450).then(async () => { if (dead || !walkIn) return; await goTo(at); if (!walkIn) return; walkIn = false; pose(doneCount(i) < 4 ? 'point' : 'wave'); busy = false; });
    if (!progress.tips.includes('book')) { progress.tips.push('book'); save(); say(progress.friends.length ? 't.back' : 't.hello'); }
    else if (rest) { rest = false; say('t.pause'); }
    else if (arriving || !starsOf(i)) say(['isl.' + i, 's.' + i]); else say('isl.' + i);
  });
  const rs = () => { if (!busy) place(); }; addEventListener('resize', rs);
  return () => { dead = true; breathe.kill(); removeEventListener('resize', rs); };
}
