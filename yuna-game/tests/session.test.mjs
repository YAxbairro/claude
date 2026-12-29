import { test } from 'node:test';
import assert from 'node:assert/strict';

const { ISLANDS } = await import('../src/data/islands.ts');
const { MECH_TITLE, POLLY, TITO, MIN_LEVEL } = await import('../src/data/mechanics.ts');
const { makeMission, eligible, levelFor, MISSION_LEN } = await import('../src/games/session.ts');
const { migrate } = await import('../src/core/store.ts');

test('missions are varied, allowed and never the same twice in a row', () => {
  for (const isl of ISLANDS) for (const m of [0, 2, 3, 4]) {
    const kinds = new Set(); let recent = [], same = 0, last = '';
    for (let run = 0; run < 60; run++) {
      const s = makeMission(isl, m, {}, recent), names = s.map((x) => x.mech);
      assert.equal(s.length, MISSION_LEN[m]);
      assert.equal(new Set(names).size, s.length, `${isl.name} m${m} repeats inside: ${names}`);
      for (const x of s) { assert.ok(eligible(x.mech, isl), `${isl.name}: ${x.mech}`); assert.ok(x.level >= (MIN_LEVEL[x.mech] ?? 0)); kinds.add(x.mech); }
      if (m === 2) assert.ok(names.every((x) => POLLY.includes(x)), 'Polly only speaks English');
      if (m === 0) assert.ok(names.every((x) => TITO.includes(x)));
      if (names.join() === last) same++; last = names.join(); recent = [...recent, ...names].slice(-14);
    }
    assert.ok(kinds.size >= 5, `${isl.name} m${m}: only ${[...kinds]}`);
    assert.ok(same <= 6, `${isl.name} m${m}: ${same} repeated missions`);
  }
});

test('difficulty always rises along the 35 islands and adapts to the child', () => {
  for (let i = 1; i < 35; i++) assert.ok(levelFor(i, 0) >= levelFor(i - 1, 0));
  assert.ok(levelFor(0, 0) === 0 && levelFor(17, 0) >= 2 && levelFor(34, 4) === 5);
  assert.ok(levelFor(10, 0, 1) > levelFor(10, 0, 0) && levelFor(10, 0, -1) < levelFor(10, 0, 0));
  assert.ok(levelFor(0, 0, 0.7) === 1, 'a normal start is not the baby level');
});

test('all exercises are reachable somewhere', () => {
  const seen = new Set();
  for (const isl of ISLANDS) for (const m of [0, 2, 3, 4]) for (let r = 0; r < 40; r++) for (const s of makeMission(isl, m)) seen.add(s.mech);
  assert.deepEqual(Object.keys(MECH_TITLE).filter((m) => !seen.has(m)), []);
});

test('an old save keeps its rewards', () => {
  const p = migrate({ stars: { '0-0': 3, '0-1': 2 }, stickers: [0, 3], music: 0.2 });
  assert.deepEqual(p.friends, [0, 3]); assert.equal(p.coins, 15); assert.equal(p.music, 0.2); assert.equal(p.v3, true);
  const again = migrate(p); assert.equal(again.coins, 15, 'moved only once');
  assert.equal(migrate({ stars: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`${i}-0`, 3])) }).boost, 1.6);
});
