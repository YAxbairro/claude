// M01 Democracia v4 — v2 visual language, faster scene-based edit
const ST = document.getElementById('stage');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eo = u => 1 - Math.pow(1 - u, 3);
const eo5 = u => 1 - Math.pow(1 - u, 5);
const eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const back = u => { const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };

// ---------------- scene registry ----------------
// S(t, tr, trDur, cls, html, cam)  t = moment scene is fully in; transition happens [t-trDur, t]
const SC = [];
const WL = document.createElement('div'); WL.id = 'world'; ST.appendChild(WL);
function S(t, tr, d, cls, html, cam) {
  const el = document.createElement('div'); el.className = 'pn ' + cls;
  el.innerHTML = html; WL.appendChild(el);
  SC.push({ t, el });
}
// ---------------- small builders ----------------
const A = (ty, t, d, o) => `data-a="${ty} ${t} ${d}"` + (o ? ` data-o="${o}"` : '');
const P = (img, kb = '', extra = '') => `<div class="ph" ${extra}><img src="img/${img}.jpg" data-kb="${kb}"></div>`;
const T = (txt, css, cls, a) => `<div class="t ${cls}" style="${css}" ${a}>${txt}</div>`;
// stroke icon (viewBox 0 0 200 200); paths list; t = draw start
function ICON(paths, x, y, s, t, cls = '', step = .12, dur = .5, extra = '') {
  return `<svg class="sv" viewBox="0 0 200 200" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px" ${extra}>` +
    paths.map((p, i) => {
      const [d, c = cls, f = ''] = Array.isArray(p) ? p : [p];
      return `<path d="${d}" class="ln ${c}" pathLength="1" ${f} ${A('draw', (t + i * step).toFixed(2), dur)}/>`;
    }).join('') + `</svg>`;
}
const PERSON = (cx, cy, r = 1) => [`M${cx} ${cy - 34 * r} m-${15 * r} 0 a${15 * r} ${15 * r} 0 1 0 ${30 * r} 0 a${15 * r} ${15 * r} 0 1 0 -${30 * r} 0`, `M${cx - 30 * r} ${cy + 46 * r} Q${cx - 30 * r} ${cy - 6 * r} ${cx} ${cy - 6 * r} Q${cx + 30 * r} ${cy - 6 * r} ${cx + 30 * r} ${cy + 46 * r}`];
const IC = {
  people: [...PERSON(70, 100, .9), ...PERSON(130, 100, .9)],
  heart: ['M100 168 C 30 118, 22 70, 52 48 C 74 32, 96 44, 100 62 C 104 44, 126 32, 148 48 C 178 70, 170 118, 100 168 Z', ...PERSON(100, 104, .62)],
  dove: [['M40.0 93 H88.0 A22.0 22.0 0 0 1 88.0 137 H40.0 A22.0 22.0 0 0 1 40.0 93Z', '', 'transform="rotate(-35 64 115)"'], ['M112.0 63 H160.0 A22.0 22.0 0 0 1 160.0 107 H112.0 A22.0 22.0 0 0 1 112.0 63Z', '', 'transform="rotate(-35 136 85)"'], ['M98 66 L92 50 M110 70 L122 56 M88 132 L78 146 M102 134 L106 150', 'r']],
  equal: [...PERSON(42, 96, .72), ...PERSON(158, 96, .72), ['M78 86 H122', 'r', 'style="stroke-width:14"'], ['M78 116 H122', 'r', 'style="stroke-width:14"']],
  plural: ['M24 40 h70 a12 12 0 0 1 12 12 v36 a12 12 0 0 1 -12 12 h-44 l-18 16 v-16 h-8 a12 12 0 0 1 -12 -12 v-36 a12 12 0 0 1 12 -12 z', ['M106 84 h70 a12 12 0 0 1 12 12 v36 a12 12 0 0 1 -12 12 h-8 v16 l-18 -16 h-44 a12 12 0 0 1 -12 -12 v-36 a12 12 0 0 1 12 -12 z', 'r'], 'M40 150 h50 a10 10 0 0 1 10 10 v14 a10 10 0 0 1 -10 10 h-50 a10 10 0 0 1 -10 -10 v-14 a10 10 0 0 1 10 -10 z'],
  sep: ['M14 70 h50 v60 h-50 z', 'M75 70 h50 v60 h-50 z', 'M136 70 h50 v60 h-50 z', ['M64 100 H75 M125 100 H136', 'r'], 'M14 150 H186'],
  gavel: ['M60 52 L104 96', 'M86 30 L128 72', 'M76 40 L114 78', 'M92 86 L150 144', 'M40 172 H140', 'M56 172 v-16 h68 v16'],
  scales: ['M100 30 V170', 'M60 170 H140', 'M40 60 H160', 'M40 60 L18 118 H62 Z', 'M160 60 L138 118 H182 Z', 'M100 30 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0'],
  book: ['M100 52 C 80 40, 46 38, 24 44 V 160 C 46 154, 80 156, 100 168 C 120 156, 154 154, 176 160 V 44 C 154 38, 120 40, 100 52 Z', 'M100 52 V168'],
  eye: ['M14 100 C 50 46, 150 46, 186 100 C 150 154, 50 154, 14 100 Z', 'M100 100 m-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0', ['M100 100 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0', 'r']],
  chat: ['M20 34 h104 a12 12 0 0 1 12 12 v50 a12 12 0 0 1 -12 12 h-64 l-22 20 v-20 h-18 a12 12 0 0 1 -12 -12 v-50 a12 12 0 0 1 12 -12 z', ['M76 120 h92 a12 12 0 0 1 12 12 v38 a12 12 0 0 1 -12 12 h-10 v18 l-20 -18 h-62 a12 12 0 0 1 -12 -12 v-38 a12 12 0 0 1 12 -12 z', 'r']],
  urn: ['M34 84 H166 V176 H34 Z', 'M26 76 H174 V90 H26 Z', ['M76 83 H124', 'r'], 'M80 20 H124 V78 H80 Z', ['M88 40 l8 8 l16 -16', 'r'], ['M34 136 H166', 'r']],
  shield: ['M100 22 L168 46 C 168 110, 140 152, 100 176 C 60 152, 32 110, 32 46 Z', ...PERSON(100, 102, .7)],
  palace: ['M30 168 H170', 'M40 168 V96 M70 168 V96 M100 168 V96 M130 168 V96 M160 168 V96', 'M26 96 H174 L100 52 Z', ['M100 52 V22 h24 v14 h-24', 'r']],
  hemi: ['M24 150 H176', 'M40 150 A60 60 0 0 1 160 150', 'M64 150 A36 36 0 0 1 136 150', ['M100 66 v0.1 M70 74 v0.1 M130 74 v0.1 M48 94 v0.1 M152 94 v0.1 M86 96 v0.1 M114 96 v0.1', 'r']],
  build: ['M50 170 V44 H150 V170', 'M30 170 H170', 'M74 70 h16 M110 70 h16 M74 100 h16 M110 100 h16 M74 130 h16 M110 130 h16', ['M92 170 v-24 h16 v24', 'r']],
  cycle: ['M150 60 A66 66 0 1 0 166 112', ['M132 54 L152 58 L156 38', 'r']],
  constit: ['M48 26 H152 V176 H48 Z', 'M62 26 V176', ['M106 74 m-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0', 'r'], 'M80 122 H136 M80 142 H126'],
  arrowUp: ['M100 170 V40', 'M64 76 L100 40 L136 76'],
};
const NAVY_TITLE = (txt, red, t) => T(`${txt} <span class="rd">${red}</span>`, 'left:110px;top:90px;font-size:84px', 'w b9', A('up', t, .45));
