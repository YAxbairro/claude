import { MIN_LEVEL, TITO, POLLY, type Mech } from '../data/mechanics.ts';
import type { Island } from '../data/islands.ts';
import { ITEMS } from '../data/items.ts';
import { shuffle } from '../core/rng.ts';

// Decides which exercises a mission has and how hard each one is.
// Kept free of DOM imports so it can be unit-tested.
export function eligible(m: Mech, isl: Island) {
  const imgs = isl.items.filter((id) => ITEMS[id].art === 'img' || ITEMS[id].art === 'shape').length;
  switch (m) {
    case 'shadow': return imgs >= 6;
    case 'sort': return isl.groups.filter((g) => g.items.length >= 2).length >= 2;
    case 'sound': return isl.items.filter((id) => ['piano', 'guitarra', 'violino', 'tambor', 'sino', 'trompete', 'cavaquinho', 'maracas', 'flauta', 'xilofone'].includes(id)).length >= 3;
    default: return isl.items.length >= 4;
  }
}

/** Difficulty of the islands rises steadily from 0 (first) to 4.4 (last). */
export const baseLevel = (island: number) => (island / 34) * 4.4;
const MISSION_BONUS = [0.4, 0.2, 0.2, 0, 0.9]; // played in the order 3, 2, 0, 4

/**
 * Final level of one exercise: island + mission + how well the child does in
 * THIS kind of exercise (skill, -1 … +2), so it is never boring nor too hard.
 */
export function levelFor(island: number, mission: number, skill = 0) {
  return Math.max(0, Math.min(5, Math.floor(baseLevel(island) + MISSION_BONUS[mission] + skill + 0.3)));
}

const FINALES: Mech[] = ['puzzle', 'memory', 'maze', 'coding', 'spell', 'connect', 'simon'];
export const MISSION_LEN = [3, 0, 3, 4, 4];

export type Step = { mech: Mech; level: number };
/**
 * Exercises for one mission. `recent` lists the last exercises played anywhere
 * (oldest first): the most recent ones are avoided, so two missions in a row
 * never feel the same.
 */
export function makeMission(isl: Island, mission: number, skill: Partial<Record<Mech, number>> = {}, recent: Mech[] = [], boost = 0): Step[] {
  const lv = (m: Mech) => levelFor(isl.id, mission, (skill[m] ?? 0) + boost);
  const can = (m: Mech) => eligible(m, isl) && lv(m) >= (MIN_LEVEL[m] ?? 0);
  const own = [...new Set(isl.mechs)];
  const classic = own.filter((m) => !TITO.includes(m) && !POLLY.includes(m));
  let pool: Mech[];
  if (mission === 0) pool = [...own.filter((m) => TITO.includes(m)), ...own.filter((m) => TITO.includes(m)), ...TITO];
  else if (mission === 2) pool = [...own.filter((m) => POLLY.includes(m)), ...own.filter((m) => POLLY.includes(m)), ...POLLY];
  else if (mission === 3) pool = classic;
  else pool = [...own, ...TITO];
  pool = pool.filter(can);
  const n = MISSION_LEN[mission] || 3, out: Mech[] = [];
  const finale = mission === 4 ? shuffle(FINALES.filter((m) => can(m))).sort((a, b) => recent.lastIndexOf(a) - recent.lastIndexOf(b))[0] : null;
  const age = (m: Mech) => { const i = recent.lastIndexOf(m); return i < 0 ? 0 : (i + 1) / recent.length; };
  // Weighted by: island favourites (listed twice) and time since last played.
  while (out.length < n - (finale ? 1 : 0)) {
    const cands = pool.filter((m) => !out.includes(m) && m !== finale);
    const list = cands.length ? cands : pool.filter((m) => m !== out[out.length - 1]);
    const w = list.map((m) => Math.max(0.03, 1 - age(m)) ** 2);
    let r = Math.random() * w.reduce((a, b) => a + b, 0), k = 0;
    while (k < list.length - 1 && (r -= w[k]) > 0) k++;
    out.push(list[k] ?? 'find');
  }
  if (finale) out.push(finale);
  return out.map((mech) => ({ mech, level: lv(mech) }));
}
