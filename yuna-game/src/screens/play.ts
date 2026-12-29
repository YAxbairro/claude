// One mission: 3–4 exercises with a guide (Yuna, Avô Tito or Polly) in the
// corner. It opens on top of the 3D world, which waits paused underneath.
import gsap from 'gsap';
import { h, onTap, wait } from '../core/dom.ts';
import { charSrc, islandSrc } from '../core/art.ts';
import { say, sfx, music, stopVoice } from '../core/audio.ts';
import { burst, flyStar, shake, sparkle } from '../core/fx.ts';
import { progress, recordMission, learn } from '../core/store.ts';
import { ISLANDS, MISSIONS } from '../data/islands.ts';
import { MECH_TITLE, type Mech } from '../data/mechanics.ts';
import { PRAISE, ENCOURAGE, PRAISE_TITO, PRAISE_EN, ENCOURAGE_EN } from '../data/lines.ts';
import { GAMES, makeMission } from '../games/index.ts';
import type { Step } from '../games/session.ts';
import type { Ctx, Level } from '../games/types.ts';

const POSES = ['think', 'point', 'cheer', 'clap', 'wave'] as const;
export type Result = { stars: number; coins: number; first: boolean; friend: boolean } | null;

export function runMission(host: HTMLElement, islandId: number, mission: number, done: (r: Result) => void, forced?: Step[]) {
  const root = h('div.screen.play-screen');
  host.append(root);
  const isl = ISLANDS[islandId];
  root.style.setProperty('--c', isl.color);
  music('play');
  [...POSES.map((p) => 'yuna-' + p), 'tito', 'polly'].forEach((p) => { new Image().src = charSrc(p); });

  const session = forced ?? makeMission(isl, mission, progress.skill, progress.recent, progress.boost);
  let closed = false;
  const close = h('button.round-btn.close', { 'aria-label': 'Sair' }, '✕');
  const track = h('div.track', ...session.map(() => h('span.step')), h('img.track-boat', { src: charSrc('boat'), alt: '' }));
  const stars = h('div.hud-stars', h('span.star-ico', '★'), h('b', '0'));
  const stage = h('div.stage');
  const buddy = h('img.buddy', { src: charSrc('yuna-think'), alt: '', draggable: 'false' });
  const bubbleText = h('p');
  const replay = h('button.replay', { 'aria-label': 'Ouvir outra vez' }, '🔊');
  const bubble = h('div.buddy-bubble', bubbleText, replay);
  const title = h('div.mech-title');
  root.append(
    h('div.play-bg', { style: { backgroundImage: `url(${islandSrc(islandId)})` } }),
    h('div.hud.play-hud', close, track, stars), title, stage, h('div.buddy-zone', buddy, bubble));
  gsap.from(root, { opacity: 0, duration: 0.3 });

  let lastKeys: string[] = [], lastText = '', bubbleToken = 0, who: 'yuna' | 'tito' | 'polly' = 'yuna';
  // The bubble shows the instruction while the guide speaks, then shrinks to a
  // small speaker button so it never covers the game.
  const speakBubble = async (keys: string[], text: string) => {
    const t = ++bubbleToken;
    bubbleText.textContent = text;
    bubble.classList.remove('collapsed');
    gsap.fromTo(bubble, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2)' });
    if (keys.length) await say(keys);
    await wait(keys.length ? 900 : 2500);
    if (t === bubbleToken && !closed) bubble.classList.add('collapsed');
  };
  const setFace = (src: string) => {
    if (buddy.getAttribute('src') === src) { gsap.fromTo(buddy, { scale: 0.92 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' }); return; }
    gsap.to(buddy, { scale: 0.85, duration: 0.1, onComplete: () => { buddy.setAttribute('src', src); gsap.to(buddy, { scale: 1, duration: 0.35, ease: 'back.out(3)' }); } });
  };
  const setMood = (pose: string) => setFace(charSrc(who === 'yuna' ? 'yuna-' + pose : who));
  let praiseIdx = Math.floor(Math.random() * PRAISE.length), lastEncourage = 0;
  const praise = () => { praiseIdx += 1 + Math.floor(Math.random() * 3); return who === 'polly' ? 'pp.' + (praiseIdx % PRAISE_EN.length) : who === 'tito' && praiseIdx % 2 ? 'tp.' + (praiseIdx % PRAISE_TITO.length) : 'p.' + (praiseIdx % PRAISE.length); };

  const makeCtx = (mech: Mech, level: Level): Ctx => {
    const ctx: Ctx = {
      island: isl, level, mech, stage, mistakes: 0, closed: () => closed,
      guide: (w) => { who = w; setMood('think'); },
      instruct: async (keys, text) => { lastKeys = keys; lastText = text; await speakBubble(keys, text); },
      say: (k) => say(k),
      good: async (el, final) => { sfx('correct'); if (el) sparkle(el, final ? 14 : 8); setMood(final ? 'cheer' : 'clap'); await say(praise()); if (final) await wait(120); },
      bad: (el) => {
        sfx('wrong', { vol: 0.6 });
        if (el) shake(el);
        ctx.mistakes++;
        setMood('think');
        const now = performance.now();
        if (now - lastEncourage > 3000) { lastEncourage = now; say(who === 'polly' ? 'pr.' + Math.floor(Math.random() * ENCOURAGE_EN.length) : 'e.' + Math.floor(Math.random() * ENCOURAGE.length)); }
      },
      mood: (p) => setMood(p),
    };
    return ctx;
  };
  const leave = (r: Result) => { closed = true; stopVoice(); gsap.to(root, { opacity: 0, duration: 0.25, onComplete: () => { root.remove(); done(r); } }); };
  onTap(replay, () => { if (lastText) speakBubble(lastKeys, lastText); });
  onTap(buddy, () => { if (lastText) speakBubble(lastKeys, lastText); gsap.fromTo(buddy, { y: 0 }, { y: -16, yoyo: true, repeat: 1, duration: 0.15 }); });
  onTap(close, () => leave(null));

  const moveBoat = (k: number) => {
    const steps = track.querySelectorAll('.step');
    steps.forEach((s, i) => s.classList.toggle('done', i < k));
    const target = steps[Math.min(k, steps.length - 1)] as HTMLElement, boat = track.querySelector('.track-boat') as HTMLElement;
    gsap.to(boat, { x: target.offsetLeft + target.offsetWidth / 2 - boat.offsetWidth / 2, duration: 0.6, ease: 'power2.inOut' });
  };

  (async () => {
    await wait(350);
    moveBoat(0);
    let mistakes = 0;
    for (let k = 0; k < session.length; k++) {
      if (closed) return;
      const { mech, level } = session[k];
      stage.innerHTML = '';
      stage.className = `stage m-${mech}`;
      title.textContent = MECH_TITLE[mech];
      gsap.fromTo(title, { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(2)' });
      who = 'yuna';
      const ctx = makeCtx(mech, level as Level);
      try { await GAMES[mech](ctx); } catch (e) { console.error('game failed', mech, e); }
      if (closed) return;
      mistakes += ctx.mistakes;
      learn(mech, ctx.mistakes);
      flyStar(track.querySelectorAll('.step')[k], () => { sfx('star', { vol: 0.6 }); (stars.querySelector('b') as HTMLElement).textContent = String(k + 1); });
      moveBoat(k + 1);
      await gsap.to(stage.children, { opacity: 0, y: -20, duration: 0.3 });
    }
    finish(mistakes);
  })();

  async function finish(mistakes: number) {
    const earned = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;
    const res = recordMission(islandId, mission, earned);
    stage.innerHTML = ''; title.textContent = '';
    music(null); sfx('fanfare'); burst(0.5, 0.45, true);
    const starEls = [0, 1, 2].map((i) => h(`span.res-star${i < earned ? '.on' : ''}`, '★'));
    const go = h('button.btn.primary.big-go', mission === 4 && res.friend ? '💛 Salvar o amigo!' : '▶ Continuar');
    const card = h('div.result-card',
      h('img.res-yuna', { src: charSrc('yuna-cheer'), alt: '' }), h('img.res-tanha', { src: charSrc('tanha-happy'), alt: '' }),
      h('h2', 'Missão completa!'), h('p', `${isl.name} · ${MISSIONS[mission].name}`), h('div.res-stars', ...starEls),
      h('div.res-coins', h('i.coin.mini', ''), h('b', `+${res.coins}`)), h('div.res-actions', go));
    root.append(h('div.result-layer', card));
    gsap.from(card, { scale: 0.5, opacity: 0, duration: 0.6, ease: 'back.out(1.8)' });
    starEls.forEach((s, i) => gsap.from(s, { scale: 0, rotation: -180, duration: 0.6, delay: 0.4 + i * 0.25, ease: 'back.out(3)', onStart: () => { if (i < earned) sfx('star', { rate: 1 + i * 0.12 }); } }));
    let out = false;
    onTap(go, () => { if (out) return; out = true; sfx('tap'); leave({ stars: earned, ...res }); });
    say('t.done.' + Math.floor(Math.random() * 3));
  }
  return () => { closed = true; root.remove(); };
}
