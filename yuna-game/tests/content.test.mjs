import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { ITEMS } = await import('../src/data/items.ts');
const { ISLANDS, REGIONS } = await import('../src/data/islands.ts');
const { PLACES, SHOP } = await import('../src/data/world.ts');
const { SYLLABLES, SPELL, RHYMES, STORIES } = await import('../src/data/language.ts');
const { allLines } = await import('../src/data/lines.ts');
const A = new URL('../public/assets/', import.meta.url);
const has = (f) => fs.existsSync(new URL(f, A));

test('35 islands, each with known items, its own friend and varied exercises', () => {
  assert.equal(ISLANDS.length, 35);
  assert.equal(PLACES.length, 35);
  assert.equal(new Set(PLACES.map((p) => p.land)).size, 35, 'two islands share a landmark');
  assert.equal(new Set(PLACES.map((p) => p.friend.kind)).size, 35, 'two islands share a friend');
  assert.deepEqual(REGIONS.flatMap((r) => r.islands).sort((a, b) => a - b), ISLANDS.map((i) => i.id));
  for (const isl of ISLANDS) {
    assert.ok(isl.items.length >= 8, `${isl.name} has too few items`);
    for (const id of [...isl.items, isl.rewardItem, ...isl.groups.flatMap((g) => g.items)]) assert.ok(ITEMS[id], `${isl.name}: unknown item ${id}`);
    assert.ok(new Set(isl.mechs).size >= 9, `${isl.name} needs more variety`);
  }
});

test('every picture the game shows exists', () => {
  for (const it of Object.values(ITEMS)) if (it.art === 'img') assert.ok(has(`items/${it.id}.webp`), `missing art for ${it.id}`);
  for (const isl of ISLANDS) { const n = String(isl.id).padStart(2, '0'); assert.ok(has(`islands/${n}-${isl.slug}.webp`), isl.slug); assert.ok(has(`map/${n}.webp`), `map ${n}`); }
  for (const p of PLACES) assert.ok(has(`friends/${p.friend.kind}.webp`), p.friend.kind);
  for (const f of ['yuna-wave', 'yuna-cheer', 'yuna-think', 'yuna-point', 'yuna-clap', 'tanha-sit', 'tanha-happy', 'tanha-sleep', 'boat', 'tito', 'polly']) assert.ok(has(`chars/${f}.webp`), f);
  for (const f of ['map/home.webp', '3d/yuna.glb', '3d/tanha.glb']) assert.ok(has(f), f);
});

test('language material is correct', () => {
  const up = (s) => s.toLocaleUpperCase('pt-PT').replace(/[^\p{L}]/gu, '');
  for (const [id, s] of Object.entries(SYLLABLES)) assert.equal(up(s), up(ITEMS[id].word), `syllables of ${id}`);
  for (const id of SPELL.flat()) assert.ok(ITEMS[id] && !/[\s-]/.test(ITEMS[id].word), `cannot spell ${id}`);
  for (const id of [...RHYMES.flat(), ...STORIES.flat()]) assert.ok(ITEMS[id], `unknown ${id}`);
  assert.equal(new Set(SHOP.map((w) => w.id)).size, SHOP.length);
});

test('every narrated line is packed in an existing voice sprite', () => {
  const idx = JSON.parse(fs.readFileSync(new URL('../src/data/voice-index.json', import.meta.url)));
  assert.deepEqual(Object.keys(allLines()).filter((k) => !idx.clips[k]?.length), []);
  for (const name of idx.sprites) assert.ok(has(`voice/${name}.mp3`), `missing sprite ${name}`);
  for (const [k, list] of Object.entries(idx.clips)) for (const [s, start, dur] of list) assert.ok(idx.sprites[s] && start >= 0 && dur > 0.15, `bad clip ${k}`);
});
