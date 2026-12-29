// The island as a place to walk in. Same four stages as the drawn version, same saves.
import gsap from 'gsap';
import { h, onTap, wait } from '../core/dom.ts';
import { islandSrc } from '../core/art.ts';
import { music, preloadVoice, say, sfx, stopVoice, unlock } from '../core/audio.ts';
import { burst } from '../core/fx.ts';
import { missionStars, progress, save } from '../core/store.ts';
import { sample } from '../core/rng.ts';
import { ISLANDS } from '../data/islands.ts';
import { ITEMS } from '../data/items.ts';
import { PLACES } from '../data/world.ts';
import { go } from '../main.ts';
import { createWorld, type World } from '../w3/world.ts';
import { runMission } from './play.ts';
import { STAGES, doneCount, hud, islandScreen, mapScreen, openIsland, restDue, starsOf } from './trail.ts';

const WORDS = Object.values(ITEMS).filter((x) => x.art === 'img' && x.en).map((x) => x.id);
const ANIMALS = new Set(['vaca', 'ovelha', 'gato', 'cao']), TUNES: Record<string, string> = { piano: 'inst-piano', drum: 'inst-tambor', guitar: 'inst-guitarra', bell: 'inst-sino', bus: 've-autocarro', train: 've-comboio', rocket: 've-foguetao' };

export function island3d(root: HTMLElement, i: number, arriving = false) {
  const isl = ISLANDS[i], fr = PLACES[i].friend; music('map'); progress.current = i; save();
  root.classList.add('w3-screen'); root.style.setProperty('--c', isl.color); preloadVoice(['isl.' + i, 's.' + i, 'f.' + i]);
  const bar = h('i'), load = h('div.w3-load', h('img', { src: islandSrc(i), alt: '' }), h('b', isl.name), h('div.bar', bar));
  const stage = h('div.w3-stage'), mapB = h('button.btn.tr-mapb', { 'aria-label': 'Mapa' }, '🗺 ', h('b', 'Mapa')), playB = h('button.btn.primary.tr-play'), word = h('div.w3-word');
  const steps = STAGES.map((s, k) => h('button.w3-step', { 'aria-label': `Fase ${k + 1}: ${s.name}` }, h('b', String(k + 1)), h('em', k === 3 ? fr.name : s.name)));
  const top = h('div.w3-top', h('div.tr-title', h('span.tr-num', String(i + 1)), h('b', isl.name)), h('div.w3-steps', ...steps));
  let head = hud(mapB, () => go((r) => openIsland(r, i))); root.append(stage, head, top, word, playB, load);
  let world: World | null = null, dead = false, busy = true, seen = 0, wordT = 0;

  const own = isl.items.filter((id) => ITEMS[id]?.art === 'img' && ITEMS[id].en), words = sample(own, 6); if (words.length < 6) words.push(...sample(WORDS.filter((w) => !words.includes(w)), 6 - words.length));
  preloadVoice(words.flatMap((w) => ['n.' + w, 'en.' + w]));
  /** The word appears big in English, small in Portuguese, and both are spoken. */
  const teach = (id: string) => { const it = ITEMS[id]; if (!it) return; word.replaceChildren(h('b', it.en ? it.en : it.word), ...(it.en ? [h('span', it.word)] : [])); word.classList.add('on'); clearTimeout(wordT); wordT = window.setTimeout(() => word.classList.remove('on'), 2600); say(it.en ? ['n.' + id, 'en.' + id] : 'n.' + id); };

  const paint = () => {
    const n = doneCount(i); world?.refresh(n);
    steps.forEach((s, k) => { const st = missionStars(i, STAGES[k].m); s.classList.toggle('done', st > 0); s.classList.toggle('next', k === n); (s.querySelector('b') as HTMLElement).textContent = st ? '★' : String(k + 1); });
    playB.replaceChildren(h('span', n < 4 ? '▶' : '⛵'), n < 4 ? ` Fase ${n + 1}` : i + 1 < ISLANDS.length ? ` Ilha ${i + 2}` : ' Mapa');
  };
  const redoHud = () => { const f = hud(mapB, () => go((r) => openIsland(r, i))); head.replaceWith(f); head = f; };

  async function play(k: number) {
    if (!world || busy) return; unlock();
    if (k > doneCount(i)) { sfx('wrong', { vol: 0.35 }); say('t.follow'); gsap.fromTo(playB, { scale: 1 }, { scale: 1.12, yoyo: true, repeat: 3, duration: 0.16 }); return; }
    stopVoice(); sfx('tap'); if (!(await world.goTo(k)) || dead || busy) return;
    busy = true; world.setMood('cheer', .9); sfx('pop'); world.spark(world.spots[k].clone().setY(world.spots[k].y + .6), 18); await wait(650); if (dead) return;
    const before = doneCount(i); wait(500).then(() => { if (busy) world?.pause(true); });
    runMission(root, i, STAGES[k].m, async (r) => {
      if (dead || !world) return; world.pause(false); music('map'); redoHud(); if (!r) { busy = false; paint(); return; }
      if (r.friend) { playB.classList.add('off'); paint(); await wait(300); burst(0.5, 0.45, true); sfx('fanfare'); say(['t.friendFree', 'f.' + i]); banner(`${fr.name} está livre!`, `Já salvaste ${progress.friends.length} de 35 amigos`); await world.rescue(); playB.classList.remove('off'); busy = false; return; }
      paint(); const n = doneCount(i); busy = false; world.setMood('cheer', 1.4);
      if (restDue()) say('t.pause'); else if (n > before && n === 3) say('t.friendReady'); else if (n > before) say('t.follow');
    });
  }
  function banner(a: string, b: string) { const el = h('div.isle-banner', h('h2', a), h('p', b)); root.append(el); gsap.fromTo(el, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(1.8)' }); gsap.to(el, { opacity: 0, delay: 3, duration: 0.4, onComplete: () => el.remove() }); }

  async function sail() {
    if (!world || busy) return; busy = true; unlock(); const to = i + 1 < ISLANDS.length ? i + 1 : -1; if (to < 0) { go((r) => mapScreen(r)); return; }
    sfx('tap'); playB.classList.add('off'); let gone = false; const off = () => { if (gone || dead) return; gone = true; go((r) => openIsland(r, to, true)); };
    wait(900).then(() => { if (!dead) stage.addEventListener('pointerdown', off, { once: true }); });
    wait(1500).then(() => { if (!dead) sfx('sail', { vol: 0.7 }); }); await world.leave(); off();
  }
  steps.forEach((s, k) => onTap(s, () => play(k)));
  onTap(playB, () => (doneCount(i) < 4 ? play(doneCount(i)) : sail()));
  onTap(mapB, () => { sfx('tap'); go((r) => mapScreen(r)); });
  paint();

  const low = progress.low || ((navigator as { deviceMemory?: number }).deviceMemory ?? 4) <= 2;
  createWorld(stage, i, words, { low, saved: progress.friends.includes(i), tick: (p) => { bar.style.width = Math.min(100, p * 100) + '%'; } }, {
    bubble: (b) => { sfx('pop'); teach(b.id); if (++seen === words.length) setTimeout(() => { if (!dead) { burst(0.5, 0.5); sfx('cheer', { vol: 0.5 }); say('pl.win'); world?.setMood('cheer', 1.6); } }, 2700); },
    thing: (t) => { const s = t.item && ANIMALS.has(t.item) ? 'an-' + t.item : TUNES[t.name]; if (s) sfx(s, { vol: 0.7 }); else sfx('pop', { rate: 0.8 + Math.random() * 0.5, vol: 0.6 }); if (t.item) teach(t.item); },
    self: () => sfx('meow', { vol: 0.6 }), stageTap: play,
  }).then(async (w) => {
    if (dead) { w.destroy(); return; } world = w; (window as unknown as { __w: World }).__w = w; const n = doneCount(i); w.refresh(n); w.startAt(Math.min(3, n));
    const first = !progress.tips.includes('w3'); if (first) { progress.tips.push('w3'); save(); }
    gsap.to(load, { opacity: 0, duration: 0.35, onComplete: () => load.remove() });
    if (arriving) { playB.classList.add('off'); say(['isl.' + i, 's.' + i]); await w.arrive(); if (dead) return; playB.classList.remove('off'); busy = false; }
    else { w.intro(); busy = false; if (first) say(['t.hello', 't.walk', 't.follow']); else if (restDue()) say('t.pause'); else say(starsOf(i) ? ['isl.' + i, 't.follow'] : ['isl.' + i, 's.' + i]); await wait(900); if (!dead && !w.walking) w.setMood('wave', 1.8); }
  }).catch((e) => { console.error('3D island failed', e); if (dead) return; root.className = 'screen'; root.replaceChildren(); drawn = islandScreen(root, i, arriving); });
  let drawn: (() => void) | null = null;
  return () => { dead = true; clearTimeout(wordT); world?.destroy(); drawn?.(); };
}

