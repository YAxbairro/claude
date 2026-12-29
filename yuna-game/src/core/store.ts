// Progress lives in localStorage on this device. Every access is guarded so a
// private window or blocked storage just means "no saved progress".
import type { Mech } from '../data/mechanics.ts';

export type Outfit = { hat: string; back: string; dress: string; sail: string };
export type Progress = {
  v3?: boolean;                  // save already moved to the 3D adventure (v2.0)
  stars: Record<string, number>; // old "island-phase" stars (v1), kept for the record
  stickers: number[];            // v1 rewards; they became rescued friends
  missions: Record<string, number>; // "island-mission" -> best stars (1..3)
  friends: number[];             // islands whose friend was rescued
  coins: number;
  owned: string[];
  outfit: Outfit;
  skill: Partial<Record<Mech, number>>; // how well each kind of exercise goes, -1..2
  boost: number;                 // starting difficulty: 0 easy, 0.7 normal, 1.6 for a child who already plays well
  recent: Mech[];                // last exercises played, oldest first
  played: number;                // exercises completed in total
  current: number;               // island where the boat is anchored
  pos: { x: number; z: number } | null; // where Yuna was, on her island
  gift: string;                  // day of the last present ("2026-12-29")
  today: { day: string; min: number };
  pauseMin: number;              // suggest a break after these minutes (0 = never)
  simple: boolean;               // play without the 3D world
  low: boolean;                  // lighter 3D graphics
  unlockAll: boolean;
  music: number;                 // 0..1
  voice: number;                 // 0..1
  sfx: number;                   // 0..1
  seenIntro: boolean;
  tips: string[];
};

const KEY = 'yuna-ilhas-v2';
const fresh = (): Progress => ({
  v3: true, stars: {}, stickers: [], missions: {}, friends: [], coins: 0, owned: [], outfit: { hat: '', back: '', dress: '', sail: '' }, skill: {}, boost: 0.7, recent: [],
  played: 0, current: -1, pos: null, gift: '', today: { day: '', min: 0 }, pauseMin: 40, simple: false, low: false, unlockAll: true, music: 0.45, voice: 1, sfx: 0.8, seenIntro: false, tips: [],
});

/** Moves a v1 save to the new adventure without losing what she earned. */
export function migrate(saved: Partial<Progress>): Progress {
  const p: Progress = { ...fresh(), ...saved };
  if (!saved.v3) {
    const stars = Object.values(p.stars).reduce((a, b) => a + b, 0);
    p.v3 = true; p.friends = [...(saved.stickers ?? [])]; p.coins = stars * 3; if (stars >= 40) p.boost = 1.6; p.current = -1; p.pos = null; p.unlockAll = true; p.tips = []; p.seenIntro = false;
  }
  return p;
}
function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return migrate(JSON.parse(raw));
  } catch { /* storage unavailable or damaged */ }
  return fresh();
}
export const progress: Progress = load();
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* ignore */ }
}

export const missionStars = (island: number, m: number) => progress.missions[`${island}-${m}`] || 0;
export const missionsDone = (island: number) => [0, 1, 2, 3, 4].filter((m) => missionStars(island, m) > 0).length;
export const islandStars = (island: number) => [0, 1, 2, 3, 4].reduce((s, m) => s + missionStars(island, m), 0);
export const totalStars = () => Object.values(progress.missions).reduce((a, b) => a + b, 0);
/** The friend can be rescued after three of the other four missions. */
export const friendReady = (island: number) => [0, 1, 2, 3].filter((m) => missionStars(island, m) > 0).length >= 3;

export function isUnlocked(island: number) {
  return progress.unlockAll || island <= 0 || missionsDone(island - 1) >= 3;
}
/** Island the adventure suggests next: the first one whose friend still waits. */
export function nextIsland(count: number) {
  for (let i = 0; i < count; i++) if (!progress.friends.includes(i)) return i;
  return count - 1;
}

export function recordMission(island: number, m: number, stars: number) {
  const key = `${island}-${m}`, before = progress.missions[key] || 0;
  progress.missions[key] = Math.max(before, stars);
  // Playing again still pays, a bit less: practice is welcome, not a grind.
  const coins = before ? stars * 2 : stars * 4 + (m === 4 ? 8 : 0);
  progress.coins += coins;
  const friend = m === 4 && !progress.friends.includes(island);
  if (friend) progress.friends.push(island);
  save();
  return { first: !before, coins, friend };
}

/** Learn from one exercise: perfect ones raise that skill, hard ones lower it. */
export function learn(m: Mech, mistakes: number) {
  const s = progress.skill[m] ?? 0;
  progress.skill[m] = Math.max(-1, Math.min(2, s + (mistakes < 0.5 ? 0.4 : mistakes < 1.5 ? 0.15 : mistakes < 3 ? -0.1 : -0.45)));
  progress.recent.push(m);
  if (progress.recent.length > 16) progress.recent.shift();
  progress.played++;
  save();
}

export function resetProgress() {
  Object.assign(progress, { ...fresh(), music: progress.music, voice: progress.voice, sfx: progress.sfx, pauseMin: progress.pauseMin, simple: progress.simple, low: progress.low });
  save();
}
