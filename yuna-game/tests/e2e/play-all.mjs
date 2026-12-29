// Plays every mini-game like a child would (taps, drags, drawing) and checks
// that whatever has to be touched is on screen and not covered.
// usage: node tests/e2e/play-all.mjs <WxH> <level> [part/parts] [mech,mech]   (vite dev server on 5173)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const { ISLANDS } = await import('../../src/data/islands.ts');
const { eligible } = await import('../../src/games/session.ts');
const [size = '1280x800', lvl = '0', part = '1/1', only] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number), [pi, pn] = part.split('/').map(Number);
const { MECH_TITLE } = await import('../../src/data/mechanics.ts');
let mechs = Object.keys(MECH_TITLE); if (only) mechs = only.split(','); mechs = mechs.filter((_, i) => i % pn === pi - 1);
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
async function play(p, mech, over) {
  const w = (f, a) => p.evaluate(f, a), done = over ?? (() => w(() => window.__done === true)), seen = new Set(), bad = new Set();
  // A finger: only counts if the element is visible at its centre.
  const at = async (sel) => w((sel) => { const e = [...document.querySelectorAll(sel)].at(-1); if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return { x, y, ok: !!t && (e.contains(t) || t.contains(e)), who: t?.className?.toString() }; }, sel);
  const tap = async (sel) => { const q = await at(sel); if (!q) return false; if (!q.ok) { bad.add(`${sel} hidden by ${q.who}`); return false; } await p.mouse.click(q.x, q.y); return true; };
  const drag = async (a, z) => { const s = await at(a), e = await at(z); if (!s || !e) return false; if (!s.ok) { bad.add(`${a} hidden by ${s.who}`); return false; } await p.mouse.move(s.x, s.y); await p.mouse.down(); await p.mouse.move((s.x + e.x) / 2, (s.y + e.y) / 2, { steps: 3 }); await p.mouse.move(e.x, e.y, { steps: 3 }); await p.mouse.up(); return true; };
  const t0 = Date.now(); let shot = false, last = '';
  while (!(await done()) && Date.now() - t0 < 60000) {
    if (over) mech = (await w(() => document.querySelector('.stage')?.className.match(/m-(\w+)/)?.[1])) ?? mech;
    if (over) { const k = await w(() => document.querySelectorAll('.track .done').length + (document.querySelector('.stage')?.className ?? '')); if (k !== last) { last = k; seen.clear(); if (mech === 'puzzle' || mech === 'basket' || mech === 'sort' || mech === 'memory') await w(() => { window.__answer = null; }); } }
    const out = await w(() => { const o = document.querySelector('.stage'), v = []; if (o) for (const e of o.querySelectorAll('button, .piece, .pz-piece, canvas')) { const r = e.getBoundingClientRect(); if (r.width && !e.closest('.arena') && getComputedStyle(e).opacity > 0.5 && (r.left < -4 || r.top < -4 || r.right > innerWidth + 4 || r.bottom > innerHeight + 4)) v.push(e.className); } return v; });
    if (Date.now() - t0 > 1800 && out.length) bad.add('off screen: ' + [...new Set(out)].slice(0, 2).join('; '));
    if (!shot && Date.now() - t0 > 1500 && process.env.SHOTS) { shot = true; await p.screenshot({ path: `${process.env.SHOTS}/${mech}-${size}-${lvl}.jpg`, type: 'jpeg', quality: 70 }); }
    const A = await w(() => window.__answer ?? null), has = (s) => w((s) => !!document.querySelector(s), s);
    if (await has('.result-layer')) await tap('.result-layer .big-go');
    else if (await has('.count-wrap .obj:not(.done):not(.counted), .scatter .obj:not(.counted):not(.done)') && mech === 'count' && !(await has('.card'))) { const n = await w(() => document.querySelectorAll('.stage .obj').length); for (let i = 0; i < n; i++) { const q = await w((i) => { const r = document.querySelectorAll('.stage .obj')[i]?.getBoundingClientRect(); return r && [r.left + r.width / 2, r.top + r.height / 2]; }, i); if (q) await p.mouse.click(...q); } }
    else if (await has('.card[data-id]:not(.st)') && typeof A === 'string') await tap(`.card[data-id="${A}"]`);
    else if (await has('.tray') && A?.tray !== undefined) await tap(`.tray[data-i="${A.tray}"]`);
    else if (await has('.dot.next')) await tap('.dot.next');
    else if (mech === 'basket') { const id = await w(() => { const c = {}; document.querySelectorAll('.piece').forEach((x) => (c[x.dataset.id] = (c[x.dataset.id] || 0) + 1)); const need = +document.querySelector('.need')?.textContent.split('/')[1]; const src = document.querySelector('.basket-sign img')?.src; return [...document.querySelectorAll('.piece:not(.locked)')].find((x) => (src ? x.querySelector('img')?.src === src : c[x.dataset.id] === need))?.dataset.id; }); if (id) await drag(`.piece[data-id="${id}"]:not(.locked)`, '.basket'); }
    else if (mech === 'sort') { const g = await w(() => [...document.querySelectorAll('.piece:not(.locked)')].at(-1)?.dataset.g); if (g) await drag(`.piece[data-g="${g}"]:not(.locked)`, `.bin[data-g="${g}"]`); }
    else if (A?.feed) await drag(`.piece[data-id="${A.feed}"]:not(.locked)`, '.cat-mouth');
    else if (mech === 'memory') { const id = await w(() => document.querySelector('.mcard:not(.open):not(.matched)')?.dataset.id); if (id) { for (const k of [0, 1]) { const q = await w(([id, k]) => { const e = document.querySelectorAll(`.mcard[data-id="${id}"]`)[k]; if (!e || e.classList.contains('open')) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [id, k]); if (q) await p.mouse.click(...q); } } }
    else if (A?.seq && !(await has('.simon.watching'))) { if (!seen.has('seq')) { seen.add('seq'); for (const id of A.seq) { await tap(`.stile[data-id="${id}"]`); await p.waitForTimeout(60); } } }
    else if (A?.order) { for (const i of A.order) { if (await tap(`.sitem[data-i="${i}"]:not(.placed)`)) await p.waitForTimeout(480); } }
    else if (A?.pop) { const q = await w((t) => { for (const e of document.querySelectorAll('.bubble')) if (e.innerHTML.includes(t) || e.querySelector('[data-id]')?.dataset.id === t) { const r = e.getBoundingClientRect(); if (r.top < innerHeight - 40 && r.top > 0) return [r.left + r.width / 2, r.top + r.height / 2]; } return null; }, A.pop); if (q) await p.mouse.click(...q); else { const any = await w(() => [...document.querySelectorAll('.bubble')].map((e) => e.getBoundingClientRect()).filter((r) => r.top < innerHeight - 40).map((r) => [r.left + r.width / 2, r.top + r.height / 2])); for (const a of any) await p.mouse.click(...a); } }
    else if (A?.catch) { const x = await w((t) => { const l = [...document.querySelectorAll('.faller')].filter((e) => e.innerHTML.includes(t) && !e.dataset.dead).map((e) => e.getBoundingClientRect()).sort((a, b) => b.top - a.top); const a = document.querySelector('.arena').getBoundingClientRect(); return l.length ? [l[0].left + l[0].width / 2, a.top + a.height * 0.6] : null; }, A.catch); if (x) { await p.mouse.move(...x); if (!seen.has('dn')) { seen.add('dn'); await p.mouse.click(...x); } } else if (!seen.has('id')) { seen.add('id'); } }
    else if (A?.peek) await tap(`.peek-spot[data-id="${A.peek}"]:not(.open)`);
    else if (A?.trace) { const r = await w(() => { const q = document.querySelector('.trace-cv').getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; }); const strokes = Array.isArray(A.trace[0]?.[0]) ? A.trace : [A.trace]; for (const st of strokes) { const P = st.map((q) => [r[0] + ((q[0] ?? q.x) / 100) * r[2], r[1] + ((q[1] ?? q.y) / 100) * r[3]]); await p.mouse.move(...P[0]); await p.mouse.down(); for (const q of P) await p.mouse.move(...q); await p.mouse.up(); } }
    else if (A?.paint) { for (const [i, c] of A.paint) { if (!(await has(`.paintable[data-i="${i}"]`))) continue; await tap(`.pot[data-c="${c}"]`); const q = await w((i) => { const els = [...document.querySelectorAll('.board-card svg [data-i]')]; const e = els.find((x) => x.dataset.i === String(i)) ?? document.querySelectorAll('.board-card svg > *')[i]; if (!e) return null; const r = e.getBoundingClientRect(); for (let k = 0; k < 220; k++) { const x = r.left + Math.random() * r.width, y = r.top + Math.random() * r.height; if (document.elementFromPoint(x, y) === e) return [x, y]; } return null; }, i); if (q) await p.mouse.click(...q); else bad.add('paint region unreachable ' + i); } }
    else if (A?.mix) { for (const c of A.mix) { await tap(`.pot[data-c="${c}"]`); await p.waitForTimeout(500); } }
    else if (mech === 'puzzle') { const k = await w(() => document.querySelector('.pz-piece:not(.locked):not(.done):not(.ok)')?.dataset.k); if (k) await drag(`.pz-piece[data-k="${k}"]`, `.pz-slot[data-k="${k}"]`); }
    else if (A?.maze) { const q = await w(([path]) => path.map(([r, c]) => document.querySelector(`.mcell[data-r="${r}"][data-c="${c}"]`)?.getBoundingClientRect()).filter(Boolean).map((b) => [b.left + b.width / 2, b.top + b.height / 2]), [A.maze.map((x) => (Array.isArray(x) ? x : [x.r, x.c]))]); if (q.length) await p.mouse.move(...q[0]); await p.mouse.down(); for (const x of q) await p.mouse.move(...x, { steps: 4 }); await p.mouse.up(); }
    else if (A?.pay) { let left = A.pay - (await w(() => +document.querySelector('.pay-total').textContent)); for (const v of [5, 2, 1]) while (left >= v && (await has(`.purse .c${v}`))) { await tap(`.purse .c${v}`); left -= v; } await p.waitForTimeout(150); await tap('.pay-ok'); }
    else if (A?.drum) { if (!seen.has('drum')) { seen.add('drum'); for (let i = 0; i < A.drum; i++) { await tap('.big-drum'); await p.waitForTimeout(60); } await tap('.syl-ctl .primary'); } }
    else if (A?.word) { for (const c of A.word) { await tap(`.ltile[data-c="${c}"]:not(.used)`); await p.waitForTimeout(40); } }
    else if (A?.story) { for (const id of A.story) { await tap(`.story-row .card[data-id="${id}"]`); await p.waitForTimeout(80); } }
    else if (A?.code && !seen.has('code')) { seen.add('code'); for (const d of A.code) await tap(`.arrow[data-d="${d}"]`); await tap('.run'); }
    else if (A && typeof A === 'string') await tap(`[data-id="${A}"]`);
    await p.waitForTimeout(260);
  }
  return { ok: await done(), s: ((Date.now() - t0) / 1000).toFixed(1), bad: [...bad] };
}
// `island:<n>` as the mechs argument: play the whole island like a new player,
// stage 1 to 4, rescue the friend and sail on.
if (only?.startsWith('island:')) {
  const i = Number(only.slice(7)), p = await b.newPage({ viewport: { width: W, height: H } }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((i) => { if (!localStorage.getItem('yuna-ilhas-v2')) localStorage.setItem('yuna-ilhas-v2', JSON.stringify({ v3: true, stars: {}, stickers: [], missions: Object.fromEntries([...Array(i).keys()].flatMap((k) => [0, 2, 3, 4].map((m) => [`${k}-${m}`, 3]))), friends: [...Array(i).keys()], coins: 0, tips: [], current: 0 })); }, i);
  await p.goto('http://127.0.0.1:5173/?fast=1'); await p.waitForSelector('.big-play'); await p.waitForTimeout(600); await p.click('.big-play', { force: true });
  // software rendering is slow, so give the 3D world generous time
  const label = (t, ms = 60000) => p.waitForFunction((t) => document.querySelector('.tr-play:not(.off)')?.textContent.includes(t) && !document.querySelector('.w3-load'), t, { timeout: ms });
  const shot = (n) => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/isl-${i}-${size}-${n}.jpg`, type: 'jpeg' });
  let ok = true;
  for (let k = 0; k < 4 && ok; k++) {
    await label('Fase ' + (k + 1)); await p.waitForTimeout(1200); await shot(k + 1);
    await p.click('.tr-play'); await p.waitForSelector('.play-screen', { timeout: 40000 });
    const r = await play(p, '', () => p.evaluate(() => !document.querySelector('.play-screen'))); ok = r.ok; console.log(`island ${i + 1} stage ${k + 1}: ${r.ok ? 'finished' : 'STUCK'} ${r.s}s`, r.bad.join(' | '));
  }
  if (ok) {
    await p.waitForTimeout(900); await shot('5a'); await label(i < 34 ? 'Ilha ' + (i + 2) : 'Mapa'); await p.waitForTimeout(600); await shot('5b'); await p.click('.tr-play');
    if (i < 34) { await p.waitForTimeout(3500); await shot('6'); await p.waitForFunction((n) => document.querySelector('.tr-num')?.textContent === String(n + 2) && !document.querySelector('.w3-load'), i, { timeout: 90000 }); await p.waitForTimeout(1500); await shot('7'); await p.waitForFunction(() => window.__w?.walking === false, null, { timeout: 60000 }); await p.waitForTimeout(800); await shot('8'); console.log(`island ${i + 1}: friend saved, sailed on`); }
    else { await p.waitForSelector('.tr-cont', { timeout: 20000 }); console.log('last island: back on the map'); }
  }
  else if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/isl-${i}-stuck.jpg`, type: 'jpeg' });
  console.log('errors', JSON.stringify(errs)); await b.close(); process.exit(ok && !errs.length ? 0 : 1);
}
const LANES = 3, queue = [...mechs]; let fails = 0;
await Promise.all(Array.from({ length: LANES }, async () => {
  for (let m; (m = queue.shift()); ) {
    const p = await b.newPage({ viewport: { width: W, height: H } }), errs = [];
    p.on('pageerror', (e) => errs.push(e.message)); p.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
    const isl = ISLANDS.filter((i) => i.mechs.includes(m) && eligible(m, i)); const i = (isl[Math.floor(Math.random() * isl.length)] ?? ISLANDS[0]).id;
    await p.goto(`http://127.0.0.1:5173/?fast=1&test=${m}:${i}:${lvl}`);
    let r; try { r = await play(p, m); } catch (e) { r = { ok: false, s: 0, bad: [e.message.split('\n')[0]] }; }
    if (!r.ok || r.bad.length || errs.length) { fails++; console.log(`✗ ${m} isle ${i} level ${lvl} ${size} finished=${r.ok} ${r.s}s`, r.bad.join(' | '), errs.slice(0, 2).join(' | ')); if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/fail-${m}-${size}-${lvl}.jpg`, type: 'jpeg' }).catch(() => {}); }
    await p.close();
  }
}));
console.log(`${size} level ${lvl} part ${part}: ${mechs.length - fails}/${mechs.length} fine`); await b.close(); process.exit(fails ? 1 : 0);
