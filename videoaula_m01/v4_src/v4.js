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
function S(t, tr, d, cls, html, cam = [1, 1.05, 0, 0]) {
  const el = document.createElement('div'); el.className = 'sc ' + cls;
  el.innerHTML = `<div class="cam">${html}</div>`; ST.appendChild(el);
  SC.push({ t, tr, d, el, cam: el.firstChild, k: cam });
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

// ======================================================================
// SCENES
// ======================================================================
// 01 — Já pensou no que significa viver em democracia?  (v2 opening: flag + stars)
const STARS = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 10; return [1450 + Math.cos(a) * 230, 560 + Math.sin(a) * 230]; });
S(0, 'cut', 0, 'navy', `
  <div style="position:absolute;left:0;right:0;top:760px;height:150px" ${A('fade', 0.05, .3)}>
    <div style="position:absolute;left:0;top:0;height:46px;background:#fff;width:100%" ${A('grow', 0.1, .8)}></div>
    <div style="position:absolute;left:0;top:50px;height:46px;background:var(--red);width:100%" ${A('grow', 0.25, .8)}></div>
    <div style="position:absolute;left:0;top:100px;height:46px;background:#fff;width:100%" ${A('grow', 0.4, .8)}></div></div>
  ${STARS.map(([x, y], i) => `<svg class="sv" viewBox="-12 -12 24 24" style="left:${x - 26}px;top:${y - 26}px;width:52px;height:52px" ${A('pop', (0.5 + i * .07).toFixed(2), .4)}><path d="M0-11 3.2-3.5 11.4-3.4 5-1.6 7 8.9 0 3.8-7 8.9-5-1.6-11.4-3.4-3.2-3.5Z" fill="#FFD100"/></svg>`).join('')}
  ${T('Já pensou no que significa', 'left:120px;top:250px;font-size:64px', 'w b6', A('up', 0.2, .5))}
  ${T('viver em', 'left:120px;top:360px;font-size:110px', 'w b7', A('up', 1.36, .45))}
  ${T('Democracia?', 'left:110px;top:480px;font-size:200px', 'w b9 sh', A('slam', 2.9, .35))}
`, [1, 1.06, 0, 0]);

// 02 — escolher / expressar / participar : three strips building up
const STRIP = (img, x, w, t, word, kb) => `<div style="position:absolute;left:${x}px;top:0;width:${w}px;height:1080px;overflow:hidden" ${A('right', t - .35, .5)}>
  ${P(img, kb)}<div class="gb"></div>
  ${T(word, 'left:56px;bottom:80px;font-size:96px', 'w b9 sh', A('up', t, .4))}
  <div class="bar" style="left:60px;bottom:58px;width:180px" ${A('grow', t + .15, .4)}></div></div>`;
S(4.25, 'push', .55, 'navy', `
  ${STRIP('escolher', 0, 640, 4.46, 'escolher', '4.2 12 1.05 1.15 -10 0')}
  ${STRIP('expressar', 640, 640, 6.42, 'expressar', '6.0 12 1.08 1.16 0 0')}
  ${STRIP('participar', 1280, 640, 9.14, 'participar', '8.7 12 1.08 1.16 10 0')}
  <div style="position:absolute;left:640px;top:0;width:8px;height:1080px;background:#fff"></div>
  <div style="position:absolute;left:1280px;top:0;width:8px;height:1080px;background:#fff"></div>
  ${T('representantes', 'left:60px;top:70px;font-size:40px', 'w b8 tagr', A('fade', 5.2, .4, '6.1:0:.3'))}
  ${T('opiniões', 'left:700px;top:70px;font-size:40px', 'w b8', A('fade', 7.9, .4, '8.9:0:.3'))}
  ${T('vida da comunidade', 'left:1340px;top:70px;font-size:40px', 'w b8', A('fade', 10.2, .4))}
`, [1, 1.03, 0, 0]);

// 03 — São algumas das possibilidades... : mosaic of Cabo Verde people
const MOS = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11', 'm12'];
S(11.75, 'zoom', .5, 'paper', `
  ${MOS.map((m, i) => { const c = i % 4, r = (i / 4) | 0; return `<div class="tile" style="left:${30 + c * 470}px;top:${40 + r * 340}px;width:450px;height:320px" ${A('pop', (11.55 + ((c + r) % 4) * .1 + r * .05).toFixed(2), .45)}>${P(m, '11.5 16.3 1.04 1.12 0 0')}</div>`; }).join('')}
  <div style="position:absolute;inset:0;background:rgba(243,240,234,.0)" data-bg="13.6 .5 .55"></div>
  <div class="card" style="left:560px;top:380px;width:800px;height:300px" ${A('pop', 13.75, .45)}>
        ${T('DEMOCRACIA', 'left:0;right:0;top:100px;text-align:center;font-size:120px', 'bl b9', A('slam', 13.9, .35))}
    <div class="bar" style="left:300px;top:240px;width:200px" ${A('grow', 14.3, .4)}></div></div>
`, [1.0, 1.08, 0, 0]);

// 04 — δημοκρατία = povo + poder
S(16.05, 'wipe', .7, 'paper', `
  ${T('δημοκρατία', 'left:0;right:0;top:170px;text-align:center;font-size:120px;color:#7a6a55', 'serif', A('type', 16.3, .8, '18.0:0:.3'))}
  <div style="position:absolute;left:250px;top:150px;width:640px" ${A('right', 18.0, .45)}>
    ${T('δῆμος', 'left:0;right:0;top:0;text-align:center;font-size:96px;color:#7a6a55', 'serif', '')}
    ${T('POVO', 'left:0;right:0;top:130px;text-align:center;font-size:150px', 'rd b9', A('slam', 19.72, .35))}</div>
  <div style="position:absolute;left:1030px;top:150px;width:640px" ${A('left', 18.0, .45)}>
    ${T('κράτος', 'left:0;right:0;top:0;text-align:center;font-size:96px;color:#7a6a55', 'serif', '')}
    ${T('PODER', 'left:0;right:0;top:130px;text-align:center;font-size:150px', 'bl b9', A('slam', 18.58, .35))}</div>
  ${T('+', 'left:0;right:0;top:300px;text-align:center;font-size:120px', 'bl b7', A('pop', 18.3, .3))}
  <div class="print" style="left:690px;top:560px;width:540px;transform:rotate(-2deg)" ${A('drop', 19.4, .5)}>
    <div class="ph" style="height:300px">${P('punhos', '19.4 21 1.0 1.1 0 0')}</div><div class="cap">Arquivo · 1990/91</div></div>
`, [1, 1.05, 0, 0]);

// 05 — O poder político tem origem nos cidadãos  (v2 people grid)
const DOTS = (() => { let o = ''; let k = 0; for (let r = 0; r < 4; r++) for (let c = 0; c < 22; c++) { const x = 120 + c * 78 + (r % 2) * 39, y = 640 + r * 92; const col = (k * 37) % 11 === 0 ? '#ff4b55' : (k % 3 === 0 ? '#9fc3ff' : '#fff'); o += `<svg class="sv" viewBox="0 0 40 50" style="left:${x}px;top:${y}px;width:44px;height:55px" ${A('pop', (23.4 + c * .025 + r * .06).toFixed(2), .35)}><circle cx="20" cy="12" r="10" fill="${col}"/><path d="M2 50 Q2 26 20 26 Q38 26 38 50Z" fill="${col}"/></svg>`; k++; } return o; })();
S(21.1, 'push', .55, 'navy', `
  ${T('O poder político', 'left:120px;top:150px;font-size:96px', 'w b8', A('up', 22.56, .45))}
  ${T('tem origem nos <span class="rd" style="color:#ff5a63">cidadãos.</span>', 'left:120px;top:270px;font-size:110px', 'w b9', A('up', 23.22, .5))}
  ${DOTS}
`, [1, 1.05, 0, 0]);

// 06 — que participam na sua organização e no seu exercício
S(25.0, 'zoom', .5, 'dark', `
  ${P('mesa', '24.6 28.5 1.08 1.18 -20 0')}<div class="gl"></div>
  ${T('participam', 'left:110px;top:300px;font-size:120px', 'w b9 sh', A('up', 25.2, .45))}
  <div class="tag" style="left:116px;top:470px" ${A('right', 25.9, .4)}>na organização</div>
  <div class="tag b" style="left:116px;top:560px" ${A('right', 27.1, .4)}>e no exercício do poder</div>
`, [1, 1.04, 0, 0]);

// 07 — nos termos da Constituição e da Lei
S(28.25, 'push', .5, 'paper', `
  <div class="print" style="left:300px;top:170px;width:440px;transform:rotate(-3deg);padding:12px" ${A('drop', 28.4, .5)}><div class="ph" style="height:607px">${P('c92b', '28.3 31 1.0 1.06 0 0')}</div></div>
  ${T('nos termos da', 'left:880px;top:330px;font-size:60px', 'ik b6', A('up', 28.5, .4))}
  ${T('Constituição', 'left:870px;top:410px;font-size:130px', 'bl b9', A('up', 29.0, .4))}
  ${T('e da <span class="rd">Lei.</span>', 'left:870px;top:560px;font-size:130px', 'bl b9', A('up', 29.8, .4))}
  ${ICON(IC.scales, 1500, 560, 170, 30.0, 'b')}
`, [1, 1.05, 0, 0]);

// 08 — Em Cabo Verde, a abertura política  (CV map)
S(31.15, 'wipe', .65, 'navy', `
  <svg class="sv" viewBox="250 80 920 860" style="left:760px;top:60px;width:1000px;height:940px">${(window.CVMAP || []).map((p, i) => `<path d="${p.d}" fill="#fff" style="transform-box:fill-box;transform-origin:center" ${A('pop', (31.3 + i * .07).toFixed(2), .4)}/>`).join('')}</svg>
  ${T('CABO<br>VERDE', 'left:120px;top:300px;font-size:170px;line-height:.95', 'w b9 sh', A('up', 31.5, .45))}
  ${T('abertura política', 'left:126px;top:680px;font-size:58px', 'w b7', A('up', 32.7, .4))}
  <div class="bar" style="left:126px;top:760px;width:260px" ${A('grow', 33.0, .4)}></div>
`, [1, 1.07, 0, 0]);

// 09 — 1990 (archive, sepia)
S(33.5, 'zoom', .4, 'dark', `
  <div class="ph" style="filter:sepia(.55) contrast(1.05)">${P('arq1990', '33.3 35.4 1.05 1.18 0 -10')}</div><div class="gb"></div>
  ${T('1990', 'right:110px;bottom:220px;font-size:260px;color:transparent;-webkit-text-stroke:5px #fff', 'b9', A('slam', 33.6, .35))}
  ${T('Abertura política', 'left:110px;bottom:110px;font-size:80px', 'w b9 sh', A('up', 33.8, .4))}
  <div class="tag wt" style="right:110px;bottom:120px;font-size:28px" ${A('fade', 33.9, .4)}>Arquivo · 1990</div>
`, [1, 1.04, 0, 0]);

// 10 — primeiras eleições pluralistas
S(35.1, 'push', .45, 'dark', `
  <div class="ph" style="filter:sepia(.35)">${P('praca', '34.8 37.6 1.1 1.22 15 0')}</div><div class="gb"></div>
  ${T('Primeiras eleições', 'left:110px;bottom:220px;font-size:110px', 'w b9 sh', A('up', 35.8, .45))}
  ${T('pluralistas', 'left:110px;bottom:100px;font-size:110px;color:#ff5a63', 'b9 sh', A('up', 36.55, .45))}
`, [1, 1.04, 0, 0]);

// 11 — 13 de janeiro de 1991
S(37.3, 'wipe', .6, 'paper', `
  <div class="print" style="left:260px;top:120px;width:1400px;transform:rotate(-1.5deg);padding:14px" ${A('drop', 37.0, .5)}><div class="ph" style="height:226px;background:#fff">${P('voz', '', 'style="filter:grayscale(1) contrast(1.2)"')}</div></div>
  ${T('13 de janeiro de', 'left:0;right:0;top:470px;text-align:center;font-size:84px', 'ik b7', A('up', 37.4, .4))}
  ${T('1991', 'left:0;right:0;top:570px;text-align:center;font-size:300px', 'bl b9', A('slam', 37.5, .35))}
  <div class="bar" style="left:760px;top:900px;width:400px" ${A('grow', 38.0, .45)}></div>
  ${T('Voz di Povo · 15 de janeiro de 1991', 'left:1240px;top:380px;font-size:26px', 'bl b7', A('fade', 37.6, .4))}
`, [1, 1.07, 0, 0]);

// 12 — uma nova etapa na história do país
S(39.55, 'zoom', .45, 'dark', `
  ${P('p15', '39.2 42.6 1.04 1.15 0 0')}<div class="gb"></div>
  ${T('Uma nova etapa', 'left:110px;bottom:200px;font-size:130px', 'w b9 sh', A('up', 39.8, .45))}
  ${T('na história do país.', 'left:114px;bottom:110px;font-size:70px', 'w b7 sh', A('up', 40.6, .4))}
  <div class="tag wt" style="right:110px;top:90px;font-size:28px" ${A('fade', 39.7, .4)}>Assembleia Nacional · 1991</div>
`, [1, 1.03, 0, 0]);

// 13 — A Constituição consagrou os princípios do Estado de Direito Democrático
S(42.35, 'push', .5, 'paper', `
  <div class="print" style="left:190px;top:110px;width:520px;transform:rotate(-2.5deg);padding:12px" ${A('drop', 42.4, .55)}><div class="ph" style="height:717px">${P('const', '42.3 47.8 1.0 1.08 0 0')}</div></div>
  ${T('A Constituição', 'left:850px;top:180px;font-size:110px', 'bl b9', A('up', 42.68, .45))}
  ${T('de 1992', 'left:855px;top:310px;font-size:84px', 'rd b9', A('up', 43.1, .4))}
  ${T('consagrou os princípios', 'left:855px;top:450px;font-size:58px', 'ik b6', A('up', 43.4, .4))}
  ${T('fundamentais do', 'left:855px;top:525px;font-size:58px', 'ik b6', A('up', 44.5, .4))}
  <div class="stamp" style="left:850px;top:640px;font-size:76px" ${A('stamp', 45.5, .35)}>Estado de Direito<br>Democrático</div>
`, [1, 1.05, 0, 0]);

// 14 — a soberania pertence ao povo
S(47.75, 'wipe', .65, 'navy', `
  <div class="ph" style="opacity:.28;filter:grayscale(1)">${P('m5', '47.5 52.2 1.05 1.12 0 0')}</div>
  ${T('A nossa Constituição estabelece:', 'left:120px;top:160px;font-size:54px', 'w b6', A('up', 48.0, .4))}
  ${T('A soberania', 'left:110px;top:330px;font-size:150px', 'w b9 sh', A('up', 49.8, .45))}
  ${T('pertence ao <span style="color:#ff5a63">povo.</span>', 'left:110px;top:500px;font-size:150px', 'w b9 sh', A('up', 50.25, .45))}
  ${ICON(IC.people, 1380, 330, 380, 50.9, '', .08)}
  <div class="bar" style="left:116px;top:700px;width:420px" ${A('grow', 51.0, .45)}></div>
`, [1, 1.05, 0, 0]);

// 15 — o Estado está subordinado à Constituição e à Lei (hierarchy)
S(51.95, 'push', .5, 'paper', `
  ${T('Estabelece também que...', 'left:120px;top:90px;font-size:50px', 'ik b6', A('up', 52.0, .4))}
  <div class="card" style="left:560px;top:220px;width:800px;height:220px;background:var(--blue)" ${A('drop', 54.6, .45)}>
    ${ICON(IC.constit, 40, 30, 160, 54.7)}
    ${T('Constituição e Lei', 'left:230px;top:70px;font-size:76px', 'w b9', '')}</div>
  <svg class="sv" viewBox="0 0 100 140" style="left:910px;top:455px;width:100px;height:140px"><path d="M50 130 V10 M20 40 L50 10 L80 40" class="ln r" style="stroke-width:12" pathLength="1" ${A('draw', 53.8, .45)}/></svg>
  <div class="card" style="left:660px;top:610px;width:600px;height:200px" ${A('up', 53.2, .45)}>
    ${ICON(IC.palace, 40, 20, 160, 53.3, 'b')}
    ${T('Estado', 'left:240px;top:56px;font-size:90px', 'bl b9', '')}</div>
  ${T('O Estado está <span class="rd">subordinado</span> à Constituição e à Lei.', 'left:0;right:0;top:880px;text-align:center;font-size:60px', 'ik b8', A('up', 53.9, .45))}
`, [1, 1.04, 0, 0]);

// 16 — Ninguém está acima da lei (Supremo Tribunal, no red)
S(56.75, 'zoom', .5, 'dark', `
  <div class="ph" style="filter:grayscale(.2)">${P('stj', '56.4 63.3 1.04 1.16 0 0')}</div><div class="duo"></div><div class="gb"></div>
  ${T('Isto significa que', 'left:120px;top:170px;font-size:58px', 'w b6', A('up', 56.9, .4))}
  ${T('ninguém', 'left:110px;top:260px;font-size:200px', 'w b9 sh', A('slam', 57.98, .35))}
  ${T('está acima da lei.', 'left:116px;top:480px;font-size:110px', 'w b9 sh', A('up', 58.4, .45))}
  <div class="bar" style="left:120px;top:620px;width:520px" ${A('grow', 59.3, .45)}></div>
  <div class="tag" style="left:116px;top:690px" ${A('right', 59.8, .4)}>nem quem exerce o poder político</div>
  ${ICON(IC.scales, 1380, 250, 400, 58.2, '', .1, .6)}
  <div class="tag wt" style="right:110px;bottom:70px;font-size:26px" ${A('fade', 57.0, .4)}>Supremo Tribunal de Justiça · Praia</div>
`, [1, 1.05, 0, 0]);

// 17 — A democracia assenta no respeito pela...
const PRIN = [['heart', 'Dignidade humana', 65.56], ['dove', 'Liberdade', 67.14], ['equal', 'Igualdade', 68.32], ['plural', 'Pluralismo político', 69.70], ['sep', 'Separação e interdependência dos poderes', 71.62], ['gavel', 'Independência dos tribunais', 74.6]];
S(63.1, 'wipe', .65, 'paper', `
  ${T('A democracia assenta no respeito pela...', 'left:0;right:0;top:420px;text-align:center;font-size:80px', 'bl b9', A('up', 63.3, .45))}
  ${PRIN.map((p, i) => `<div style="position:absolute;left:${300 + i * 230}px;top:600px;width:170px;height:170px;border-radius:50%;background:var(--blue)" ${A('pop', (63.9 + i * .1).toFixed(2), .4)}>${ICON(IC[p[0]], 25, 25, 120, 64.0 + i * .1, '', .05, .4)}</div>`).join('')}
`, [1, 1.06, 0, 0]);
// 18 — principle scenes, alternating colours, big animated icon + label
const LBL = ['Dignidade<br>humana', 'Liberdade', 'Igualdade', 'Pluralismo<br>político', 'Separação e<br>interdependência<br>dos poderes', 'Independência<br>dos tribunais'];
const LSZ = [120, 120, 120, 120, 84, 100];
const PBG = ['navy', 'paper', 'navy', 'paper', 'navy', 'paper'];
const PEX = ['cada pessoa tem valor', 'pensar, falar e escolher', 'os mesmos direitos para todos', 'ideias e partidos diferentes', 'Legislativo · Executivo · Judicial', 'juízes livres de pressões'];
PRIN.forEach(([ic, lab, t], i) => {
  const nav = PBG[i] === 'navy', tc = nav ? 'w' : 'bl', ln = nav ? '' : 'b';
  const big = lab.length > 22;
  S(t - .15, i % 2 ? 'pushup' : 'push', .45, PBG[i], `
    <div style="position:absolute;left:170px;top:230px;width:620px;height:620px;border-radius:50%;background:${nav ? 'rgba(255,255,255,.08)' : 'rgba(31,79,157,.08)'}" ${A('pop', t - .1, .5)}></div>
    ${ICON(IC[ic], 230, 290, 500, t - .05, ln, .12, .55)}
    ${T(`0${i + 1}`, 'left:880px;top:330px;font-size:60px', 'rd b9', A('up', t, .35))}
    ${T(LBL[i], `left:880px;top:410px;font-size:${LSZ[i]}px`, `${tc} b9`, A('up', t + .05, .4))}
    <div class="bar" style="left:886px;top:${[700, 570, 570, 700, 740, 650][i]}px;width:220px" ${A('grow', t + .3, .4)}></div>
    ${T(PEX[i], `left:886px;top:${[740, 610, 610, 740, 780, 690][i]}px;font-size:46px`, `${nav ? 'w' : 'ik'} b6`, A('up', t + .45, .4))}
  `, [1, 1.05, 0, 0]);
});
// 19 — Estes princípios protegem os cidadãos e contribuem para o equilíbrio
S(76.45, 'zoom', .5, 'navy', `
  ${PRIN.map((p, i) => { const c = i % 3, r = (i / 3) | 0; return `<div style="position:absolute;left:${110 + c * 310}px;top:${170 + r * 330}px;width:280px;height:290px;border-radius:22px;background:rgba(255,255,255,.09)" ${A('pop', (76.5 + i * .07).toFixed(2), .4)}>${ICON(IC[p[0]], 60, 40, 170, 76.55 + i * .07, '', .03, .3)}${T(p[1].split(' ')[0], 'left:0;right:0;top:220px;text-align:center;font-size:30px', 'w b8', '')}</div>`; }).join('')}
  ${ICON(IC.shield, 1110, 170, 200, 77.7)}
  ${T('protegem<br>os cidadãos', 'left:1340px;top:200px;font-size:64px', 'w b9', A('up', 77.7, .45))}
  ${ICON(IC.scales, 1110, 500, 200, 80.4)}
  ${T('equilíbrio das<br>instituições', 'left:1340px;top:530px;font-size:64px', 'w b9', A('up', 80.5, .45))}
`, [1, 1.05, 0, 0]);

// 20 — Em Cabo Verde, são órgãos de soberania
const ORG = [['pr', 'palace', 'Presidente da República', 'Palácio do Plateau, Praia', 85.66], ['an', 'hemi', 'Assembleia Nacional', 'Achada de Santo António, Praia', 87.46], ['gov', 'build', 'Governo', 'Palácio do Governo, Praia', 89.24], ['stj', 'scales', 'Tribunais', 'Supremo Tribunal de Justiça', 90.6]];
S(83.0, 'wipe', .65, 'navy', `
  ${T('Em Cabo Verde, são', 'left:0;right:0;top:250px;text-align:center;font-size:64px', 'w b6', A('up', 83.1, .4))}
  ${T('ÓRGÃOS DE <span style="color:#ff5a63">SOBERANIA</span>', 'left:0;right:0;top:350px;text-align:center;font-size:130px', 'w b9', A('slam', 84.1, .4))}
  ${ORG.map((o, i) => `<div style="position:absolute;left:${420 + i * 290}px;top:610px;width:210px;height:210px;border-radius:20px;background:rgba(255,255,255,.1)" ${A('pop', (84.4 + i * .1).toFixed(2), .4)}>${ICON(IC[o[1]], 25, 25, 160, 84.5 + i * .1, '', .04, .35)}</div>`).join('')}
`, [1, 1.05, 0, 0]);
// 21 — each organ: real photo, identified
ORG.forEach(([img, ic, lab, place, t], i) => {
  const isGov = img === 'gov';
  S(t - .1, ['push', 'pushup', 'push', 'pushup'][i], .45, 'dark', (isGov ?
    `<div class="ph" style="filter:blur(26px) brightness(.6)">${P(img, '')}</div><div class="print" style="left:610px;top:120px;width:1220px;padding:14px;transform:rotate(1deg)" ${A('drop', t - .2, .5)}><div class="ph" style="height:610px">${P(img, `${t - .3} ${t + 2} 1.0 1.06 0 0`)}</div></div>` :
    `${P(img, `${t - .4} ${t + 2.2} 1.04 1.14 ${i % 2 ? -15 : 15} 0`)}`) + `
    <div class="gl" style="${isGov ? 'opacity:.85' : ''}"></div>
    <div style="position:absolute;left:110px;top:640px;width:150px;height:150px;border-radius:18px;background:var(--red)" ${A('pop', t, .35)}>${ICON(IC[ic], 15, 15, 120, t + .05, '', .05, .35)}</div>
    ${T(lab.replace(' da ', '<br>da '), 'left:110px;top:' + (lab.includes(' da ') ? 370 : 470) + 'px;font-size:110px', 'w b9 sh', A('up', t + .05, .4))}
    ${T(place, 'left:290px;top:695px;font-size:40px', 'w b7 sh', A('fade', t + .3, .4))}
  `, [1, 1.04, 0, 0]);
});
// 22 — Cada um exerce as suas competências, respeitando os limites... (2x2 + red frames)
S(91.75, 'zoom', .45, 'navy', `
  ${NAVY_TITLE('ÓRGÃOS DE', 'SOBERANIA', 91.8)}
  ${ORG.map((o, i) => { const c = i % 2, r = (i / 2) | 0, x = 300 + c * 670, y = 230 + r * 400; return `<div class="tile" style="left:${x}px;top:${y}px;width:640px;height:370px" ${A('pop', (91.85 + i * .08).toFixed(2), .4)}>${P(o[0], '91.8 97 1.0 1.08 0 0')}<div class="gb"></div>${T(o[2], 'left:30px;bottom:24px;font-size:44px', 'w b9 sh', '')}</div>
     <svg class="sv" viewBox="0 0 660 390" style="left:${x - 10}px;top:${y - 10}px;width:660px;height:390px"><rect x="4" y="4" width="652" height="382" rx="20" class="ln r" style="stroke-width:9" pathLength="1" ${A('draw', (94.0 + i * .15).toFixed(2), .7)}/></svg>`; }).join('')}
  <div class="tag" style="left:1660px;top:470px;font-size:34px" ${A('right', 94.8, .4)}>limites</div>
  ${T('estabelecidos pela Constituição', 'left:0;right:0;top:1010px;text-align:center;font-size:40px', 'w b7', A('up', 95.2, .4))}
`, [1, 1.04, 0, 0]);

// 23 — As eleições ... soberania popular
S(97.8, 'wipe', .65, 'dark', `
  ${P('urna', '97.3 102.6 1.05 1.16 -10 0')}<div class="gl"></div>
  ${T('ELEIÇÕES', 'left:110px;top:300px;font-size:180px', 'w b9 sh', A('slam', 97.94, .35))}
  ${T('uma das principais formas', 'left:116px;top:510px;font-size:56px', 'w b7 sh', A('up', 99.2, .4))}
  <div class="tag" style="left:116px;top:600px" ${A('right', 100.9, .4)}>de exercer a soberania popular</div>
  <div class="tag wt" style="right:80px;bottom:60px;font-size:26px" ${A('fade', 98.0, .4)}>Mesa de voto · Praia</div>
`, [1, 1.04, 0, 0]);
// 24 — Através do voto...
S(102.5, 'push', .45, 'dark', `
  ${P('voto', '102.1 104.6 1.04 1.15 0 0')}<div class="gb"></div>
  ${T('Através do <span style="color:#ff5a63">voto,</span>', 'left:110px;bottom:120px;font-size:120px', 'w b9 sh', A('up', 102.6, .4))}
`, [1, 1.03, 0, 0]);
S(103.9, 'push', .4, 'dark', `
  ${P('ink', '103.6 106.4 1.05 1.16 0 0')}<div class="gl"></div>
  ${T('os cidadãos', 'left:110px;top:330px;font-size:84px', 'w b7 sh', A('up', 103.65, .4))}
  ${T('escolhem os seus', 'left:110px;top:440px;font-size:110px', 'w b9 sh', A('up', 103.95, .4))}
  ${T('representantes.', 'left:110px;top:560px;font-size:110px;color:#ff5a63', 'b9 sh', A('up', 104.7, .4))}
`, [1, 1.04, 0, 0]);


function UNIV(t) {
  const Wd = window.WORLD, Pp = Wd.P; let o = `<path d="${Wd.land}" fill="#2a5aa5"/>`;
  ['Lisboa', 'Boston', 'Roterdão', 'Paris', 'Dakar'].forEach((c, i) => {
    const [x, y] = Pp[c], [cx, cy] = Pp.CV, mx = (x + cx) / 2, my = Math.min(y, cy) - 160;
    o += `<path d="M${cx} ${cy} Q${mx} ${my} ${x} ${y}" class="ln r" style="stroke-width:7" pathLength="1" ${A('draw', (t + .1 + i * .1).toFixed(2), .6)}/>`;
    o += `<circle cx="${x}" cy="${y}" r="13" fill="#fff" style="transform-box:fill-box;transform-origin:center" ${A('pop', (t + .5 + i * .1).toFixed(2), .3)}/>`;
    const L = { Lisboa: [22, 18, 'start'], Boston: [-6, -28, 'start'], 'Roterdão': [-22, -20, 'end'], Paris: [24, 34, 'start'], Dakar: [24, 14, 'start'] }[c];
    o += `<text x="${x + L[0]}" y="${y + L[1]}" text-anchor="${L[2]}" font-family="Raleway" font-weight="800" font-size="44" fill="#fff" ${A('fade', (t + .55 + i * .1).toFixed(2), .3)}>${c}</text>`;
  });
  o += `<circle cx="${Pp.CV[0]}" cy="${Pp.CV[1]}" r="18" fill="#E30613" style="transform-box:fill-box;transform-origin:center" ${A('pop', t, .3)}/>`;
  return `<div style="position:absolute;inset:0;background:#0d2f66"><svg viewBox="460 230 940 560" preserveAspectRatio="xMidYMid slice" style="position:absolute;left:0;top:0;width:990px;height:540px">${o}</svg></div>
  `;
}
// 25 — O sufrágio é universal, igual, direto, secreto e periódico — one photo per word
const SUF = [['universal', 107.26, 'univ', 'todos os cidadãos eleitores, no país e na diáspora'], ['igual', 108.24, 'igual', 'cada pessoa, um voto'], ['direto', 109.48, 'direto', 'cada um vota por si'], ['secreto', 110.58, 'secreto', 'ninguém vê o seu voto'], ['periódico', 111.9, null, 'eleições regulares']];
S(106.15, 'wipe', .65, 'paper', `
    ${T('SUFRÁGIO', 'left:104px;top:160px;font-size:124px', 'rd b9', A('slam', 106.58, .35))}
  <div class="card" style="left:100px;top:360px;width:640px;height:620px" ${A('up', 106.6, .4)}></div>
  ${SUF.map(([w, t], i) => `<div class="ck" style="left:160px;top:${405 + i * 112}px" ${A('up', (t - .1).toFixed(2), .35)}><svg viewBox="0 0 80 80"><rect x="5" y="5" width="70" height="70" rx="12" fill="none" stroke="#1f4f9d" stroke-width="6"/><path d="M18 42 L34 58 L64 20" class="ln r" style="stroke-width:10" pathLength="1" ${A('draw', (t + .1).toFixed(2), .3)}/></svg><span>${w}</span></div>`).join('')}
  ${SUF.map(([w, t, img, ex], i) => `<div class="tile" style="left:830px;top:130px;width:990px;height:700px;background:var(--blue)" ${A(i ? 'right' : 'pop', (t - .12).toFixed(2), .45)}>
     ${w === 'universal' ? UNIV(t) : img ? P(img, `${t - .2} ${t + 1.6} 1.02 1.12 0 0`) : `<div style="position:absolute;inset:0;background:radial-gradient(120% 110% at 30% 25%,#2d63b5,#0d3068)"></div>
       ${ICON(IC.cycle, 60, 120, 300, t + .05, '', .15, .5)}
       ${['1991', '1995', '2001', '2006', '2011', '2016', '2021'].map((y, k) => T(y, `left:${380 + (k % 4) * 150}px;top:${170 + ((k / 4) | 0) * 110}px;font-size:50px`, 'w b9', A('pop', (t + .1 + k * .1).toFixed(2), .3))).join('')}
       ${T('Legislativas, Presidenciais e Autárquicas', 'left:382px;top:410px;font-size:30px', 'w b7', A('fade', t + .5, .4))}`}
     <div class="gb" style="opacity:.8"></div>
     ${T(w.toUpperCase(), 'left:40px;bottom:96px;font-size:84px', 'w b9 sh', A('up', t, .35))}
     ${T(ex, 'left:44px;bottom:42px;font-size:38px', 'w b7 sh', A('up', t + .15, .35))}</div>`).join('')}
`, [1, 1.03, 0, 0]);

// 26 — Mas a democracia não se resume às eleições
S(113.05, 'push', .5, 'navy', `
  ${ICON(IC.urn, 180, 330, 360, 113.1, '', .06, .4, A('fade', 113.0, .1, '115.3:.35:.4'))}
  ${T('Mas a democracia', 'left:660px;top:330px;font-size:90px', 'w b8', A('up', 113.3, .4))}
  ${T('<span style="color:#ff5a63">não</span> se resume', 'left:660px;top:450px;font-size:120px', 'w b9', A('up', 114.6, .4))}
  ${T('às eleições.', 'left:660px;top:590px;font-size:120px', 'w b9', A('up', 115.3, .4))}
`, [1, 1.06, 0, 0]);

// 27 — Participar / Respeitar / Conhecer / Acompanhar  (photo + icon, quick)
const ACT = [['a_part', 'people', 'Participar', 'na comunidade', 116.64, '#1f4f9d'], ['a_resp', 'chat', 'Respeitar', 'diferentes opiniões', 118.28, '#E30613'], ['a_conh', 'book', 'Conhecer', 'os nossos direitos', 120.06, '#2e6bc0'], ['a_acomp', 'eye', 'Acompanhar', 'a atuação das instituições', 121.8, '#123a78']];
ACT.forEach(([img, ic, w, ex, t, col], i) => {
  S(t - .12, i % 2 ? 'pushup' : 'push', .42, 'dark', `
    ${P(img, `${t - .5} ${t + 2} 1.04 1.14 ${i % 2 ? 12 : -12} 0`)}<div class="gl"></div>
    <div style="position:absolute;left:110px;top:260px;width:230px;height:230px;border-radius:22px;background:${col};box-shadow:0 20px 40px rgba(0,0,0,.3)" ${A('pop', t - .05, .4)}>${ICON(IC[ic], 25, 25, 180, t, '', .08, .4)}</div>
    ${T(w.toUpperCase(), 'left:110px;top:540px;font-size:130px', 'w b9 sh', A('up', t + .02, .4))}
    ${T(ex, 'left:116px;top:690px;font-size:60px', 'w b7 sh', A('up', t + .3, .4))}
  `, [1, 1.04, 0, 0]);
});
// 28 — também são formas de exercer a cidadania (v2 tiles with photos)
S(123.55, 'zoom', .45, 'paper', `
  ${ACT.map(([img, ic, w, , , col], i) => `<div class="tile" style="left:${120 + i * 430}px;top:230px;width:390px;height:560px;background:${col}" ${A('pop', (123.15 + i * .08).toFixed(2), .4)}>
     <div class="ph" style="opacity:.35;mix-blend-mode:luminosity">${P(img, '123.4 126.8 1.05 1.12 0 0')}</div>
     ${ICON(IC[ic], 105, 90, 180, 123.6 + i * .08, '', .04, .35)}
     ${T(w.toUpperCase(), 'left:0;right:0;top:440px;text-align:center;font-size:44px', 'w b9', '')}</div>`).join('')}
  ${T('formas de exercer a <span class="rd">cidadania</span>', 'left:0;right:0;top:860px;text-align:center;font-size:72px', 'bl b9', A('up', 124.2, .45))}
`, [1, 1.05, 0, 0]);

// 29 — Conhecer a democracia é compreender o nosso papel enquanto cidadãos
S(126.5, 'wipe', .65, 'dark', `
  ${P('fin', '126.0 130.6 1.05 1.16 0 -10')}<div class="gb"></div>
  ${T('Conhecer a democracia', 'left:110px;bottom:260px;font-size:96px', 'w b9 sh', A('up', 126.6, .4))}
  ${T('é compreender o nosso papel', 'left:114px;bottom:160px;font-size:70px', 'w b7 sh', A('up', 128.0, .4))}
  ${T('enquanto <span style="color:#ff5a63">cidadãos.</span>', 'left:114px;bottom:80px;font-size:70px', 'w b9 sh', A('up', 129.2, .4))}
`, [1, 1.04, 0, 0]);

// 30 — Uma responsabilidade de todos (faces mosaic + v2 card)
S(130.25, 'zoom', .5, 'navy', `
  ${MOS.map((m, i) => { const c = i % 6, r = (i / 6) | 0; return `<div class="tile" style="left:${-40 + c * 340}px;top:${60 + r * 520}px;width:320px;height:480px;opacity:.5" ${A('fade', (130.1 + i * .04).toFixed(2), .5)}>${P(m, '130 134 1.05 1.1 0 0')}</div>`; }).join('')}
  <div style="position:absolute;inset:0;background:rgba(13,48,104,.55)"></div>
  <div style="position:absolute;left:380px;top:260px;width:1160px;height:560px;background:linear-gradient(150deg,#2a5fb0,#16438a);border:8px solid #fff;box-shadow:0 30px 80px rgba(0,0,0,.45)" ${A('pop', 130.6, .5)}>
    ${T('A democracia é', 'left:0;right:0;top:90px;text-align:center;font-size:60px', 'w b6', A('up', 130.8, .4))}
    ${T('uma responsabilidade', 'left:0;right:0;top:200px;text-align:center;font-size:100px', 'w b9', A('up', 131.9, .4))}
    ${T('de todos.', 'left:0;right:0;top:330px;text-align:center;font-size:130px;color:#ff4b55', 'b9', A('slam', 132.75, .35))}
    <div style="position:absolute;left:0;right:0;bottom:0;height:40px;background:linear-gradient(#fff 0 30%,var(--red) 30% 65%,#fff 65%)"></div></div>
`, [1, 1.04, 0, 0]);

// 31 — Conheça. Compreenda. Participe. + CNE
S(133.9, 'push', .5, 'navy', `
  ${T('Conheça.', 'left:0;right:0;top:220px;text-align:center;font-size:150px', 'w b9 sh', A('up', 134.02, .45))}
  ${T('Compreenda.', 'left:0;right:0;top:390px;text-align:center;font-size:150px', 'w b9 sh', A('up', 135.36, .45))}
  ${T('Participe.', 'left:0;right:0;top:560px;text-align:center;font-size:150px;color:#ff4b55', 'b9 sh', A('slam', 136.7, .35))}
  <img src="img/logo_w.png" style="position:absolute;left:50%;top:840px;width:420px;transform:translateX(-50%)" data-tf="translateX(-50%)" ${A('fade', 137.3, .7)}>
`, [1, 1.05, 0, 0]);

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
const BARS = [...document.querySelectorAll('#bars div')];
function scenes(t) {
  let barsOn = false;
  SC.forEach((s, i) => {
    const nx = SC[i + 1], st = s.t - s.d, en = nx ? nx.t : 1e9;
    const vis = t >= st && t < en;
    s.el.style.visibility = vis ? 'visible' : 'hidden';
    if (!vis) return;
    let tf = '', op = 1, clip = 'none', z = 0;
    // incoming
    if (t < s.t && s.d > 0) {
      const u = eio(clamp((t - st) / s.d));
      if (s.tr === 'push') tf = `translateX(${(1 - u) * 1920}px)`;
      if (s.tr === 'pushup') tf = `translateY(${(1 - u) * 1080}px)`;
      if (s.tr === 'zoom') { tf = `scale(${.75 + .25 * u})`; op = clamp(u * 1.6); }
      if (s.tr === 'wipe') { const p = clamp((t - st) / s.d); clip = `inset(0 0 0 ${Math.max(0, (1 - eio(clamp((p - .25) / .75))) * 100)}%)`; barsOn = p; }
      z = 2;
    }
    // outgoing (next scene transitioning in)
    if (nx && t >= nx.t - nx.d && nx.d > 0) {
      const u = eio(clamp((t - (nx.t - nx.d)) / nx.d));
      if (nx.tr === 'push') tf = `translateX(${-u * 1920}px)`;
      if (nx.tr === 'pushup') tf = `translateY(${-u * 1080}px)`;
      if (nx.tr === 'zoom') { tf = `scale(${1 + .5 * u})`; op = 1 - clamp(u * 1.3); }
      z = 1;
    }
    s.el.style.transform = tf; s.el.style.opacity = op; s.el.style.clipPath = clip; s.el.style.zIndex = z;
    // per-scene slow camera push
    const end = nx ? nx.t : 139.2, u2 = clamp((t - st) / (end - st));
    const [z0, z1, dx, dy] = s.k; const zz = z0 + (z1 - z0) * u2;
    s.cam.style.transform = `scale(${zz}) translate(${dx * u2}px,${dy * u2}px)`;
  });
  // wipe bars
  if (barsOn !== false) {
    const p = barsOn;
    BARS.forEach((b, k) => { const q = clamp((p - k * .1) / .75); const x = -1100 + eio(q) * 3300; b.style.left = x + 'px'; b.style.display = 'block'; });
  } else BARS.forEach(b => b.style.display = 'none');
}
// grain
const gc = document.createElement('canvas'); gc.width = gc.height = 256; const gx = gc.getContext('2d'), gd = gx.createImageData(256, 256);
for (let i = 0; i < gd.data.length; i += 4) { const v = Math.random() * 255; gd.data[i] = gd.data[i + 1] = gd.data[i + 2] = v; gd.data[i + 3] = 255; }
gx.putImageData(gd, 0, 0); const GR = document.getElementById('grain'); GR.style.backgroundImage = `url(${gc.toDataURL()})`;
window.seek = function (t) {
  anim(t); scenes(t);
  GR.style.backgroundPosition = `${(t * 997) % 256 | 0}px ${(t * 613) % 256 | 0}px`;
};
window.EVENTS = () => SC.map(s => [s.t - s.d, s.tr]);
const q = new URLSearchParams(location.search); seek(+(q.get('t') || 0));
