// Polly's exercises. She only ever speaks English; pictures carry the meaning,
// so a child who can't read still understands every question.
import { h, onTap, svg, wait } from '../core/dom.ts';
import { art } from '../core/art.ts';
import { say, sfx, blip } from '../core/audio.ts';
import { popIn, pop } from '../core/fx.ts';
import { ITEMS } from '../data/items.ts';
import { EN_BIG, EN_COLORS, EN_NUM, EN_PETS, EN_PLURAL, EN_SHAPES, EN_SPELL, EN_WHERE, EN_YESNO, FEELINGS, a_an, type Feeling } from '../data/language.ts';
import { between, pick, sample, shuffle, fresh, chance } from '../core/rng.ts';
import { type Game, testHook } from './types.ts';
import { choose } from './choice.ts';
import { buildWord, face } from './tito.ts';

export const english: Game = async (ctx) => {
  ctx.guide('polly');
  let pool = ctx.island.items.filter((id) => ITEMS[id].en);
  if (pool.length < 4) pool = [...EN_YESNO];
  const [t] = fresh(pool, 1), word = ITEMS[t].en!;
  const ids = shuffle([t, ...sample(pool.filter((x) => x !== t), Math.min(pool.length - 1, [2, 3, 3, 4, 5, 5][ctx.level]))]);
  const hero = h('button.word-chip', '🔊 ', ctx.level >= 1 ? word : '…'); onTap(hero, () => say('en.' + t));
  await choose(ctx, { ids, correct: t, hero, keys: ['pf.' + t], text: `Find the ${word}!`, wordKey: 'en.' });
  hero.textContent = '🔊 ' + word;
  await say('en.' + t);
};

export const enyesno: Game = async (ctx) => {
  ctx.guide('polly');
  const [t] = fresh(EN_YESNO, 1), yes = chance(0.5);
  const shown = yes ? t : pick(EN_YESNO.filter((x) => x !== t));
  const word = ITEMS[t].en!;
  await choose(ctx, { ids: ['yes', 'no'], correct: yes ? 'yes' : 'no', hero: h('div.big-item.xl', art(shown)), keys: ['pq.' + t], text: `Is this ${a_an(word)}?`, sayWrong: false, render: (x) => h(`div.yn.${x}`, h('span', x === 'yes' ? '✔' : '✖'), h('b', x === 'yes' ? 'Yes' : 'No')) });
  await say([yes ? 'pl.yes' : 'pl.no', 'pt.' + shown]);
};

const HEX: Record<string, string> = Object.fromEntries(Object.keys(EN_COLORS).map((c) => [c, ITEMS[c].hex!]));
const PATHS: Record<string, string> = { circulo: 'M50 10 A40 40 0 1 1 49.9 10 Z', quadrado: 'M16 16 H84 V84 H16 Z', triangulo: 'M50 10 L90 84 H10 Z', coracao: 'M50 86 C20 64 6 48 6 32 C6 18 18 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C82 8 94 18 94 32 C94 48 80 64 50 86 Z', 'estrela-forma': 'M50 6 L62 37 L95 38 L69 58 L78 91 L50 72 L22 91 L31 58 L5 38 L38 37 Z' };
export const tinted = (shape: string, color: string) => { const s = svg('svg', { viewBox: '0 0 100 100', class: 'shape-svg' }); s.append(svg('path', { d: PATHS[shape], fill: '#0002', transform: 'translate(2 5)' }), svg('path', { d: PATHS[shape], fill: HEX[color], stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' })); const d = h('div.art'); d.append(s); return d; };
export const encolor: Game = async (ctx) => {
  ctx.guide('polly');
  const L = ctx.level, colors = Object.keys(EN_COLORS), shapes = Object.keys(EN_SHAPES);
  const c = pick(colors), s = pick(shapes), n = [3, 4, 4, 6, 6, 8][L];
  const opts = new Set([`${s}|${c}`]);
  // From level 2 the distractors share the colour or the shape, so both words matter.
  if (L >= 2) { opts.add(`${s}|${pick(colors.filter((x) => x !== c))}`); opts.add(`${pick(shapes.filter((x) => x !== s))}|${c}`); }
  while (opts.size < n) opts.add(`${L < 2 && opts.size < 3 ? s : pick(shapes)}|${pick(colors)}`);
  await choose(ctx, { ids: shuffle([...opts]), correct: `${s}|${c}`, keys: [`pc.${c}.${s}`], text: `Touch the ${EN_COLORS[c]} ${EN_SHAPES[s]}!`, sayWrong: false, render: (x) => { const [a, b] = x.split('|'); return tinted(a, b); } });
  await say(`pc.${c}.${s}`);
};

export const encount: Game = async (ctx) => {
  ctx.guide('polly');
  const L = ctx.level, [t] = fresh(Object.keys(EN_PLURAL), 1), n = [between(1, 4), between(2, 5), between(4, 8), between(6, 10), between(8, 13), between(11, 20)][L];
  const field = h('div.away-row', { style: { '--n': String(n <= 5 ? n : Math.ceil(n / (n > 12 ? 3 : 2))) } }, ...Array.from({ length: n }, () => h('button.pi', art(t))));
  ctx.stage.append(h('div.sum-wrap', field));
  popIn([...field.children], 0.05);
  let c = 0;
  field.querySelectorAll('button').forEach((b) => onTap(b, () => { if (b.classList.contains('counted')) return; b.classList.add('counted'); c++; pop(b, 1.2); blip(440 * Math.pow(2, c / 12), 0.08, 'triangle'); say('pn.' + c); }));
  const s = new Set([n]); let d = 1; while (s.size < (L >= 3 ? 4 : 3)) { if (n - d >= 1) s.add(n - d); if (s.size < 4) s.add(n + d); d++; }
  await choose(ctx, { ids: shuffle([...s].slice(0, L >= 3 ? 4 : 3).map((x) => 'e' + x)), correct: 'e' + n, keys: ['ph.' + t], text: `How many ${EN_PLURAL[t]}?`, sayWrong: false, render: (x) => h('div.en-num', art('n' + x.slice(1)), h('small', EN_NUM[Number(x.slice(1))])) });
  await say('pn.' + n);
};

function scene(pet: string, prep: string) {
  const box = h(`div.where.${prep}`);
  const b = svg('svg', { viewBox: '0 0 100 100', class: 'crate' });
  b.append(svg('rect', { x: 18, y: 44, width: 64, height: 44, rx: 5, fill: prep === 'in' ? '#8a5a30' : '#d79a55', stroke: '#8a5a30', 'stroke-width': 3 }));
  if (prep !== 'in') b.append(svg('path', { d: 'M18 58 H82 M18 73 H82 M50 44 V88', stroke: '#a8713a', 'stroke-width': 3 }));
  const f = svg('svg', { viewBox: '0 0 100 100', class: 'crate front' }); if (prep === 'in') f.append(svg('rect', { x: 18, y: 58, width: 64, height: 30, rx: 4, fill: '#d79a55', stroke: '#8a5a30', 'stroke-width': 3 }), svg('path', { d: 'M18 73 H82', stroke: '#a8713a', 'stroke-width': 3 }));
  if (prep === 'under') { b.innerHTML = ''; b.append(svg('rect', { x: 6, y: 30, width: 88, height: 10, rx: 4, fill: '#d79a55', stroke: '#8a5a30', 'stroke-width': 3 }), svg('rect', { x: 12, y: 40, width: 8, height: 50, fill: '#b97f48' }), svg('rect', { x: 80, y: 40, width: 8, height: 50, fill: '#b97f48' })); }
  box.append(b, h('div.wp', art(pet)), f);
  return box;
}
export const enwhere: Game = async (ctx) => {
  ctx.guide('polly');
  const L = ctx.level, pet = pick(EN_PETS), preps = EN_WHERE.map((x) => x.id), [p] = fresh(L < 3 ? ['in', 'on', 'under'] : [...preps], 1);
  const opts = new Set([`${pet}|${p}`]);
  if (L >= 4) opts.add(`${pick(EN_PETS.filter((x) => x !== pet))}|${p}`);
  for (const q of shuffle(preps.filter((x) => x !== p))) if (opts.size < [2, 3, 3, 4, 5, 6][L]) opts.add(`${pet}|${q}`);
  const text = `The ${ITEMS[pet].en} is ${EN_WHERE.find((x) => x.id === p)!.text} the ${p === 'under' ? 'table' : 'box'}.`;
  await choose(ctx, { ids: shuffle([...opts]), correct: `${pet}|${p}`, keys: [`pw.${p}.${pet}`], text, sayWrong: false, render: (x) => { const [a, b] = x.split('|'); return scene(a, b); } });
  await say(`pw.${p}.${pet}`);
};

export const enbig: Game = async (ctx) => {
  ctx.guide('polly');
  const L = ctx.level, [t] = fresh(EN_BIG, 1), big = chance(0.5), other = pick(EN_BIG.filter((x) => x !== t)), third = pick(EN_BIG.filter((x) => x !== t && x !== other));
  const opts = [`${t}|big`, `${t}|small`]; if (L >= 1) opts.push(`${other}|big`); if (L >= 2) opts.push(`${other}|small`); if (L >= 4) opts.push(`${third}|big`, `${third}|small`);
  const right = `${t}|${big ? 'big' : 'small'}`;
  await choose(ctx, { ids: shuffle(opts), correct: right, keys: [`pb.${big ? 'big' : 'small'}.${t}`], text: `Touch the ${big ? 'big' : 'small'} ${ITEMS[t].en}!`, sayWrong: false, render: (x) => { const [a, s] = x.split('|'); return h(`div.opp.${s}`, art(a)); } });
  await say(`pb.${big ? 'big' : 'small'}.${t}`);
};

export const enfeel: Game = async (ctx) => {
  ctx.guide('polly');
  const [id] = fresh(FEELINGS.map((f) => f.id), 1), f = FEELINGS.find((x) => x.id === id)!;
  const ids = shuffle([f.id, ...sample(FEELINGS.filter((x) => x !== f).map((x) => x.id), [1, 2, 3, 3, 5, 5][ctx.level])]);
  await choose(ctx, { ids, correct: f.id, keys: ['pe.' + f.id], text: `Who is ${f.en}?`, sayWrong: false, render: (x) => face(x as Feeling) });
  await say('pe.' + f.id);
};

export const enspell: Game = async (ctx) => {
  ctx.guide('polly');
  const L = ctx.level, [w] = fresh(EN_SPELL[L <= 3 ? 0 : L - 3].map((x) => x.join('|')), 1), [word, id] = w.split('|'), W = word.toUpperCase();
  const extra = sample([...'AEIOULMPSTBCRND'].filter((c) => !W.includes(c)), L >= 4 ? 2 : 0);
  await buildWord(ctx, { pic: id, word: W, letters: shuffle([...W, ...extra]), ghost: L <= 3, keys: ['ps.' + word], text: `Let's spell: ${L <= 3 ? word : '?'}`, done: ['en.' + id], onPic: 'en.' + id, letterKey: (c) => 'pa.' + c });
};
void testHook; void sfx; void wait;
