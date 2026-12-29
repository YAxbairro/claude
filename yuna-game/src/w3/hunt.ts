// Treasure hunts: exercises played by running around the island in 3D.
//  words    Polly says "Find the cat!" and Yuna runs to the right picture
//  numbers  catch the numbers in order (backwards on the last islands)
//  letters  catch the letters that write a word
import * as THREE from 'three';
import gsap from 'gsap';
import { h, onTap } from '../core/dom.ts';
import { itemSrc } from '../core/art.ts';
import { sfx, blip, preloadVoice } from '../core/audio.ts';
import { progress, learn } from '../core/store.ts';
import { ITEMS } from '../data/items.ts';
import { SPELL } from '../data/language.ts';
import { POLLY_HUNT } from '../data/lines.ts';
import { sample, shuffle, pick, between } from '../core/rng.ts';
import { levelFor } from '../games/session.ts';
import { numKey } from '../games/types.ts';
import { pictureBubble, type Sparks } from './fx3d.ts';
import type { Isle } from './isle.ts';
import type { Yuna } from './actors.ts';

type B = { s: THREE.Sprite; id: string; x: number; z: number; y: number; t: number; dead: boolean; cool: number };
type Opts = { root: HTMLElement; scene: THREE.Scene; isle: Isle; id: number; kind: 'words' | 'numbers' | 'letters'; yuna: Yuna; sparks: Sparks; say: (k: string | string[]) => Promise<void>; onEnd: (mistakes: number) => void };
const COL = ['#ef3b4b', '#2f8ff0', '#3dbb5b', '#ff8a1f', '#8d4fe0', '#ff5d8f', '#00a7b5'];

export class Hunt {
  list: B[] = []; bar: HTMLElement; mistakes = 0; want: string[] = []; k = 0; level: number; over = false; private quiet = 0;
  constructor(private o: Opts) {
    const kind = o.kind, skill = progress.skill[kind === 'words' ? 'english' : kind === 'numbers' ? 'numline' : 'spell'] ?? 0;
    this.level = levelFor(o.id, 1, skill + progress.boost);
    const stop = h('button.round-btn.close', { 'aria-label': 'Sair', style: { width: '44px', height: '44px' } }, '✕');
    this.bar = h('div.hunt-bar'); o.root.append(this.bar); gsap.from(this.bar, { y: -80, duration: 0.5, ease: 'back.out(1.6)' });
    onTap(stop, () => { this.stop(); o.onEnd(-1); });
    const L = this.level;
    if (kind === 'words') {
      this.want = sample(POLLY_HUNT, [3, 4, 4, 5, 5, 6][L]); preloadVoice(this.want.map((w) => 'pf.' + w));
      this.bar.append(h('span.ask', '🔊'), h('div.hd', ...this.want.map(() => h('i'))), stop); onTap(this.bar.querySelector('.ask')!, () => this.ask());
      this.round();
    } else if (kind === 'numbers') {
      const n = [5, 6, 8, 9, 10, 10][L], from = [1, 1, 1, between(3, 8), between(6, 10), 10][L]; let seq = Array.from({ length: n }, (_, i) => from + i); if (L >= 4 && Math.random() < 0.6) seq = seq.reverse();
      this.want = seq.map(String); this.bar.append(h('b.now', this.want[0]), h('div.hd', ...this.want.map(() => h('i'))), stop);
      this.spread(this.want.map((x) => ({ id: x, text: x }))); o.say(['t.huntNum', numKey(seq[0])]);
    } else {
      const id = pick(SPELL[[0, 0, 1, 1, 2, 3][L]]), word = ITEMS[id].word.toLocaleUpperCase('pt-PT'); this.want = [...word];
      const extra = sample([...'AEIOULMPSTBCRNV'].filter((c) => !word.includes(c)), [1, 2, 3, 4, 5, 5][L]);
      this.bar.append(h('img', { src: itemSrc(id), alt: '' }), h('div.slots', ...this.want.map((c, i) => h(`div.lslot${i ? '' : '.next'}`, L < 3 ? h('i', c) : ''))), stop);
      this.spread([...this.want.map((c) => ({ id: c, text: c })), ...extra.map((c) => ({ id: c, text: c }))]); o.say(['t.huntWord', 't.' + id]);
    }
  }
  /** Reachable places around the middle of the island, well apart. */
  private places(n: number, near = false) {
    const I = this.o.isle, out: { x: number; z: number }[] = [], c = near ? { x: this.o.yuna.root.position.x - I.center.x, z: this.o.yuna.root.position.z - I.center.z } : { x: 0, z: 4 };
    for (let k = 0; k < 900 && out.length < n; k++) {
      const a = Math.random() * 6.28, d = near ? 4.5 + Math.random() * 8 : 3 + Math.sqrt(Math.random()) * 17, x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d, y = I.T.height(x, z);
      if (y < 0.5 || y > 3 || I.T.slope(x, z) > 0.5 || Math.hypot(x, z + 5) < 9.5) continue;
      if (I.collide(x, z, 1)[0] !== x || out.some((p) => Math.hypot(p.x - x, p.z - z) < (k < 500 ? 4 : 2.6)) || I.spots.some((s) => Math.hypot(s.x - x, s.z - z) < 3.2)) continue;
      if (!I.route(c.x, c.z, x, z)) continue;
      out.push({ x, z });
    }
    return out;
  }
  private spread(what: { id: string; text?: string; item?: string }[], near = false) {
    const at = shuffle(this.places(what.length, near)), I = this.o.isle;
    what.forEach((w, i) => { const p = at[i] ?? { x: Math.cos(i) * 6, z: 12 + Math.sin(i) * 3 }, s = pictureBubble(w, COL[i % COL.length]), y = I.T.height(p.x, p.z) + 1.35; s.position.set(p.x, y, p.z); s.scale.setScalar(0.01); I.group.add(s); gsap.to(s.scale, { x: 1.8, y: 1.8, duration: 0.5, delay: 0.08 * i, ease: 'back.out(2)' }); this.list.push({ s, id: w.id, x: p.x, z: p.z, y, t: i, dead: false, cool: 0 }); });
  }
  private round() {
    for (const b of this.list) if (!b.dead) { b.dead = true; gsap.to(b.s.scale, { x: 0.01, y: 0.01, duration: 0.25, onComplete: () => b.s.removeFromParent() }); }
    this.list = [];
    const t = this.want[this.k], n = [2, 3, 3, 4, 5, 6][this.level];
    this.spread(shuffle([t, ...sample(POLLY_HUNT.filter((x) => x !== t), n - 1)]).map((id) => ({ id, item: id })), true); this.ask();
  }
  private ask() { this.quiet = 0; if (this.o.kind === 'words') this.o.say('pf.' + this.want[this.k]); else if (this.o.kind === 'numbers') this.o.say(numKey(Number(this.want[this.k]))); }
  /** Bubble under a tap, to walk there. */
  pick(ray: THREE.Ray) { const c = this.o.isle.center; const b = this.list.filter((q) => !q.dead).find((q) => ray.distanceToPoint(new THREE.Vector3(c.x + q.x, q.y, c.z + q.z)) < 1); return b ? { x: b.x, z: b.z } : null; }
  update(dt: number, t: number, px: number, pz: number, cam: THREE.Camera) {
    if (this.over) return; void cam;
    this.quiet += dt; if (this.quiet > 11) this.ask();
    for (const b of this.list) {
      if (b.dead) continue;
      b.cool = Math.max(0, b.cool - dt); b.s.position.y = b.y + Math.sin(t * 2 + b.t) * 0.12;
      if (b.cool > 0 || Math.hypot(b.x - px, b.z - pz) > 1.15) continue;
      if (b.id === this.want[this.k]) this.hit(b); else { b.cool = 2.2; this.mistakes++; sfx('wrong', { vol: 0.5 }); gsap.fromTo(b.s.material, { rotation: -0.35 }, { rotation: 0, duration: 0.8, ease: 'elastic.out(1.4, .3)' }); this.o.say(this.o.kind === 'words' ? ['pr.1', 'pf.' + this.want[this.k]] : this.o.kind === 'numbers' ? numKey(Number(this.want[this.k])) : 'e.3'); this.quiet = 0; }
      if (this.over) return;
    }
  }
  private hit(b: B) {
    b.dead = true; const c = this.o.isle.center; this.o.sparks.burst(new THREE.Vector3(c.x + b.x, b.y, c.z + b.z), 14); sfx('correct'); blip(500 + this.k * 60, 0.1, 'triangle');
    gsap.to(b.s.scale, { x: 2.7, y: 2.7, duration: 0.25 }); gsap.to(b.s.material, { opacity: 0, duration: 0.28, onComplete: () => b.s.removeFromParent() });
    if (this.o.kind === 'letters') { const s = this.bar.querySelectorAll('.lslot'); s[this.k].textContent = b.id; s[this.k].className = 'lslot ok'; s[this.k + 1]?.classList.add('next'); } else this.bar.querySelectorAll('.hd i')[this.k]?.classList.add('on');
    this.k++; this.quiet = 0;
    if (this.k >= this.want.length) { this.over = true; learn(this.o.kind === 'words' ? 'english' : this.o.kind === 'numbers' ? 'numline' : 'spell', this.mistakes); setTimeout(() => { this.stop(); this.o.onEnd(this.mistakes); }, 500); return; }
    if (this.o.kind === 'words') { this.o.yuna.emote('happy'); setTimeout(() => { if (!this.over) this.round(); }, 500); }
    else if (this.o.kind === 'numbers') { this.o.say(numKey(Number(b.id))); this.bar.querySelector('.now')!.textContent = this.want[this.k]; }
  }
  stop() { this.over = true; for (const b of this.list) b.s.removeFromParent(); this.list = []; this.bar.remove(); }
}
