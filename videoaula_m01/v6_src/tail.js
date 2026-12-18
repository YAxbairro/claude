// ======================================================================
// ENGINE
// ======================================================================
const AN = [...document.querySelectorAll('[data-a]')].map(e => {
  const [ty, t0, d] = e.dataset.a.split(' '); const o = { e, ty, t0: +t0, d: +d, tf: e.dataset.tf || (e.style.transform || '') };
  if (ty === 'type') { const txt = e.innerHTML; e.innerHTML = [...txt].map(c => `<span class="ch">${c}</span>`).join(''); o.ch = [...e.querySelectorAll('.ch')]; }
  if (e.dataset.o) o.out = e.dataset.o.split(',').map(s => s.split(':').map(Number));
  return o;
});
const KB = [...document.querySelectorAll('[data-kb]')].filter(e => e.dataset.kb).map(e => { const [a, b, s0, s1, dx, dy] = e.dataset.kb.split(' ').map(Number); return { e, a, b, s0, s1, dx, dy }; });
function anim(t) {
  for (const a of AN) {
    const u = clamp((t - a.t0) / a.d), e = a.e; let op = 1, tf = '';
    switch (a.ty) {
      case 'fade': op = eo(u); break;
      case 'up': op = eo(clamp(u * 1.5)); tf = `translateY(${(1 - eo5(u)) * 70}px)`; break;
      case 'right': op = eo(clamp(u * 1.6)); tf = `translateX(${(1 - eo5(u)) * 160}px)`; break;
      case 'left': op = eo(clamp(u * 1.6)); tf = `translateX(${(1 - eo5(u)) * -160}px)`; break;
      case 'slam': op = clamp(u * 3); tf = `scale(${1 + (1 - back(u)) * .5})`; break;
      case 'stamp': op = clamp(u * 3); tf = `rotate(-5deg) scale(${1 + (1 - eo(u)) * 1.1})`; break;
      case 'pop': op = clamp(u * 2.2); tf = `scale(${back(u)})`; break;
      case 'drop': op = eo(clamp(u * 1.6)); tf = `translateY(${(1 - eo5(u)) * -120}px) rotate(${(1 - eo(u)) * 4}deg)`; break;
      case 'xf': { const [x0, y0, s0, x1, y1, s1] = e.dataset.xf.split(' ').map(Number), k = eio(u);
        op = (u > 0 || e.dataset.keep) ? 1 : 0; tf = `translate(${x0 + (x1 - x0) * k}px,${y0 + (y1 - y0) * k}px) scale(${s0 + (s1 - s0) * k})`; break; }
      case 'zin': op = eo(clamp(u * 1.4)); tf = `scale(${1.25 - .25 * eo5(u)})`; break;
      case 'grow': op = u > 0 ? 1 : 0; tf = `scaleX(${eio(u)})`; e.style.transformOrigin = '0 50%'; break;
      case 'draw': op = u > 0 ? 1 : 0; e.style.strokeDasharray = '1 1'; e.style.strokeDashoffset = 1 - eio(u); break;
      case 'type': { op = 1; const n = Math.floor(u * a.ch.length + (u > 0 ? 1 : 0)); a.ch.forEach((c, k) => c.style.opacity = k < n ? 1 : 0); break; }
    }
    if (a.out) for (const [ot, ov, od] of a.out) { const w = clamp((t - ot) / od); op *= 1 - (1 - ov) * eio(w); }
    e.style.opacity = op;
    if (a.ty !== 'draw' && a.ty !== 'type') e.style.transform = (a.tf + ' ' + tf).trim();
  }
  for (const k of KB) { const u = clamp((t - k.a) / (k.b - k.a)); const s = k.s0 + (k.s1 - k.s0) * u; k.e.style.transform = `scale(${s}) translate(${k.dx * u}px,${k.dy * u}px)`; }
}
SC.sort((a, b) => a.t - b.t);
// world layout: serpentine rows of panels, slight rotations (v2 board)
const COLS = 6, GX = 2300, GY = 1460;
SC.forEach((p, i) => {
  const r = (i / COLS) | 0, c0 = i % COLS, c = r % 2 ? COLS - 1 - c0 : c0;
  p.x = c * GX + ((i * 37) % 7 - 3) * 18; p.y = r * GY + ((i * 53) % 5 - 2) * 22; p.r = [-1.2, .9, -.6, 1.3, -1, .5][i % 6];
  p.el.style.cssText = `left:${p.x - 960}px;top:${p.y - 540}px;transform:rotate(${p.r}deg)`;
});
// connecting strings between consecutive panels
(() => {
  let o = '';
  for (let i = 0; i < SC.length - 1; i++) { const A1 = SC[i], B1 = SC[i + 1]; const mx = (A1.x + B1.x) / 2, my = (A1.y + B1.y) / 2 + 160;
    o += `<path d="M${A1.x} ${A1.y} Q${mx} ${my} ${B1.x} ${B1.y}" fill="none" stroke="#3f66a8" stroke-opacity=".6" stroke-width="5"/>`; }
  const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'strings');
  sv.setAttribute('style', 'position:absolute;left:0;top:0;width:10px;height:10px;overflow:visible'); sv.innerHTML = o; WL.insertBefore(sv, WL.firstChild);
  // board dots
  const tex = document.createElement('div'); tex.style.cssText = 'position:absolute;left:-3000px;top:-3000px;width:20000px;height:12000px;background-image:radial-gradient(circle at 2px 2px,rgba(90,115,160,.22) 2.2px,transparent 3px);background-size:120px 120px';
  WL.insertBefore(tex, WL.firstChild);
  // decorative polaroids between panels
  (window.DECOR || []).forEach((im, k) => { const a = SC[(k * 2 + 1) % SC.length], b = SC[(k * 2 + 2) % SC.length]; if (!a || !b) return;
    const x = (a.x + b.x) / 2 + ((k * 97) % 300 - 150), y = (a.y + b.y) / 2 + (k % 2 ? 640 : -650) ;
    const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${x - 210}px;top:${y - 150}px;width:420px;padding:16px 16px 54px;background:#fdfcf9;transform:rotate(${((k * 37) % 9) - 4}deg);box-shadow:0 16px 36px rgba(30,40,70,.25)`;
    d.innerHTML = `<div style="height:260px;overflow:hidden"><img src="img/${im}.jpg" style="width:100%;height:100%;object-fit:cover"></div><div style="position:absolute;left:50%;top:-20px;width:120px;height:40px;transform:translateX(-50%);background:${k % 2 ? 'rgba(227,38,54,.92)' : 'rgba(70,120,200,.9)'}"></div>`;
    WL.insertBefore(d, sv.nextSibling); });
})();
// camera keys
const CK = SC.map((p, i) => ({ t: p.t, x: p.x, y: p.y, r: p.r, o: p.o || {} }));
function cam(t) {
  let i = 0; while (i < CK.length - 1 && t >= CK[i + 1].t + (CK[i + 1].o.post || .25)) i++;
  const P0 = CK[i], P1 = CK[i + 1];
  const PRE = P1 ? (P1.o.pre || .5) : .5, POST = P1 ? (P1.o.post || .25) : .25;
  if (!P1) { const u = clamp((t - P0.t) / 5); return [P0.x, P0.y, 1 + .04 * u, P0.r]; }
  const M = PRE + POST, ms = P1.t - PRE;
  if (t < ms) { const u = clamp((t - P0.t) / Math.max(.5, ms - P0.t)); return [P0.x, P0.y, 1 + .035 * u, P0.r]; }
  const u = clamp((t - ms) / M), e = eio(u), d = Math.hypot(P1.x - P0.x, P1.y - P0.y);
  const K = P1.o.k !== undefined ? P1.o.k : .3 * clamp(d / 2300, .5, 1.1);
  const z = (1.035 * (1 - e) + 1 * e) * (1 - K * Math.sin(Math.PI * u));
  return [P0.x + (P1.x - P0.x) * e, P0.y + (P1.y - P0.y) * e, z, P0.r + (P1.r - P0.r) * e];
}
function scenes(t) {
  const [x, y, z, r] = cam(t);
  const hx = Math.sin(t * 1.3) * 2.2 + Math.sin(t * 2.7 + 1) * 1.1, hy = Math.sin(t * 1.1 + 3) * 2 + Math.sin(t * 2.3) * 1;
  WL.style.transform = `translate(960px,540px) rotate(${-r}deg) scale(${z}) translate(${-x - hx}px,${-y - hy}px)`;
}
// grain
const gc = document.createElement('canvas'); gc.width = gc.height = 256; const gx = gc.getContext('2d'), gd = gx.createImageData(256, 256);
for (let i = 0; i < gd.data.length; i += 4) { const v = Math.random() * 255; gd.data[i] = gd.data[i + 1] = gd.data[i + 2] = v; gd.data[i + 3] = 255; }
gx.putImageData(gd, 0, 0); const GR = document.getElementById('grain'); GR.style.backgroundImage = `url(${gc.toDataURL()})`;
window.seek = function (t) {
  anim(t); scenes(t);
  GR.style.backgroundPosition = `${(t * 997) % 256 | 0}px ${(t * 613) % 256 | 0}px`;
};
window.EVENTS = () => SC.map(s => [s.t, "move"]);
const q = new URLSearchParams(location.search); seek(+(q.get('t') || 0));
