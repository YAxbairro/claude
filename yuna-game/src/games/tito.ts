// Avô Tito's exercises: sums, words, reading, clocks, coins, feelings,
// opposites, stories in order and first steps in programming.
import gsap from 'gsap';
import { h, onTap, svg, wait } from '../core/dom.ts';
import { art, charSrc } from '../core/art.ts';
import { say, sfx, blip } from '../core/audio.ts';
import { popIn, pop, sparkle, shake } from '../core/fx.ts';
import { ITEMS } from '../data/items.ts';
import { SYLLABLES, SPELL, RHYMES, STORIES, OPPOSITES, FEELINGS, type OppArt, type Feeling } from '../data/language.ts';
import { between, pick, sample, shuffle, fresh } from '../core/rng.ts';
import { type Ctx, type Game, testHook, numKey } from './types.ts';
import { choose } from './choice.ts';

const v2 = () => between(0, 1);
const upper = (s: string) => s.toLocaleUpperCase('pt-PT');
const countPool = (ctx: Ctx) => { const p = ctx.island.items.filter((id) => ITEMS[id].art === 'img'); return p.length >= 3 ? p : ['maca', 'banana', 'concha', 'estrela', 'peixe']; };
const near = (n: number, max: number, k = 3) => { const s = new Set([n]); let d = 1; while (s.size < k) { for (const x of shuffle([n - d, n + d])) if (x >= 1 && x <= max && s.size < k) s.add(x); d++; } return shuffle([...s]); };
const pile = (id: string, n: number, cls = '') => h(`div.pile${cls}`, { style: { '--n': String(Math.ceil(Math.sqrt(n))) } }, ...Array.from({ length: n }, () => h('div.pi', art(id))));

export const addup: Game = async (ctx) => {
  ctx.guide('tito');
  const max = [4, 5, 7, 10, 13, 18][ctx.level];
  const total = between(Math.max(2, Math.floor(max * 0.55)), max), a = between(1, total - 1), b = total - a;
  const [id] = fresh(countPool(ctx), 1);
  const row = h('div.sum-row', pile(id, a), h('span.op', '+'), pile(id, b), h('span.op', '='), h('div.sum-q', '?'));
  const label = h('div.sum-num', `${a} + ${b} = ?`);
  ctx.stage.append(h('div.sum-wrap', row, ctx.level >= 1 ? label : null));
  popIn([...row.children], 0.1);
  await choose(ctx, { ids: near(total, 20, ctx.level >= 3 ? 4 : 3).map((x) => 'n' + x), correct: 'n' + total, keys: [`i.addup.${v2()}`], text: 'Quantos são ao todo?', sayWrong: false });
  row.querySelector('.sum-q')!.textContent = String(total);
  pop(row.querySelector('.sum-q')!, 1.4);
  await say([numKey(total)]);
};

export const takeaway: Game = async (ctx) => {
  ctx.guide('tito');
  const n = [4, 5, 6, 9, 12, 15][ctx.level] - between(0, 1), gone = between(1, Math.max(1, Math.floor(n * 0.6))), left = n - gone;
  const [id] = fresh(countPool(ctx), 1);
  const items = Array.from({ length: n }, () => h('div.pi', art(id)));
  const row = h('div.away-row', { style: { '--n': String(n <= 6 ? n : Math.ceil(n / 2)) } }, ...items);
  const wrap = h('div.sum-wrap', row);
  ctx.stage.append(wrap);
  popIn(items, 0.05);
  const instr = ctx.instruct([`i.takeaway.${v2()}`], `Eram ${n}. ${gone} ${gone === 1 ? 'foi-se' : 'foram-se'} embora. Quantos ficaram?`);
  await wait(1400);
  for (const el of shuffle(items).slice(0, gone)) { sfx('whoosh', { vol: 0.3 }); gsap.to(el, { y: -260, x: between(-120, 120), rotation: between(-90, 90), opacity: 0.0, duration: 0.8, ease: 'power2.in' }); el.classList.add('gone'); await wait(280); }
  await instr;
  if (ctx.level >= 2) wrap.append(h('div.sum-num', `${n} − ${gone} = ?`));
  await choose(ctx, { ids: near(left, 20, ctx.level >= 3 ? 4 : 3).map((x) => 'n' + x), correct: 'n' + left, keys: [], text: 'Quantos ficaram?', sayWrong: false });
  await say(numKey(left));
};

export const numline: Game = async (ctx) => {
  ctx.guide('tito');
  const L = ctx.level, len = L < 2 ? 4 : 5, step = L >= 5 ? 2 : 1, down = L >= 4 && Math.random() < 0.5;
  const max = [5, 8, 12, 16, 20, 20][L], start = between(1, max - (len - 1) * step);
  let seq = Array.from({ length: len }, (_, i) => start + i * step);
  if (down) seq = seq.reverse();
  const gap = between(L === 0 ? 2 : 1, len - 1), ans = seq[gap];
  const row = h('div.numline', ...seq.map((x, i) => h(`div.nl${i === gap ? '.blank' : ''}`, i === gap ? '?' : art('n' + x))));
  ctx.stage.append(row);
  popIn([...row.children], 0.08);
  await choose(ctx, { ids: near(ans, 20, L >= 2 ? 4 : 3).map((x) => 'n' + x), correct: 'n' + ans, keys: [`i.numline.${v2()}`], text: 'Que número falta?', sayWrong: false });
  const b = row.querySelector('.blank')!; b.classList.remove('blank'); b.textContent = ''; b.append(art('n' + ans)); pop(b, 1.3);
  if (L < 3) { for (let i = 0; i < len; i++) { pop(row.children[i], 1.15); await say(numKey(seq[i])); } } else await say(numKey(ans));
};

export const coins: Game = async (ctx) => {
  ctx.guide('tito');
  const L = ctx.level, price = between([2, 3, 4, 6, 8, 11][L], [4, 5, 7, 10, 14, 20][L]);
  const kinds = L < 2 ? [1] : L < 4 ? [1, 2] : [1, 2, 5];
  const [id] = fresh(ctx.island.items.filter((x) => ITEMS[x].art === 'img').length ? ctx.island.items.filter((x) => ITEMS[x].art === 'img') : ['maca'], 1);
  const total = h('b.pay-total', '0');
  const table = h('div.pay-table');
  const purse = h('div.purse', ...kinds.map((k) => h(`button.coin.c${k}`, { 'data-v': String(k) }, String(k))));
  const undo = h('button.round-btn.undo', { 'aria-label': 'Tirar moeda' }, '↶');
  const ok = h('button.btn.primary.pay-ok', '✔ Pagar');
  ctx.stage.append(h('div.pay-wrap', h('div.shop-item', h('div.big-item', art(id)), h('div.price', h('span', String(price)), h('i.coin.mini', ''))), h('div.pay-right', table, h('div.pay-line', total, h('span', `/ ${price}`), undo), purse, ok)));
  popIn([...purse.children], 0.08);
  ctx.mood('think');
  const instr = ctx.instruct([`i.coins.${v2()}`], `Custa ${price}. Põe as moedas certas!`);
  let sum = 0; const put: { el: HTMLElement; v: number }[] = [];
  testHook({ pay: price });
  const upd = () => { total.textContent = String(sum); total.classList.toggle('over', sum > price); };
  await new Promise<void>((res) => {
    purse.querySelectorAll<HTMLElement>('.coin').forEach((c) => onTap(c, () => {
      if (put.length >= 20) return;
      const v = Number(c.dataset.v); sum += v; const el = h(`div.coin.c${v}`, String(v)); table.append(el); put.push({ el, v }); popIn(el); sfx('drop'); blip(500 + sum * 25, 0.07, 'triangle'); upd(); say(numKey(Math.min(20, sum)));
    }));
    onTap(undo, () => { const l = put.pop(); if (l) { sum -= l.v; l.el.remove(); sfx('tap'); upd(); } });
    onTap(ok, async () => { if (sum === price) res(); else { ctx.bad(table); } });
  });
  await instr;
  sfx('star');
  await ctx.good(table, true);
};

const clockSvg = (hour: number, half = false) => {
  const s = svg('svg', { viewBox: '0 0 200 200', class: 'clock' });
  s.append(svg('circle', { cx: 100, cy: 100, r: 95, fill: '#ff8a3c' }), svg('circle', { cx: 100, cy: 100, r: 82, fill: '#fffdf5' }));
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; const t = svg('text', { x: 100 + Math.sin(a) * 66, y: 100 - Math.cos(a) * 66 + 8, 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 800, fill: '#2c2350' }); t.textContent = String(i); s.append(t); }
  const hand = (deg: number, len: number, w: number, c: string) => svg('line', { x1: 100, y1: 100, x2: 100 + Math.sin((deg * Math.PI) / 180) * len, y2: 100 - Math.cos((deg * Math.PI) / 180) * len, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' });
  s.append(hand(half ? 180 : 0, 56, 7, '#2f8ff0'), hand(hour * 30 + (half ? 15 : 0), 38, 11, '#ef3b4b'), svg('circle', { cx: 100, cy: 100, r: 8, fill: '#2c2350' }));
  return s;
};
export const clock: Game = async (ctx) => {
  ctx.guide('tito');
  const half = ctx.level >= 5 && Math.random() < 0.5, hour = between(1, half ? 11 : 12), k = ctx.level >= 4 ? 4 : 3;
  const opts = near(hour, half ? 11 : 12, k).map((x) => `h${x}`);
  const hero = h('div.clock-hero'); hero.append(clockSvg(hour, half));
  await choose(ctx, { ids: opts, correct: `h${hour}`, hero, keys: [`i.clock.${v2()}`], text: 'Que horas são?', sayWrong: false, render: (id) => h('div.time-card', half ? `${id.slice(1)}:30` : `${id.slice(1)}:00`) });
  await say(half ? `t.hh.${hour}` : `t.h.${hour}`);
};

export const syllables: Game = async (ctx) => {
  ctx.guide('tito');
  const len = (id: string) => SYLLABLES[id].split('-').length;
  const [lo, hi] = [[1, 2], [1, 3], [2, 3], [2, 4], [3, 4], [3, 5]][ctx.level];
  const ok = (id: string) => SYLLABLES[id] && len(id) >= lo && len(id) <= hi;
  const local = ctx.island.items.filter(ok), pool = local.length >= 3 ? local : Object.keys(SYLLABLES).filter(ok);
  const [id] = fresh(pool, 1), parts = SYLLABLES[id].split('-'), n = parts.length;
  const drum = h('button.big-drum', h('span', '🥁'));
  const beads = h('div.syl', ...parts.map((p) => h('span', { 'data-p': p }, ctx.level < 2 ? p : '•')));
  const ok2 = h('button.btn.primary', '✔ Pronto');
  const pic = h('button.big-item', art(id)); onTap(pic, () => say('t.' + id));
  ctx.stage.append(h('div.syl-wrap', pic, beads, h('div.syl-ctl', drum, ok2)));
  popIn([pic, drum, ok2], 0.1);
  let hits = 0;
  const instr = ctx.instruct([`i.syllables.${v2()}`, 't.' + id], `${ITEMS[id].word}: quantos bocadinhos?`);
  testHook({ drum: n });
  await new Promise<void>((res) => {
    onTap(drum, () => {
      if (hits >= 7) return;
      hits++; sfx('inst-tambor', { vol: 0.9 }); pop(drum, 1.12);
      while (beads.children.length < hits) beads.append(h('span.extra', '•'));
      [...beads.children].forEach((c, i) => c.classList.toggle('on', i < hits));
    });
    onTap(ok2, async () => {
      if (!hits) { pop(drum, 1.2); return; }
      if (hits === n) return res();
      ctx.bad(beads); hits = 0; await wait(500); beads.querySelectorAll('.extra').forEach((x) => x.remove()); [...beads.children].forEach((c) => c.classList.remove('on')); say('t.' + id);
    });
  });
  await instr;
  [...beads.children].forEach((c, i) => { c.textContent = parts[i] ?? ''; });
  await ctx.good(beads, true);
  await say('t.' + id);
};

export const rhyme: Game = async (ctx) => {
  ctx.guide('tito');
  const fam = pick(RHYMES), [a, b] = sample(fam, 2);
  const others = sample(Object.keys(SYLLABLES).filter((x) => !fam.includes(x) && SYLLABLES[x].slice(-2) !== SYLLABLES[a].slice(-2) && ITEMS[x].art === 'img'), [2, 2, 2, 3, 3, 5][ctx.level]);
  const hero = h('button.word-hero', h('div.wh-art', art(a)), h('b', ITEMS[a].word)); onTap(hero, () => say('t.' + a));
  await choose(ctx, { ids: shuffle([b, ...others]), correct: b, hero, keys: [`i.rhyme.${v2()}`, 't.' + a], text: `O que rima com ${ITEMS[a].word}?`, wordKey: 't.' });
  await say(['t.' + a, 't.' + b]);
};

const spellPool = (ctx: Ctx, lv: number) => { const p = SPELL[Math.max(0, Math.min(3, lv))]; const loc = p.filter((x) => ctx.island.items.includes(x)); return loc.length >= 2 ? loc : p; };
const VOW = 'AEIOU';
export const spell: Game = async (ctx) => {
  ctx.guide('tito');
  const [id] = fresh(spellPool(ctx, [0, 0, 1, 1, 2, 3][ctx.level]), 1);
  const word = upper(ITEMS[id].word), extra = [0, 1, 1, 2, 3, 3][ctx.level];
  const letters = shuffle([...word, ...sample([...'AEIOULMPSTBCRNV'].filter((c) => !word.includes(c)), extra)]);
  await buildWord(ctx, { pic: id, word, letters, ghost: ctx.level <= 1, keys: [`i.spell.${v2()}`, 't.' + id], text: `Escreve: ${ctx.level <= 1 ? word : '?'}`, done: ['t.' + id], onPic: 't.' + id });
};

/** Shared by Tito (Portuguese) and Polly (English). */
export async function buildWord(ctx: Ctx, o: { pic: string; word: string; letters: string[]; ghost: boolean; keys: string[]; text: string; done: string[]; onPic: string; letterKey?: (c: string) => string }) {
  const pic = h('button.big-item', art(o.pic)); onTap(pic, () => say(o.onPic));
  const slots = h('div.slots', ...[...o.word].map((c) => h('div.lslot', o.ghost ? h('i', c) : '')));
  const tiles = h('div.tiles', ...o.letters.map((c, i) => h('button.ltile', { 'data-c': c, style: { '--hue': String((i * 47) % 360) } }, c)));
  ctx.stage.append(h('div.spell-wrap', pic, slots, tiles));
  popIn([pic, ...slots.children, ...tiles.children], 0.04);
  ctx.mood('think');
  const instr = ctx.instruct(o.keys, o.text);
  testHook({ word: o.word });
  let k = 0, wrong = 0;
  (slots.children[0] as HTMLElement).classList.add('next');
  await new Promise<void>((res) => tiles.querySelectorAll<HTMLElement>('.ltile').forEach((t) => onTap(t, () => {
    if (t.classList.contains('used') || k >= o.word.length) return;
    if (t.dataset.c !== o.word[k]) {
      ctx.bad(t); wrong++;
      if (wrong >= 2) { const good = [...tiles.children].find((x) => (x as HTMLElement).dataset.c === o.word[k] && !x.classList.contains('used')); good?.classList.add('hint'); setTimeout(() => good?.classList.remove('hint'), 2400); }
      return;
    }
    wrong = 0;
    const s = slots.children[k] as HTMLElement; s.textContent = t.dataset.c!; s.classList.add('ok'); s.classList.remove('next'); t.classList.add('used'); pop(s, 1.25); sfx('snap'); blip(440 * Math.pow(2, k / 7), 0.08, 'triangle');
    if (o.letterKey) say(o.letterKey(t.dataset.c!));
    k++;
    if (k === o.word.length) setTimeout(res, 550); else (slots.children[k] as HTMLElement).classList.add('next');
  })));
  await instr;
  sparkle(slots, 14);
  await say(o.done);
  await ctx.good(slots, true);
}

export const fill: Game = async (ctx) => {
  ctx.guide('tito');
  const [id] = fresh(spellPool(ctx, [0, 1, 1, 2, 3, 3][ctx.level]), 1);
  const word = upper(ITEMS[id].word), spots = [...word].map((c, i) => ({ c, i })).filter((x) => (ctx.level < 4 ? VOW.includes(x.c) || Math.random() < 0.3 : true));
  const gap = pick(spots.length ? spots : [{ c: word[0], i: 0 }]);
  const cand = VOW.includes(gap.c) ? [...VOW] : [...'LMPSTBCRNV'];
  const opts = shuffle([gap.c, ...sample(cand.filter((c) => c !== gap.c), [2, 2, 2, 3, 3, 4][ctx.level])]);
  const slots = h('div.slots.inline', ...[...word].map((c, i) => h(`div.lslot${i === gap.i ? '.next' : '.ok'}`, i === gap.i ? '' : c)));
  const pic = h('button.big-item', art(id)); onTap(pic, () => say('t.' + id));
  await choose(ctx, { ids: opts, correct: gap.c, hero: h('div.fill-hero', pic, slots), keys: [`i.fill.${v2()}`, 't.' + id], text: 'Que letra falta?', sayWrong: false, render: (c) => h('div.letter-card', c) });
  const s = slots.children[gap.i] as HTMLElement; s.textContent = gap.c; s.classList.add('ok'); pop(s, 1.4);
  await say('t.' + id);
};

export const read: Game = async (ctx) => {
  ctx.guide('tito');
  const pool = spellPool(ctx, [0, 0, 1, 2, 3, 3][ctx.level]), [id] = fresh(pool, 1), word = upper(ITEMS[id].word);
  // Harder levels bring look-alike words (same first letter or same length).
  const all = SPELL.flat().filter((x) => x !== id), like = all.filter((x) => upper(ITEMS[x].word)[0] === word[0] || ITEMS[x].word.length === word.length);
  const others = sample(ctx.level >= 3 && like.length >= 5 ? like : all, [2, 2, 3, 3, 4, 5][ctx.level]);
  const hero = h('div.read-hero', word);
  await choose(ctx, { ids: shuffle([id, ...others]), correct: id, hero, keys: [`i.read.${v2()}`], text: 'Lê e toca na imagem.', wordKey: 't.' });
  await say('t.' + id);
};

export function oppArt(o: OppArt) {
  const a = art(o.item);
  const box = h(`div.opp.${o.fx ?? 'plain'}`);
  if (o.fx === 'many') box.append(...Array.from({ length: 6 }, () => h('div.pi', art(o.item)))); else box.append(a);
  if (o.fx === 'dirty') box.append(...Array.from({ length: 6 }, () => h('i.mud', { style: { left: between(18, 72) + '%', top: between(20, 72) + '%' } })));
  if (o.fx === 'clean') box.append(...Array.from({ length: 4 }, (_, i) => h('i.shine', { style: { left: [8, 78, 14, 74][i] + '%', top: [12, 8, 74, 70][i] + '%' } }, '✦')));
  if (o.fx === 'wet') box.append(...Array.from({ length: 8 }, () => h('i.drop', { style: { left: between(5, 88) + '%', top: between(0, 75) + '%' } })));
  if (o.item === 'sopa' && !o.fx) box.append(h('i.steam', '〰'), h('i.steam.b', '〰'));
  if (o.item === 'agua' && !o.fx) box.append(h('i.ice'), h('i.ice.b'));
  return box;
}
export const opposites: Game = async (ctx) => {
  ctx.guide('tito');
  const o = pick(OPPOSITES), flip = Math.random() < 0.5, shown = flip ? o.B : o.A, ans = flip ? 'a' : 'b';
  const sideName = (s: 'a' | 'b') => (s === 'a' ? o.a : o.b);
  const others = sample(OPPOSITES.filter((x) => x.id !== o.id), [1, 2, 2, 3, 3, 5][ctx.level]).map((x) => ({ key: x.id + (Math.random() < 0.5 ? '.a' : '.b'), x }));
  const right = `${o.id}.${ans}`;
  const opts = shuffle([right, ...others.map((q) => q.key)]);
  const draw = (key: string) => { const [id, s] = key.split('.'); const q = OPPOSITES.find((x) => x.id === id)!; return oppArt(s === 'a' ? q.A : q.B); };
  const other = ans === 'a' ? 'b' : 'a';
  const hero = h('div.opp-hero', oppArt(shown), h('b', sideName(other)));
  await choose(ctx, { ids: opts, correct: right, hero, keys: ['i.opposites.1', `t.o.${o.id}.${other}`], text: `O contrário de ${sideName(other)}?`, sayWrong: false, render: draw });
  await say([`t.o.${o.id}.${other}`, `t.o.${o.id}.${ans}`]);
};

// ── Feelings: Yuna-like faces drawn in SVG
export function face(f: Feeling): HTMLElement {
  const s = svg('svg', { viewBox: '0 0 200 200', class: 'face' });
  const c = (cx: number, cy: number, r: number, fill: string) => svg('circle', { cx, cy, r, fill });
  for (const [x, y, r] of [[42, 70, 34], [70, 38, 34], [110, 30, 34], [146, 48, 32], [164, 84, 30], [32, 108, 28], [170, 118, 26]]) s.append(c(x, y, r, '#3b2620'));
  s.append(c(100, 108, 66, f === 'zangado' ? '#c9744a' : '#b9764a'), c(36, 116, 12, '#b9764a'), c(164, 116, 12, '#b9764a'));
  for (const [x, y, r] of [[62, 56, 20], [88, 46, 20], [116, 48, 19], [140, 60, 17]]) s.append(c(x, y, r, '#4a3028'));
  const P = (d: string, a: Record<string, string | number> = {}) => svg('path', { d, fill: 'none', stroke: '#3b2620', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...a });
  const eye = (x: number, r = 15) => s.append(svg('ellipse', { cx: x, cy: 106, rx: r, ry: r * 1.15, fill: '#fff' }), c(x, 108, r * 0.62, '#4a2c18'), c(x + 4, 103, r * 0.24, '#fff'));
  const M: Record<Feeling, () => void> = {
    feliz: () => { eye(74); eye(126); s.append(P('M64 84 Q74 76 84 83'), P('M116 83 Q126 76 136 84'), svg('path', { d: 'M70 134 Q100 172 130 134 Z', fill: '#8a2f3a' }), svg('path', { d: 'M76 136 H124 L120 144 H80 Z', fill: '#fff' })); },
    triste: () => { eye(74); eye(126); s.append(P('M62 88 Q72 82 86 78'), P('M114 78 Q128 82 138 88'), P('M78 154 Q100 134 122 154'), svg('path', { d: 'M132 122 Q142 140 132 146 Q122 140 132 122', fill: '#5fb8f5' })); },
    zangado: () => { eye(74, 14); eye(126, 14); s.append(P('M58 78 L88 90', { 'stroke-width': 8 }), P('M142 78 L112 90', { 'stroke-width': 8 }), P('M78 150 Q100 136 122 150', { 'stroke-width': 7 }), c(52, 130, 10, '#e8553c88'), c(148, 130, 10, '#e8553c88')); },
    assustado: () => { eye(74, 19); eye(126, 19); s.append(P('M58 76 Q70 66 84 72'), P('M116 72 Q130 66 142 76'), P('M76 150 L86 143 L96 150 L106 143 L116 150 L126 143')); },
    surpreendido: () => { eye(74, 18); eye(126, 18); s.append(P('M60 74 Q74 62 86 72'), P('M114 72 Q126 62 140 74'), svg('ellipse', { cx: 100, cy: 150, rx: 13, ry: 17, fill: '#8a2f3a' })); },
    cansado: () => { s.append(P('M60 106 Q74 116 88 106'), P('M112 106 Q126 116 140 106'), svg('ellipse', { cx: 100, cy: 146, rx: 10, ry: 12, fill: '#8a2f3a' })); const z = svg('text', { x: 158, y: 50, 'font-size': 38, 'font-weight': 800, fill: '#5f7fd8' }); z.textContent = 'Z'; const z2 = svg('text', { x: 178, y: 28, 'font-size': 24, 'font-weight': 800, fill: '#8fa8f0' }); z2.textContent = 'z'; s.append(z, z2); },
  };
  M[f]();
  s.append(c(60, 128, 9, '#ff8f8f66'), c(140, 128, 9, '#ff8f8f66'));
  const d = h('div.face-box'); d.append(s); return d;
}
export const feelings: Game = async (ctx) => {
  ctx.guide('tito');
  const [id] = fresh(FEELINGS.map((f) => f.id), 1), f = FEELINGS.find((x) => x.id === id)!;
  const story = ctx.level >= 2;
  const opts = shuffle([f.id, ...sample(FEELINGS.filter((x) => x !== f).map((x) => x.id), [1, 2, 3, 3, 5, 5][ctx.level])]);
  const hero = story ? h('div.riddle-bubble', h('span.q', '♥'), h('p', f.clue)) : undefined;
  await choose(ctx, { ids: opts, correct: f.id, hero, keys: story ? ['t.fc.' + f.id, 'i.feelings.0'] : ['i.feelings.1', 't.f.' + f.id], text: story ? 'Como se sente?' : `Quem está ${f.pt}?`, sayWrong: false, render: (x) => face(x as Feeling) });
  await say('t.f.' + f.id);
};

export const order: Game = async (ctx) => {
  ctx.guide('tito');
  const st = pick(STORIES.filter((s) => s.length === (ctx.level >= 2 ? 4 : 3)));
  const slots = h('div.story-slots', ...st.map((_, i) => h('div.st-slot', h('i', String(i + 1)))));
  const row = h('div.story-row', ...shuffle(st).map((id) => h('button.card.st', { 'data-id': id }, art(id))));
  ctx.stage.append(h('div.story-wrap', slots, row));
  popIn([...slots.children, ...row.children], 0.07);
  ctx.mood('think');
  const instr = ctx.instruct([`i.order.${v2()}`], 'O que acontece primeiro?');
  testHook({ story: st });
  let k = 0;
  await new Promise<void>((res) => row.querySelectorAll<HTMLElement>('.card').forEach((c) => onTap(c, () => {
    if (c.dataset.id !== st[k]) { ctx.bad(c); return; }
    const s = slots.children[k] as HTMLElement, a = c.getBoundingClientRect(); s.textContent = ''; s.append(c); c.classList.add('ok');
    const b = c.getBoundingClientRect(); gsap.fromTo(c, { x: a.left - b.left, y: a.top - b.top }, { x: 0, y: 0, duration: 0.35, ease: 'back.out(1.4)' });
    sfx('snap'); say('t.' + st[k]); k++;
    if (k === st.length) setTimeout(res, 800);
  })));
  await instr;
  await ctx.good(slots, true);
  await say(st.map((x) => 't.' + x), 260);
};

// ── Coding: queue arrows, press play, watch Tanha walk
const DIRS = { U: [-1, 0, '⬆'], D: [1, 0, '⬇'], L: [0, -1, '⬅'], R: [0, 1, '➡'] } as const;
type Dir = keyof typeof DIRS;
export const coding: Game = async (ctx) => {
  ctx.guide('tito');
  const L = ctx.level, n = [3, 3, 4, 4, 5, 5][L];
  let walls = new Set<string>(), start = [0, 0], goal = [0, 0], sol: Dir[] = [];
  const solve = () => { const q: { p: number[]; s: Dir[] }[] = [{ p: start, s: [] }], seen = new Set([start.join()]); while (q.length) { const c = q.shift()!; if (c.p.join() === goal.join()) return c.s; for (const d of Object.keys(DIRS) as Dir[]) { const r = c.p[0] + DIRS[d][0], k = c.p[1] + DIRS[d][1], key = `${r},${k}`; if (r < 0 || k < 0 || r >= n || k >= n || walls.has(key) || seen.has(key)) continue; seen.add(key); q.push({ p: [r, k], s: [...c.s, d] }); } } return null; };
  const want = [[2, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 8]][L];
  for (let t = 0; t < 500; t++) {
    start = [between(0, n - 1), between(0, n - 1)]; goal = [between(0, n - 1), between(0, n - 1)]; walls = new Set();
    for (let i = 0; i < [0, 1, 3, 4, 7, 9][L]; i++) { const w = [between(0, n - 1), between(0, n - 1)]; if (w.join() !== start.join() && w.join() !== goal.join()) walls.add(w.join()); }
    const s = solve(); if (s && s.length >= want[0] && s.length <= want[1]) { sol = s; break; }
  }
  const board = h('div.code-board', { style: { '--n': String(n) } });
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) board.append(h(`div.cc${walls.has(`${r},${c}`) ? '.wall' : ''}${(r + c) % 2 ? '.odd' : ''}`));
  const cat = h('div.code-cat', h('img', { src: charSrc('tanha-sit'), alt: '' })), fish = h('div.code-goal', art('peixe'));
  board.append(fish, cat);
  const place = (el: HTMLElement, r: number, c: number) => { el.style.left = `${(c / n) * 100}%`; el.style.top = `${(r / n) * 100}%`; };
  place(cat, start[0], start[1]); place(fish, goal[0], goal[1]);
  const prog = h('div.prog'), pad = h('div.code-pad', ...(['L', 'U', 'D', 'R'] as Dir[]).map((d) => h('button.arrow', { 'data-d': d }, DIRS[d][2])));
  const del = h('button.round-btn.undo', { 'aria-label': 'Apagar' }, '⌫'), run = h('button.btn.primary.run', '▶');
  ctx.stage.append(h('div.code-wrap', board, h('div.code-side', prog, pad, h('div.code-ctl', del, run))));
  popIn([board, ...pad.children, run], 0.06);
  ctx.mood('point');
  const instr = ctx.instruct([`i.coding.${v2()}`], 'Escolhe as setas e carrega em ▶');
  testHook({ code: sol });
  const list: Dir[] = [], max = want[1] + 4;
  const draw = () => { prog.innerHTML = ''; list.forEach((d) => prog.append(h('span', DIRS[d][2]))); for (let i = list.length; i < Math.max(sol.length, list.length); i++) prog.append(h('span.empty')); };
  draw();
  await new Promise<void>((res) => {
    let busy = false;
    pad.querySelectorAll<HTMLElement>('.arrow').forEach((a) => onTap(a, () => { if (busy || list.length >= max) return; list.push(a.dataset.d as Dir); sfx('tap'); blip(420 + list.length * 40, 0.06, 'triangle'); draw(); }));
    onTap(del, () => { if (busy) return; list.pop(); sfx('tap'); draw(); });
    onTap(run, async () => {
      if (busy || !list.length) { if (!list.length) pop(pad, 1.05); return; }
      busy = true;
      let [r, c] = start, ok = true;
      for (let i = 0; i < list.length; i++) {
        const d = DIRS[list[i]]; prog.children[i].classList.add('now');
        const nr = r + d[0], nc = c + d[1];
        if (nr < 0 || nc < 0 || nr >= n || nc >= n || walls.has(`${nr},${nc}`)) { shake(cat.firstElementChild!); sfx('wrong', { vol: 0.5 }); ok = false; await wait(500); break; }
        r = nr; c = nc; place(cat, r, c); blip(500 + i * 50, 0.06, 'triangle'); await wait(420);
        if (r === goal[0] && c === goal[1]) break;
      }
      if (ok && r === goal[0] && c === goal[1]) return res();
      ctx.bad(null); await wait(500); place(cat, start[0], start[1]); [...prog.children].forEach((x) => x.classList.remove('now')); busy = false;
    });
  });
  await instr;
  sfx('meow');
  await ctx.good(fish, true);
};
