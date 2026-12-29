// The open world: Yuna walks, jumps, swims and sails between 35 islands and
// her own. Missions open on top; the world waits, paused, underneath.
import * as THREE from 'three';
import gsap from 'gsap';
import { h, onTap, wait } from '../core/dom.ts';
import { charSrc, itemSrc } from '../core/art.ts';
import { music, say, sfx, unlock, blip, preloadVoice, stopVoice } from '../core/audio.ts';
import { progress, save, missionStars, friendReady, nextIsland, isUnlocked, recordMission, missionsDone } from '../core/store.ts';
import { ISLANDS, MISSIONS } from '../data/islands.ts';
import { PLACES } from '../data/world.ts';
import { burst } from '../core/fx.ts';
import { go } from '../main.ts';
import { titleScreen } from '../screens/title.ts';
import { openParents } from '../screens/parents.ts';
import { runMission } from '../screens/play.ts';
import { makeSky, makeSea, makeClouds, makeLights, HORIZON } from './env.ts';
import { wind, peek, type V3 } from './kit.ts';
import { Isle, isleAt, COUNT, R_ISLE } from './isle.ts';
import { Yuna, Tanha, Boat } from './actors.ts';
import { Critter, blobShadow } from './critters.ts';
import { Coins, Paws, Sparks, Dolphins, badge, soap } from './fx3d.ts';
import { createInput } from './input.ts';
import { openMap, openFriends, openShop, friendSrc } from './ui.ts';
import { Hunt } from './hunt.ts';

const wrapA = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const tmp = new THREE.Vector3(), V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** Height of her feet while she swims (the swimming pose lies flat). */
const SWIM_Y = -0.32;
type Mode = 'walk' | 'boat' | 'cut';
type Actor = { c: Critter; m: number; badge: THREE.Sprite | null; bubble: ReturnType<typeof soap> | null; x: number; z: number; y: number };

export function worldScreen(root: HTMLElement) {
  root.classList.add('w3-screen');
  let closed = false, paused = false;
  // ── DOM
  const cv = h('canvas.w3') as HTMLCanvasElement;
  const knob = h('i'), joy = h('div.joy', knob);
  const stTxt = h('b', '0'), coTxt = h('b', '0'), frTxt = h('b', '0');
  const hud = h('div.hud.w3-hud', h('button.round-btn.home', { 'aria-label': 'Início' }, '⌂'), h('div.pill.p-star', h('span.st', '★'), stTxt), h('div.pill.p-coin', h('i.coin.mini', ''), coTxt), h('button.pill.p-fr', { 'aria-label': 'Amigos' }, '💛', frTxt), h('div.hud-spacer'), h('button.round-btn.map', { 'aria-label': 'Mapa' }, '🗺'), h('button.round-btn.gear', { 'aria-label': 'Área dos adultos' }, '⚙'));
  const chip = h('div.isle-chip'), jumpB = h('button.jump-btn', { 'aria-label': 'Saltar' }, '⤒'), actB = h('button.btn.primary.act-btn');
  const mcard = h('div.mcard-w');
  const loadBar = h('i'), load = h('div.w3-load', h('img', { src: charSrc('boat'), alt: '' }), h('b', 'A preparar as ilhas…'), h('div.bar', loadBar));
  root.append(cv, joy, chip, hud, jumpB, actB, mcard, load);
  const refreshHud = (popCoin = false) => { stTxt.textContent = String(Object.values(progress.missions).reduce((a, b) => a + b, 0)); coTxt.textContent = String(progress.coins); frTxt.textContent = String(progress.friends.length); if (popCoin) gsap.fromTo(hud.querySelector('.p-coin'), { scale: 1.18 }, { scale: 1, duration: 0.25 }); };
  refreshHud();
  music('map');

  // ── Three
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: (devicePixelRatio || 1) < 2, powerPreference: 'high-performance' }); }
  catch { progress.simple = true; save(); queueMicrotask(() => go(titleScreen, { instant: true })); return () => {}; }
  const W = () => root.clientWidth || innerWidth, H = () => root.clientHeight || innerHeight;
  let low = progress.low, dpr = Math.min(low ? 1.1 : 1.75, devicePixelRatio || 1);
  renderer.setPixelRatio(dpr); renderer.setSize(W(), H(), false);
  renderer.shadowMap.enabled = !low; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(HORIZON, 85, 300);
  const cam = new THREE.PerspectiveCamera(46, W() / H(), 0.3, 900);
  const lights = makeLights(scene, !low), clouds = makeClouds(low ? 8 : 14), sky = makeSky();
  const ids = Array.from({ length: COUNT + 1 }, (_, i) => i - 1);
  const sea = makeSea(ids.map((i) => ({ ...isleAt(i), R: i < 0 ? 29 : R_ISLE, seed: i + 3 })));
  scene.add(sky, clouds.group, sea.group);
  const isles = new Map<number, Isle>();
  const isle = (i: number) => { let q = isles.get(i); if (!q) { q = new Isle(i, low); isles.set(i, q); scene.add(q.group); } return q; };
  const yuna = new Yuna(), cat = new Tanha(), boat = new Boat(), sparks = new Sparks(), dolph = new Dolphins(), paws = new Paws();
  scene.add(yuna.root, yuna.shadow, cat.root, cat.shadow, boat.root, sparks.group, dolph.group);
  const onResize = () => { renderer.setSize(W(), H(), false); cam.aspect = W() / H(); cam.updateProjectionMatrix(); };
  addEventListener('resize', onResize);
  const input = createInput(cv, joy, knob);

  // ── State
  let mode: Mode = 'cut', cur = -2, I!: Isle, t = 0;
  let route: { x: number; z: number }[] = [], stuck = 0, camYaw = 0, camD = 9, turnT = -9;
  let actors: Actor[] = [], pals: { c: Critter; sh: THREE.Mesh; x: number; z: number; hd: number; wait: number; tx: number; tz: number }[] = [];
  let coins: Coins | null = null, seaCoins: Coins | null = null, near: Actor | null = null, dismissed: number | null = null, hunt: Hunt | null = null;
  let left = false; // the boat has moved away from the pier it left from
  let target = nextIsland(COUNT), pal: Critter | null = null, palSh: THREE.Mesh | null = null, palH = 0, lastIn = performance.now(), told = new Set<string>();
  const local = () => tmp.set(yuna.root.position.x - I.center.x, 0, yuna.root.position.z - I.center.z);
  const height = (x: number, z: number) => I.height(x, z);
  const tip = (k: string, line: string | string[]) => { if (progress.tips.includes(k)) return false; progress.tips.push(k); save(); say(line); return true; };
  const toast = (txt: string, img?: string) => { const el = h('div.toast', img ? h('img', { src: img, alt: '', style: { height: '56px' } }) : null, txt); root.append(el); gsap.fromTo(el, { y: 30, opacity: 0, scale: 0.6 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2)' }); gsap.to(el, { y: -40, opacity: 0, delay: 1.8, duration: 0.4, onComplete: () => el.remove() }); };

  // ── Entering an island: people, coins, bubble
  function clearIsle() {
    for (const a of actors) { a.c.root.removeFromParent(); a.badge?.removeFromParent(); a.bubble?.mesh.removeFromParent(); }
    for (const p of pals) { p.c.root.removeFromParent(); p.sh.removeFromParent(); }
    actors = []; pals = []; coins?.mesh.removeFromParent(); coins = null; paws.mesh.removeFromParent(); near = null; hideCard();
  }
  function actor(kind: string, m: number, x: number, z: number, face = 0, s = 1.5): Actor {
    const c = new Critter(kind), y = I.T.height(x, z); c.root.scale.multiplyScalar(s); c.root.position.set(x, y, z); c.root.rotation.y = face; I.group.add(c.root);
    const sh = blobShadow(0.8); sh.position.set(0, 0.04, 0); c.root.add(sh);
    const a: Actor = { c, m, badge: null, bubble: null, x, z, y }; actors.push(a); return a;
  }
  function badges() {
    for (const a of actors) {
      if (a.m < 0 || (cur < 0 && a.m !== 0)) continue;
      a.badge?.removeFromParent(); a.badge = null;
      if (cur < 0) { a.badge = badge(gift() ? '🎁' : '👗', 'todo'); }
      else { const st = missionStars(cur, a.m); if (a.m === 4 && st) continue; a.badge = badge(MISSIONS[a.m].icon, st ? 'done' : a.m === 4 && !friendReady(cur) ? 'locked' : 'todo', st); }
      a.badge.position.set(a.x, a.y + (a.m === 4 ? 4.2 : a.m === 3 ? 3.1 : a.m === 1 ? 3 : a.c.height * 1.5 + 1), a.z); I.group.add(a.badge);
    }
  }
  const today = () => new Date().toISOString().slice(0, 10), gift = () => progress.gift !== today();
  function setIsle(i: number) {
    if (cur === i) return;
    clearIsle(); cur = i; I = isle(i); I.loadNow();
    I.group.add(paws.mesh);
    coins = new Coins(I.coins); I.group.add(coins.mesh);
    if (i < 0) {
      actor('avo', 0, I.spots[0].x, I.spots[0].z, Math.atan2(-I.spots[0].x, 8), 1.55);
      // Rescued friends live here (a dozen at a time keeps old tablets happy).
      const live = [...progress.friends].sort(() => Math.random() - 0.5).slice(0, low ? 7 : 12);
      live.forEach((f) => { const c = new Critter(PLACES[f].friend.kind); let x = 0, z = 0; for (let k = 0; k < 40; k++) { const a = Math.random() * 6.28, d = 6 + Math.random() * 15; x = Math.cos(a) * d; z = Math.sin(a) * d; const y = I.T.height(x, z); if (y > 1 && I.collide(x, z, 0.8)[0] === x) break; } c.root.scale.multiplyScalar(1.15); I.group.add(c.root); const sh = blobShadow(0.55); I.group.add(sh); (c as Critter & { fid?: number }).fid = f; pals.push({ c, sh, x, z, hd: 0, wait: Math.random() * 4, tx: x, tz: z }); });
    } else {
      const s = I.spots, look = (q: { x: number; z: number }) => Math.atan2(-q.x, 14 - q.z);
      actor('avo', 0, s[0].x, s[0].z, look(s[0]));
      actor('polly', 2, s[2].x, s[2].z, look(s[2]), 1.35);
      const f = PLACES[i].friend, a4 = actor(f.kind, 4, s[4].x, s[4].z, 0.0, 1.35);
      if (!progress.friends.includes(i)) { a4.bubble = soap(1.55); a4.bubble.mesh.position.set(s[4].x, s[4].y + 1.45, s[4].z); I.group.add(a4.bubble.mesh); } else { a4.c.root.visible = false; a4.m = -4; }
      // Spots 1 and 3 have no animal: an invisible anchor with a floating badge.
      for (const m of [1, 3]) { const a: Actor = { c: new Critter('rato'), m, badge: null, bubble: null, x: s[m].x, z: s[m].z, y: s[m].y }; a.c.root.visible = false; actors.push(a); }
      preloadVoice([`s.${i}`, 't.mission0', 'pl.ready', ...ISLANDS[i].items.slice(0, 2).map((x) => 'n.' + x)]);
    }
    badges();
    root.style.setProperty('--c', i < 0 ? '#ff6fa5' : ISLANDS[i].color); chip.textContent = i < 0 ? 'A minha ilha' : ISLANDS[i].name;
    progress.current = i; save();
  }
  function banner() {
    const b = h('div.isle-banner', h('h2', cur < 0 ? 'A minha ilha' : ISLANDS[cur].name), h('p', cur < 0 ? `${progress.friends.length} amigos` : ISLANDS[cur].topic)); root.append(b);
    gsap.from(b, { opacity: 0, scale: 0.7, duration: 0.6, ease: 'back.out(1.7)' }); gsap.to(b, { opacity: 0, delay: 2.6, duration: 0.6, onComplete: () => b.remove() });
  }
  function dropAt(x: number, z: number, hd: number) {
    yuna.root.position.set(I.center.x + x, height(x, z), I.center.z + z); yuna.heading = hd; yuna.vel.set(0, 0, 0); yuna.vy = 0; yuna.ground = true; route = [];
    cat.root.position.set(I.center.x + x + 1, height(x + 1, z), I.center.z + z + 0.6); cat.heading = hd; camYaw = hd + Math.PI;
    if (pal) pal.root.position.set(I.center.x + x - 0.85, height(x - 0.85, z), I.center.z + z - 1.5 * Math.cos(hd + Math.PI));
  }
  const berth = (q: Isle) => ({ x: q.center.x + 2.35, z: q.center.z + q.pier.z1 - 2.4 });
  function moor() { const b = berth(I); boat.root.position.set(b.x, 0, b.z); boat.heading = 0; boat.speed = 0; boat.root.rotation.y = 0; }
  /** The last rescued friend travels with Yuna. */
  function setPal() {
    pal?.root.removeFromParent(); palSh?.removeFromParent(); pal = null; palSh = null;
    const f = progress.friends[progress.friends.length - 1]; if (f === undefined) return;
    pal = new Critter(PLACES[f].friend.kind); pal.root.scale.multiplyScalar(0.92); palSh = blobShadow(0.45); scene.add(pal.root, palSh); pal.root.position.copy(yuna.root.position).add(V(-1.2, 0, 1)); 
  }

  // ── Mission card
  function hideCard() { mcard.classList.remove('on'); }
  function showCard(a: Actor) {
    near = a; const m = a.m;
    if (cur < 0) { return; }
    const st = missionStars(cur, m), lock = m === 4 && !friendReady(cur), f = PLACES[cur].friend;
    mcard.className = `mcard-w${lock ? ' locked' : ''}`; mcard.innerHTML = '';
    const img = m === 0 ? charSrc('tito') : m === 2 ? charSrc('polly') : m === 4 ? friendSrc(cur) : m === 1 ? (huntKind() === 'words' ? charSrc('polly') : charSrc('tito')) : charSrc('yuna-cheer');
    const goB = h('button.go', { 'aria-label': 'Jogar' }, lock ? '🔒' : '▶');
    mcard.append(h('img', { src: img, alt: '' }), h('div', h('h3', m === 4 ? `Salvar ${f.what.split(' ')[0]} ${f.name}` : m === 1 ? { words: 'Word hunt', numbers: 'Caça aos números', letters: 'Caça às letras' }[huntKind()] : m === 3 ? ISLANDS[cur].topic : MISSIONS[m].name), h('p', lock ? `Faltam ${3 - [0, 1, 2, 3].filter((x) => missionStars(cur, x)).length} missões` : m === 4 ? 'O último desafio!' : m === 2 ? 'Only English here!' : 'Vamos jogar?'), h('div.ms', ...[0, 1, 2].map((k) => h(`i${st > k ? '.on' : ''}`, '★')))), goB);
    requestAnimationFrame(() => mcard.classList.add('on'));
    sfx('unlock', { vol: 0.4 }); a.c.talk = 1.6; a.c.cheer();
    say(m === 0 ? 't.mission0' : m === 2 ? (tipOnce('polly') ? 'pl.hello' : 'pl.ready') : m === 4 ? (lock ? 't.friendLocked' : 't.friendReady') : m === 1 ? (huntKind() === 'words' ? 'pl.hunt' : 't.huntNum') : 't.mission3');
    onTap(goB, () => { if (lock) { sfx('wrong'); say('t.friendLocked'); return; } sfx('tap'); start(m); });
  }
  const tipOnce = (k: string) => { if (progress.tips.includes(k)) return false; progress.tips.push(k); save(); return true; };
  const huntKind = (): 'words' | 'numbers' | 'letters' => ([16, 24, 27, 30].includes(cur) ? 'words' : (['words', 'numbers', 'letters'] as const)[cur % 3]);
  function start(m: number) {
    hideCard(); route = []; yuna.vel.set(0, 0, 0); stopVoice();
    if (m === 1) { startHunt(); return; }
    paused = true; input.reset();
    runMission(root, cur, m, (r) => { paused = false; clock.getDelta(); music('map'); lastIn = performance.now(); dismissed = m; near = null; if (r) finished(m, r.friend, r.first); });
  }
  function startHunt() {
    dismissed = 1; near = null; root.classList.add('hunting');
    hunt = new Hunt({ root, scene, isle: I, id: cur, kind: huntKind(), yuna, sparks, say, onEnd: (mist) => {
      hunt = null; root.classList.remove('hunting'); if (mist < 0) return;
      const stars = mist <= 1 ? 3 : mist <= 3 ? 2 : 1, r = recordMission(cur, 1, stars);
      yuna.emote('dance'); burst(0.5, 0.5, true); sfx('fanfare'); toast(`${'★'.repeat(stars)}  +${r.coins}`); say(huntKind() === 'words' ? 'pl.win' : 't.huntWin'); finished(1, false, r.first);
    } });
  }
  async function finished(m: number, friend: boolean, first: boolean) {
    refreshHud(true); badges();
    if (friend) return rescue();
    if (m !== 1) { yuna.emote('cheer'); cat.cheer(); }
    for (let i = 0; i < 3; i++) setTimeout(() => sparks.burst(yuna.root.position.clone().add(V(0, 1.5, 0)), 12), i * 200);
    if (first && missionsDone(cur) === 5) setTimeout(() => say('t.allDone'), 1500);
  }
  async function rescue() {
    mode = 'cut'; const a = actors.find((x) => x.m === 4)!, p = V(I.center.x + a.x, a.y, I.center.z + a.z);
    yuna.root.position.set(p.x, height(a.x, a.z + 2.6), p.z + 2.6); yuna.heading = Math.PI; yuna.root.rotation.y = Math.PI; cat.root.position.set(p.x + 1.3, height(a.x + 1.3, a.z + 2.4), p.z + 2.4); camYaw = 0.5; camD = 7.5;
    await wait(500); sfx('pop'); sfx('unlock'); a.bubble?.mesh.removeFromParent(); a.bubble = null; a.badge?.removeFromParent(); a.badge = null;
    for (let i = 0; i < 5; i++) setTimeout(() => { sparks.burst(p.clone().add(V(0, 1.6, 0)), 16, undefined, 4.5); }, i * 160);
    burst(0.5, 0.45, true); a.c.cheer(); a.c.happy = 6; yuna.emote('cheer'); cat.cheer(); toast(`${PLACES[cur].friend.name}!`, friendSrc(cur));
    await say('t.friendFree'); a.c.talk = 3; await say('f.' + cur); yuna.emote('dance');
    await wait(900);
    gsap.to(a.c.root.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, ease: 'back.in(2)', onComplete: () => { a.c.root.visible = false; } }); a.m = -4; sfx('whoosh');
    setPal(); target = nextIsland(COUNT); mode = 'walk'; camD = 9; refreshHud();
    await wait(600);
    if (progress.friends.length >= COUNT) { burst(0.5, 0.4, true); say('t.end'); } else say('t.allDone');
  }

  // ── Boat
  function hop(actor3: THREE.Object3D, to: () => THREE.Vector3, high = 1.6, dur = 0.65) { const from = actor3.position.clone(), o = { k: 0 }; return new Promise<void>((res) => gsap.to(o, { k: 1, duration: dur, ease: 'none', onUpdate: () => { const e = to(); actor3.position.lerpVectors(from, e, o.k); actor3.position.y += Math.sin(o.k * Math.PI) * high; }, onComplete: () => res() })); }
  const seatPos = (o: THREE.Object3D) => { boat.root.updateMatrixWorld(true); return o.getWorldPosition(new THREE.Vector3()); };
  async function embark() {
    if (mode !== 'walk') return;
    mode = 'cut'; route = []; hideCard(); paws.set(null, height, () => V(0, 1, 0)); yuna.play('jump', 0.1, 1.2); sfx('whoosh', { vol: 0.5 });
    hop(cat.root, () => seatPos(boat.seatCat), 1.5, 0.75); if (pal) hop(pal.root, () => seatPos(boat.seatPal), 1.5, 0.85);
    await hop(yuna.root, () => seatPos(boat.seat)); sfx('splash', { vol: 0.5 });
    left = false; mode = 'boat'; root.classList.add('sailing'); boat.speed = 2; camYaw = Math.PI; target = target === cur ? nextIsland(COUNT) : target; makeSeaCoins();
    if (!tip('sail', 't.sail')) sfx('sail', { vol: 0.6 });
  }
  function makeSeaCoins() {
    seaCoins?.mesh.removeFromParent(); const a = boat.root.position, q = isle(target), b = { x: q.center.x, z: q.center.z + q.pier.z1 + 12 }, at: V3[] = [], L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.min(26, Math.floor(L / 6));
    for (let i = 2; i < n; i++) { const k = i / n, x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k, s = Math.sin(i * 0.7) * 4.5, nx = -(b.z - a.z) / L, nz = (b.x - a.x) / L; at.push([x + nx * s, 0.9, z + nz * s]); }
    seaCoins = new Coins(at); scene.add(seaCoins.mesh);
  }
  async function land(i: number) {
    if (mode !== 'boat') return;
    mode = 'cut'; root.classList.remove('sailing'); const fresh = cur !== i; setIsle(i); moor(); boat.root.position.y = 0;
    const px = 0, pz = I.pier.z1 - 3.2; yuna.play('jump', 0.1, 1.2); sfx('whoosh', { vol: 0.5 });
    const to = V(I.center.x + px, 0.8, I.center.z + pz); hop(cat.root, () => to.clone().add(V(0.7, 0, -0.9)), 1.5, 0.75); if (pal) hop(pal.root, () => to.clone().add(V(-0.7, 0, -0.9)), 1.5, 0.85);
    await hop(yuna.root, () => to); yuna.heading = Math.PI; yuna.vel.set(0, 0, 0); yuna.vy = 0; yuna.ground = true; mode = 'walk'; camYaw = 0; seaCoins?.mesh.removeFromParent(); seaCoins = null; lastIn = performance.now();
    if (fresh) arrive();
  }
  function arrive() {
    banner(); sfx('unlock', { vol: 0.5 });
    if (cur < 0) { if (!tip('home', 't.home')) say('t.back'); return; }
    if (told.has('s' + cur)) say('isl.' + cur); else { told.add('s' + cur); say(['isl.' + cur, 's.' + cur], 250); }
  }
  /** Quick trip chosen on the map. */
  async function travel(i: number) {
    if (i === cur && mode === 'walk') { return; }
    const fade = h('div', { style: { position: 'absolute', inset: '0', background: '#fff', zIndex: '15', opacity: '0' } }); root.append(fade); mode = 'cut'; root.classList.remove('sailing'); if (hunt) { hunt.stop(); hunt = null; root.classList.remove('hunting'); } hideCard();
    await gsap.to(fade, { opacity: 1, duration: 0.35 });
    setIsle(i); moor(); dropAt(0, I.pier.z1 - 3.5, Math.PI); yuna.root.rotation.y = Math.PI; seaCoins?.mesh.removeFromParent(); seaCoins = null; mode = 'walk'; lod(true);
    gsap.to(fade, { opacity: 0, duration: 0.5, onComplete: () => fade.remove() }); arrive();
  }

  // ── Home: Avô Tito has presents and the wardrobe
  function talkHome() {
    if (gift()) { progress.gift = today(); progress.coins += 15; save(); refreshHud(true); sfx('fanfare', { vol: 0.7 }); burst(0.5, 0.5, true); toast('+15', itemSrc('presente')); say('t.gift'); badges(); yuna.emote('happy'); return; }
    paused = false; route = []; const o = openShop(() => { yuna.dress(progress.outfit); boat.setSail(progress.outfit.sail); }); shop = true; hud.style.visibility = 'hidden'; o.onClose = () => { shop = false; hud.style.visibility = ''; refreshHud(); dismissed = 0; near = null; yuna.emote('happy'); };
  }
  let shop = false;

  // ── HUD buttons
  onTap(hud.querySelector('.home')!, () => { sfx('tap'); go(titleScreen); });
  onTap(hud.querySelector('.p-fr')!, () => { unlock(); openFriends(); });
  onTap(hud.querySelector('.map')!, () => { unlock(); if (mode !== 'cut') openMap(cur, travel); });
  onTap(hud.querySelector('.gear')!, () => { unlock(); openParents(() => go(worldScreen)); });
  jumpB.addEventListener('pointerdown', (e) => { e.preventDefault(); unlock(); input.s.jump = true; });
  let act: (() => void) | null = null, actL = '';
  const setAct = (l: string, f: (() => void) | null, cls = '') => { if (l !== actL) { actL = l; actB.textContent = l || actB.textContent; actB.className = `btn primary act-btn${l ? ' on' : ''}${cls ? ' ' + cls : ''}`; } act = f; };
  onTap(actB, () => { unlock(); sfx('tap'); act?.(); });

  // ── Level of detail
  let lodT = 0;
  function lod(now = false) {
    const p = yuna.root.position; let made = false;
    for (const i of ids) {
      const c = isleAt(i), d = Math.hypot(c.x - p.x, c.z - p.z);
      if (d < 74) { const q = isle(i); if (now) q.loadNow(); else q.load(); }
      else if (d < 340 && !isles.get(i)?.far && !isles.get(i)?.near && (!made || now)) { isle(i).makeFar(); made = true; }
      const q = isles.get(i); if (q) { if (d > 112 && i !== cur) q.unload(); q.group.visible = d < 345; }
    }
  }

  // ── Walking
  const dir = V(0, 0, 0);
  function walk(dt: number) {
    const s = input.s, p = local(), px = p.x, pz = p.z; let want = 0;
    dir.set(0, 0, 0);
    if (s.on) { route = []; const f = V(-Math.sin(camYaw), 0, -Math.cos(camYaw)), r = V(Math.cos(camYaw), 0, -Math.sin(camYaw)); dir.addScaledVector(f, s.y).addScaledVector(r, s.x); const l = dir.length(); if (l > 0.12) { want = l > 0.75 ? 6 : 3.1; dir.normalize(); } }
    else if (route.length) { const q = route[0], dx = q.x - px, dz = q.z - pz, d = Math.hypot(dx, dz); if (d < (route.length > 1 ? 0.7 : 0.3)) route.shift(); else { dir.set(dx / d, 0, dz / d); want = d > 1.6 || route.length > 1 ? 5.6 : 2.8; } }
    const acc = yuna.ground || yuna.swim ? 11 : 4; if (yuna.swim) want *= 0.62;
    yuna.vel.x += (dir.x * want - yuna.vel.x) * Math.min(1, acc * dt); yuna.vel.z += (dir.z * want - yuna.vel.z) * Math.min(1, acc * dt);
    let nx = px + yuna.vel.x * dt, nz = pz + yuna.vel.z * dt; [nx, nz] = I.collide(nx, nz);
    // Too far out at sea: a gentle current brings her back.
    const out = -I.T.inland(nx, nz); if (out > 11 && Math.abs(nx) > 1.3) { const l = Math.hypot(nx, nz); nx -= (nx / l) * (out - 11); nz -= (nz / l) * (out - 11); if (tipOnce('deep')) say('t.boat'); }
    let y = yuna.root.position.y; const g0 = height(nx, nz);
    // Steep cliffs stop her (she can still jump up small steps and slide down).
    const moved = Math.hypot(nx - px, nz - pz);
    if (yuna.ground && g0 - y > Math.max(0.34, moved * 1.6)) { const gx = height(nx, pz), gz = height(px, nz); if (gx - y < 0.3) nz = pz; else if (gz - y < 0.3) nx = px; else { nx = px; nz = pz; } }
    else if (!yuna.ground && g0 > y + 0.55) { nx = px; nz = pz; }
    const g = height(nx, nz), wet = g < SWIM_Y - 0.05;
    if (s.jump && (yuna.ground || yuna.swim)) { yuna.vy = 9.4; yuna.ground = false; yuna.swim = false; yuna.shot = null; sfx('whoosh', { vol: 0.35, rate: 1.3 }); }
    s.jump = false;
    if (yuna.swim) { y += (SWIM_Y + Math.sin(t * 2.4) * 0.05 - y) * Math.min(1, dt * 8); if (!wet) { yuna.swim = false; yuna.ground = true; } }
    else {
      yuna.vy -= 25 * dt; y += yuna.vy * dt;
      const floor = wet ? SWIM_Y : g;
      if (y <= floor + (yuna.ground && yuna.vy <= 0 ? 0.42 : 0)) {
        if (!yuna.ground && yuna.vy < -3) { sfx(wet ? 'splash' : 'drop', { vol: 0.35 }); if (!wet) sparks.burst(yuna.root.position, 4, ['#ffffff'], 1.4); }
        y = floor; yuna.vy = 0; yuna.ground = true; if (wet) { if (!yuna.swim) sfx('splash', { vol: 0.5 }); yuna.swim = true; yuna.ground = false; }
      } else yuna.ground = false;
      for (const b of I.bouncy) if (yuna.vy <= 0.1 && Math.hypot(nx - b.x, nz - b.z) < 1.25 && Math.abs(y - b.y) < (yuna.ground ? 1.6 : 0.6)) { yuna.vy = 14.5; yuna.ground = false; y = Math.max(y, b.y); sfx('pop', { rate: 0.7 }); blip(220, 0.2, 'sine', 0.3); sparks.burst(V(I.center.x + b.x, b.y, I.center.z + b.z), 6); }
    }
    yuna.root.position.set(I.center.x + nx, y, I.center.z + nz);
    yuna.speed = Math.hypot(yuna.vel.x, yuna.vel.z);
    if (yuna.speed > 0.25) yuna.heading += wrapA(Math.atan2(yuna.vel.x, yuna.vel.z) - yuna.heading) * Math.min(1, dt * 11);
    yuna.root.rotation.y = yuna.heading; yuna.body.rotation.x = 0;
    if (route.length && moved < 0.25 * dt) { stuck += dt; if (stuck > 0.8) { route = []; stuck = 0; } } else stuck = 0;
    yuna.shadow.position.set(yuna.root.position.x, Math.max(g, -0.02) + 0.05, yuna.root.position.z); yuna.shadow.visible = !yuna.swim; yuna.shadow.scale.setScalar(Math.max(0.35, 1 - (y - g) * 0.14));
  }
  function follow(root3: THREE.Object3D, a: { heading: number }, dt: number, back: number, side: number): number {
    const yh = yuna.heading;
    // On the pier or by the water they walk behind her instead of beside her.
    if (!yuna.swim && height(yuna.root.position.x - I.center.x + Math.cos(yh) * side, yuna.root.position.z - I.center.z - Math.sin(yh) * side) < 0.1) { back = side > 0 ? 1.1 : 1.9; side *= 0.4; }
    const gx = yuna.root.position.x - Math.sin(yh) * back + Math.cos(yh) * side, gz = yuna.root.position.z - Math.cos(yh) * back - Math.sin(yh) * side, dx = gx - root3.position.x, dz = gz - root3.position.z, d = Math.hypot(dx, dz);
    if (d > 16) { root3.position.set(gx, yuna.root.position.y, gz); return 0; }
    const sp = d < 0.55 || (yuna.speed < 0.2 && d < 1.5) ? 0 : Math.min(8, d * 2.6);
    if (sp) { let x = root3.position.x + (dx / d) * sp * dt - I.center.x, z = root3.position.z + (dz / d) * sp * dt - I.center.z; [x, z] = I.collide(x, z, 0.28); root3.position.x = I.center.x + x; root3.position.z = I.center.z + z; a.heading += wrapA(Math.atan2(dx, dz) - a.heading) * Math.min(1, dt * 9); }
    const gy = Math.max(-0.32, height(root3.position.x - I.center.x, root3.position.z - I.center.z)); root3.position.y += (gy - root3.position.y) * Math.min(1, dt * 12); root3.rotation.y = a.heading;
    return sp;
  }

  // ── Sailing
  const pilot = V(0, 0, 0);
  function sail(dt: number) {
    const s = input.s, p = boat.root.position; let hd = boat.heading, want = 0;
    if (s.on) { const f = V(-Math.sin(camYaw), 0, -Math.cos(camYaw)), r = V(Math.cos(camYaw), 0, -Math.sin(camYaw)); dir.set(0, 0, 0).addScaledVector(f, s.y).addScaledVector(r, s.x); if (dir.length() > 0.15) { hd = Math.atan2(dir.x, dir.z); want = 15 * Math.min(1, dir.length() + 0.2); } }
    else if (performance.now() - lastIn > 1100) { // nobody steering: the boat knows the way
      const q = isleAt(target), pz = q.z + isle(target).pier.z1; pilot.set(q.x + 2.35, 0, pz + (Math.hypot(p.x - q.x, p.z - pz) > 26 ? 16 : 0));
      // Leave the pier straight, and go around an island that is in the way.
      if (!left) pilot.set(p.x, 0, p.z + 20);
      hd = Math.atan2(pilot.x - p.x, pilot.z - p.z); want = 12;
    }
    const d = wrapA(hd - boat.heading), turn = Math.max(-1.9, Math.min(1.9, d * 2.4)); boat.heading += turn * dt; boat.speed += (want * (1 - Math.min(0.7, Math.abs(d) * 0.35)) - boat.speed) * Math.min(1, dt * 1.5);
    let x = p.x + Math.sin(boat.heading) * boat.speed * dt, z = p.z + Math.cos(boat.heading) * boat.speed * dt;
    let dock = -9, dd = 99;
    for (const i of ids) {
      const c = isleAt(i), dx = x - c.x, dz = z - c.z, dist = Math.hypot(dx, dz); if (dist > 75) continue;
      const q = isle(i), in3 = q.T.inland(dx, dz) + 4.4, e = Math.hypot(dx - 1.5, dz - q.pier.z1);
      if (e < dd) { dd = e; dock = i; }
      if (in3 > 0) { const nx = dx / dist, nz = dz / dist, k = Math.min(in3, 9 * dt + in3 * 0.3), side = Math.sign(nx * Math.cos(boat.heading) - nz * Math.sin(boat.heading)) || 1; x += nx * k + -nz * side * -3 * dt; z += nz * k + nx * side * -3 * dt; boat.speed *= 1 - dt * 0.8; if (!s.on) boat.heading += side * dt * -1.2 * -1; }
    }
    p.x = x; p.z = z; boat.bob(t, dt, turn * 0.35); boat.root.rotation.y = boat.heading;
    if (!left && (dd > 15 || dock !== cur)) left = true;
    if (left && dd < 17 && isUnlocked(dock)) { setAct('🏝 Desembarcar', () => land(dock), 'sea'); if (dd < 7.5) land(dock); } else setAct('', null);
    yuna.root.position.copy(seatPos(boat.seat)); yuna.root.position.y -= 0.12; yuna.heading = boat.heading; yuna.root.rotation.y = boat.heading; yuna.speed = 0; yuna.ground = true; yuna.swim = false; yuna.shadow.visible = false;
    cat.root.position.copy(seatPos(boat.seatCat)); cat.root.rotation.y = boat.heading; cat.speed = 0; cat.still = 5; if (pal) { pal.root.position.copy(seatPos(boat.seatPal)); pal.root.rotation.y = boat.heading; }
    seaCoins?.update(t, dt, p, 2.6, (at) => gotCoin(V(at[0], at[1], at[2])));
    if (Math.random() < dt * 9 && boat.speed > 4) wake(p);
    lodT -= dt;
  }
  const wakes: { m: THREE.Mesh; t: number }[] = []; const wakeG = new THREE.RingGeometry(0.5, 0.72, 20).rotateX(-Math.PI / 2);
  function wake(p: THREE.Vector3) { const m = new THREE.Mesh(wakeG, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.6, depthWrite: false })); m.position.set(p.x - Math.sin(boat.heading) * 2, 0.05, p.z - Math.cos(boat.heading) * 2); m.renderOrder = 6; scene.add(m); wakes.push({ m, t: 0 }); }
  let coinN = 0, coinT = 0;
  function gotCoin(w: THREE.Vector3) { progress.coins++; coinN = t - coinT < 1.2 ? Math.min(12, coinN + 1) : 0; coinT = t; blip(660 * Math.pow(2, coinN / 12), 0.09, 'triangle', 0.3); sfx('star', { vol: 0.16, rate: 1.4 }); sparks.burst(w, 5, ['#ffd93b', '#fff3a0'], 2); refreshHud(true); }

  // ── Where to go next (paw prints)
  let pawT = 0;
  const nrm = (x: number, z: number) => { const e = 0.3; return V(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize(); };
  function goal(): { x: number; z: number } | null {
    if (hunt) return null;
    if (cur < 0) return gift() ? I.spots[0] : { x: 0.6, z: I.pier.z1 - 2.6 };
    const m = [0, 1, 2, 3].find((k) => !missionStars(cur, k)); const f = !progress.friends.includes(cur) && friendReady(cur);
    if (m !== undefined && !(f && missionsDone(cur) >= 4)) return I.spots[m]; if (f) return I.spots[4];
    return { x: 0.6, z: I.pier.z1 - 2.6 };
  }
  function guide() {
    const g = goal(), p = local(); if (!g || Math.hypot(g.x - p.x, g.z - p.z) < 4.5) { paws.mesh.count = 0; return; }
    const r = I.route(p.x, p.z, g.x, g.z); paws.set(r ? [{ x: p.x, z: p.z }, ...r] : null, height, nrm);
  }

  // ── Taps
  const ray = new THREE.Raycaster();
  function tapAt(x: number, y: number) {
    const b = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((x - b.left) / b.width) * 2 - 1, -((y - b.top) / b.height) * 2 + 1), cam);
    if (ray.ray.distanceToPoint(yuna.root.position.clone().add(V(0, 0.9, 0))) < 0.8) { yuna.emote((['wave', 'happy', 'dance'] as const)[Math.floor(Math.random() * 3)]); sfx('pop', { vol: 0.5 }); return; }
    if (ray.ray.distanceToPoint(cat.root.position.clone().add(V(0, 0.4, 0))) < 0.55) { cat.cheer(); sfx('meow'); return; }
    for (const p of pals) if (ray.ray.distanceToPoint(V(I.center.x + p.x, p.c.root.position.y + 0.8, I.center.z + p.z)) < 0.9) { p.c.cheer(); p.c.talk = 2; say('f.' + (p.c as Critter & { fid?: number }).fid); return; }
    if (hunt) { const q = hunt.pick(ray.ray); if (q) { const p = local(); route = I.route(p.x, p.z, q.x, q.z) ?? [q]; return; } }
    for (const a of actors) if (a.badge && (ray.ray.distanceToPoint(V(I.center.x + a.x, a.badge.position.y, I.center.z + a.z)) < 1.1 || (a.c.root.visible && ray.ray.distanceToPoint(V(I.center.x + a.x, a.y + 1.1, I.center.z + a.z)) < 1.2))) { dismissed = null; near = null; walkTo(a.x, a.z + 1.6); return; }
    if (ray.ray.distanceToPoint(V(boat.root.position.x, 1.4, boat.root.position.z)) < 2.2) { walkTo(0.8, I.pier.z1 - 2.6); return; }
    // March along the ray until it meets the ground.
    const o = ray.ray.origin, d = ray.ray.direction; let k = 0, gx = 0, gz = 0, hit = false;
    for (; k < 120; k += 0.25) { gx = o.x + d.x * k - I.center.x; gz = o.z + d.z * k - I.center.z; if (o.y + d.y * k <= Math.max(-0.4, height(gx, gz))) { hit = true; break; } }
    if (hit) { walkTo(gx, gz); ping(gx, gz); }
  }
  function walkTo(x: number, z: number) { const p = local(); route = height(x, z) > -0.1 ? I.route(p.x, p.z, x, z) ?? [{ x, z }] : [{ x, z }]; stuck = 0; }
  const pingM = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.5, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff27a', transparent: true, depthWrite: false, depthTest: false })); pingM.visible = false; pingM.renderOrder = 9; scene.add(pingM);
  function ping(x: number, z: number) { pingM.position.set(I.center.x + x, Math.max(0, height(x, z)) + 0.1, I.center.z + z); pingM.visible = true; gsap.killTweensOf([pingM.scale, pingM.material]); gsap.fromTo(pingM.scale, { x: 0.3, z: 0.3 }, { x: 1.5, z: 1.5, duration: 0.6 }); gsap.fromTo(pingM.material, { opacity: 1 }, { opacity: 0, duration: 0.6, onComplete: () => { pingM.visible = false; } }); }

  // ── Camera
  const eye = V(0, 0, 0), look = V(0, 0, 0); let camInit = false;
  function camera(dt: number) {
    const s = input.s; if (s.turn) { camYaw += s.turn; s.turn = 0; turnT = t; }
    const tall = Math.min(1.35, Math.max(1, H() / W()));
    const boatM = mode === 'boat', wantD = (shop ? 4.6 : boatM ? 17 : camD) * (boatM || shop ? 1 : tall), hgt = shop ? 1.1 : boatM ? 7.5 : wantD * 0.4;
    const moving = boatM ? boat.speed > 1 : yuna.speed > 1.2;
    if (moving && t - turnT > 1.5 && mode !== 'cut') { const back = (boatM ? boat.heading : yuna.heading) + Math.PI, df = wrapA(back - camYaw); if (Math.abs(df) < 2.6 || boatM) camYaw += df * Math.min(1, dt * (boatM ? 1.5 : input.s.on ? 0.85 : 1.5)); }
    if (shop) camYaw += wrapA(yuna.heading + 0.25 - camYaw) * Math.min(1, dt * 3);
    const f = yuna.root.position, tx = f.x + (shop && W() > H() ? Math.cos(camYaw) * 0.9 : 0), tz = f.z - (shop && W() > H() ? Math.sin(camYaw) * 0.9 : 0), ty = f.y + (boatM ? 1.6 : shop ? (W() > H() ? 0.95 : 0.35) : 1.55);
    look.lerp(tmp.set(tx, ty, tz), camInit ? Math.min(1, dt * 9) : 1);
    let ex = look.x + Math.sin(camYaw) * wantD, ez = look.z + Math.cos(camYaw) * wantD, ey = look.y + hgt;
    const gh = I.T.height(ex - I.center.x, ez - I.center.z) + 1.3; if (ey < gh) ey = gh; if (ey < 1) ey = 1;
    eye.lerp(tmp.set(ex, ey, ez), camInit ? Math.min(1, dt * 5) : 1); camInit = true; cam.position.copy(eye); cam.lookAt(look);
    sky.position.copy(eye);
    peek.on.value = boatM || shop ? 0 : 1; cam.updateMatrixWorld(); peek.pos.value.copy(yuna.root.position).setY(yuna.root.position.y + 1).applyMatrix4(cam.matrixWorldInverse);
  }

  // ── Main loop
  const clock = new THREE.Clock(); let slow = 0, frames = 0, played = 0;
  function frame() {
    if (closed) return;
    requestAnimationFrame(frame);
    const raw = clock.getDelta(); if (paused || document.hidden || !ready) return;
    const dt = Math.min(0.05, raw); t += dt; wind.value = t; frames++;
    // Adapt to slow devices: sharper picture first, then shadows, then details.
    if (frames > 60) { slow += raw > 0.036 ? raw : -raw * 0.7; slow = Math.max(-1, slow); if (slow > 3) { slow = -2; if (dpr > 1.05) { dpr = Math.max(1, dpr - 0.35); renderer.setPixelRatio(dpr); onResize(); } else if (renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; lights.sun.castShadow = false; scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m && !Array.isArray(m)) m.needsUpdate = true; }); low = progress.low = true; save(); } } }
    if (input.s.on || input.s.tap) lastIn = performance.now();
    if (input.s.tap) { const q = input.s.tap; input.s.tap = null; unlock(); if (mode === 'walk' && !shop) tapAt(q.x, q.y); }
    if (input.s.act) { input.s.act = false; if (act) act(); else if (near) (mcard.querySelector('.go') as HTMLElement | null)?.dispatchEvent(new Event('go')); }
    if (mode === 'walk' && !shop) walk(dt); else if (mode === 'boat') sail(dt); else { yuna.root.rotation.y = yuna.heading; yuna.speed = 0; }
    if (mode !== 'boat') { boat.bob(t, dt); boat.root.position.y = 0; cat.speed = mode === 'walk' ? follow(cat.root, cat, dt, 0.7, 1.05) : 0; if (pal && palSh) { const o = { heading: palH }; const sp = mode === 'walk' ? follow(pal.root, o, dt, 0.6, -1.5) : 0; palH = o.heading; pal.update(dt, sp); palSh.position.set(pal.root.position.x, pal.root.position.y + 0.05, pal.root.position.z); palSh.visible = true; } }
    else { if (pal) pal.update(dt, 0); if (palSh) palSh.visible = false; }
    if (mode === 'boat') yuna.play('idle'); 
    yuna.animate(dt); cat.update(dt); cat.shadow.visible = mode !== 'boat'; cat.shadow.position.set(cat.root.position.x, cat.root.position.y + 0.05, cat.root.position.z);
    if (I) {
      const p = local(); const px = p.x, pz = p.z;
      for (const a of actors) { a.c.update(dt); if (a.badge) { a.badge.position.y += Math.sin(t * 2.4 + a.m) * 0.004; } a.bubble?.update(t); if (a.c.root.visible && a.m >= 0 && Math.hypot(a.x - px, a.z - pz) < 7) a.c.root.rotation.y += wrapA(Math.atan2(px - a.x, pz - a.z) - a.c.root.rotation.y) * Math.min(1, dt * 4); }
      for (const q of pals) { q.wait -= dt; let sp = 0; const dx = q.tx - q.x, dz = q.tz - q.z, d = Math.hypot(dx, dz); if (d > 0.3) { sp = 1.7; [q.x, q.z] = I.collide(q.x + (dx / d) * sp * dt, q.z + (dz / d) * sp * dt, 0.5); q.hd += wrapA(Math.atan2(dx, dz) - q.hd) * Math.min(1, dt * 5); } else if (q.wait < 0) { q.wait = 2 + Math.random() * 5; const a = Math.random() * 6.28, r = 2 + Math.random() * 4, x = q.x + Math.cos(a) * r, z = q.z + Math.sin(a) * r; if (height(x, z) > 1 && I.T.slope(x, z) < 0.7 && Math.hypot(x, z) < 22) { q.tx = x; q.tz = z; } } if (q.wait < -3) { q.tx = q.x; q.tz = q.z; q.wait = 2; } const y = height(q.x, q.z); q.c.root.position.set(q.x, y, q.z); q.c.root.rotation.y = q.hd; q.sh.position.set(q.x, y + 0.05, q.z); q.c.update(dt, sp); if (Math.hypot(q.x - px, q.z - pz) < 1.6 && q.c.happy <= 0) q.c.cheer(); }
      if (mode === 'walk') {
        coins?.update(t, dt, tmp.set(px, yuna.root.position.y, pz), 1.05, (at) => { gotCoin(V(I.center.x + at[0], at[1], I.center.z + at[2])); if (tipOnce('coins')) say('t.coins'); });
        hunt?.update(dt, t, px, pz, cam);
        // Mission spots
        const hit = hunt || shop ? undefined : actors.find((a) => a.m >= 0 && Math.hypot(a.x - px, a.z - pz) < 2.9 && Math.abs(a.y - yuna.root.position.y) < 2.4);
        if (hit && hit !== near && dismissed !== hit.m) { near = hit; dismissed = hit.m; if (cur < 0) { route = []; talkHome(); } else { if (route.length && Math.hypot(route[route.length - 1].x - hit.x, route[route.length - 1].z - hit.z) < 3.4) route = []; showCard(hit); } }
        else if (!hit && (near || dismissed !== null)) { near = null; dismissed = null; hideCard(); }
        const atBoat = Math.hypot(px - 1, pz - (I.pier.z1 - 2.4)) < 2.6;
        if (atBoat && !hunt) { setAct('⛵ Navegar', embark, 'sea'); if (tipOnce('boat')) say('t.boat'); } else setAct('', null);
        pawT -= dt; if (pawT < 0) { pawT = 0.9; guide(); }
      } else hideCard();
    }
    paws.update(t); sparks.update(dt); dolph.update(dt, boat.root.position, boat.heading, mode === 'boat' && boat.speed > 5, () => sfx('splash', { vol: 0.16 }));
    for (let i = wakes.length - 1; i >= 0; i--) { const w = wakes[i]; w.t += dt * 0.7; w.m.scale.setScalar(1 + w.t * 2.4); (w.m.material as THREE.MeshBasicMaterial).opacity = 0.4 * (1 - w.t); if (w.t >= 1) { w.m.removeFromParent(); (w.m.material as THREE.Material).dispose(); wakes.splice(i, 1); } }
    camera(dt); lights.follow(yuna.root.position); clouds.update(dt, cam.position); sea.update(t, yuna.root.position, cam.position);
    lodT -= dt; if (lodT < 0) { lodT = 0.35; lod(); } for (const q of isles.values()) if (q.state === 'building') { q.work(7); break; }
    renderer.render(scene, cam);
    // Rest reminder for the family (minutes are counted only while playing).
    played += raw; if (played > 60) { played = 0; const d = today(); if (progress.today.day !== d) progress.today = { day: d, min: 0 }; progress.today.min++; save(); if (progress.pauseMin && progress.today.min % progress.pauseMin === 0) rest(); }
  }
  function rest() {
    if (hunt) return; paused = true; say('t.pause');
    const ok = h('button.btn.primary', 'Voltar a brincar'), l = h('div.modal-layer.w3', h('div.pause-card', h('img', { src: charSrc('tanha-sleep'), alt: '' }), h('h2', 'Hora da pausa!'), h('p', 'Bebe água, estica as pernas e descansa os olhos.'), ok)); document.body.append(l); onTap(ok, () => { l.remove(); paused = false; clock.getDelta(); });
  }

  // ── Start
  let ready = false; let pct = 4; const tick = setInterval(() => { pct += (92 - pct) * 0.07; loadBar.style.width = pct + '%'; }, 120);
  (async () => {
    try {
      await Promise.race([Promise.all([yuna.load(), cat.load()]), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 60000))]);
      if (closed) return;
      const st = progress.current >= -1 && progress.current < COUNT ? progress.current : -1;
      isle(st).loadNow(); await wait(16); setIsle(st); lod(false);
      const first = !progress.tips.includes('hello');
      if (st < 0) dropAt(0, 15, Math.PI); else dropAt(0, I.pier.z1 - 3.5, Math.PI);
      moor(); setPal(); yuna.dress(progress.outfit); boat.setSail(progress.outfit.sail);
      if (closed) return;
      ready = true; mode = 'walk'; clock.getDelta(); clearInterval(tick); loadBar.style.width = '100%'; requestAnimationFrame(frame);
      load.style.pointerEvents = 'none'; gsap.to(load, { opacity: 0, delay: 0.35, duration: 0.5, onComplete: () => load.remove() });
      yuna.emote('wave'); banner();
      if (first) { progress.tips.push('hello'); const had = progress.friends.length || progress.coins; save(); say(['t.hello', 't.walk', 't.follow', ...(had ? ['t.gifted'] : [])], 350); } else say('t.back');
    } catch (e) {
      console.error('world failed', e); clearInterval(tick);
      const again = h('button.btn.primary', '↻ Tentar outra vez'), simple = h('button.btn', 'Jogar sem 3D'); load.querySelector('b')!.textContent = 'Ups! As ilhas não carregaram.'; load.querySelector('.bar')?.remove(); load.append(again, simple, h('small', String((e as Error)?.message ?? e))); onTap(again, () => go(worldScreen)); onTap(simple, () => { progress.simple = true; save(); go(titleScreen); });
    }
  })();

  (window as unknown as { __w: unknown }).__w = { get mode() { return mode; }, get cur() { return cur; }, get ready() { return ready; }, get isle() { return I; }, get hunt() { return hunt; }, get actors() { return actors; }, get route() { return route; }, yuna, cat, boat, travel, walkTo, embark, start, finishTest: (m: number) => { const r = recordMission(cur, m, 3); finished(m, r.friend, r.first); }, info: () => ({ ...renderer.info.render, dpr }), local: () => ({ x: local().x, z: local().z }), setCam: (y: number, d: number) => { camYaw = y; camD = d; turnT = t + 1e6; }, get target() { return target; }, step: (n: number) => { for (let i = 0; i < n; i++) if (mode === 'walk') walk(1 / 30); } };

  return () => {
    closed = true; clearInterval(tick); input.dispose(); removeEventListener('resize', onResize); hunt?.stop(); document.querySelectorAll('.modal-layer.w3').forEach((x) => x.remove());
    scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry?.dispose(); }); renderer.dispose(); renderer.forceContextLoss();
  };
}
