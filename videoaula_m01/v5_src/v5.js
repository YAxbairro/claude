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

// ======================================================================
// SCENES
// ======================================================================
// 01 — Já pensou no que significa viver em democracia?  (v2 opening: flag + stars)
const STARS = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 10; return [1640 + Math.cos(a) * 185, 500 + Math.sin(a) * 185]; });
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

// 02 — escolher / expressar / participar : word, then photo full, then photo to its slot
const SLOT = (img, i, t, word, sub) => {
  const sx = 90 + i * 590, sy = 430, s = .2917;
  return `${T(word, 'left:0;right:0;top:120px;text-align:center;font-size:170px', 'w b9 sh', A('slam', t, .35, `${(t + .42).toFixed(2)}:0:.2`))}
  <div style="position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;border:0 solid #fff;box-shadow:0 30px 60px rgba(0,0,0,.4)" data-xf="0 0 1 ${sx} ${sy} ${s}" ${A('xf', t + 1.05, .7)}>
    <div style="position:absolute;inset:0" ${A('zin', t + .4, .45)}>${P(img, `${t + .3} ${t + 6} 1.04 1.12 0 0`)}<div class="gb"></div>
    ${T(word, 'left:90px;bottom:90px;font-size:200px', 'w b9 sh', '')}
    <div style="position:absolute;inset:0;border:22px solid #fff;pointer-events:none" ${A('fade', t + 1.0, .5)}></div></div></div>
  ${T(sub, `left:${sx}px;top:${sy + 345}px;width:560px;text-align:center;white-space:normal;font-size:38px`, 'w b7', A('up', t + 1.7, .4))}`;
};
S(4.25, 'push', .55, 'navy', `
  ${SLOT('escolher', 0, 4.46, 'escolher', 'os nossos representantes')}
  ${SLOT('expressar', 1, 6.42, 'expressar', 'livremente as nossas opiniões')}
  ${SLOT('participar', 2, 9.14, 'participar', 'na vida da comunidade')}
`);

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

// 05 — O poder político tem origem nos cidadãos : citizens' portraits feed the power card
const FACES = [['m1', '50% 30%'], ['expressar', '62% 25%'], ['a_conh', '30% 30%'], ['m4', '50% 20%'], ['a_resp', '50% 25%'], ['m11', '72% 30%']];
S(21.1, 'push', .55, 'paper', `
  ${T('Num regime democrático,', 'left:0;right:0;top:70px;text-align:center;font-size:54px', 'ik b6', A('up', 21.0, .4))}
  <div class="card" style="left:510px;top:160px;width:900px;height:220px;background:var(--blue)" ${A('drop', 22.4, .45)}>
    ${ICON(IC.palace, 40, 30, 160, 22.5, '', .05, .35)}
    ${T('O poder político', 'left:225px;top:68px;font-size:74px', 'w b9', '')}</div>
  ${FACES.map(([im, op], i) => { const x = 130 + i * 285; return `
    <svg class="sv" viewBox="0 0 10 10" preserveAspectRatio="none" style="left:0;top:0;width:1920px;height:1080px"><path d="M${(x + 110) / 192} ${600 / 108} L${(760 + i * 80) / 192} ${390 / 108}" vector-effect="non-scaling-stroke" class="ln r" style="stroke-width:5;stroke-dasharray:1 1" pathLength="1" ${A('draw', (23.35 + i * .07).toFixed(2), .45)}/></svg>
    <div style="position:absolute;left:${x}px;top:600px;width:220px;height:220px;border-radius:50%;overflow:hidden;border:8px solid #fff;box-shadow:0 16px 30px rgba(0,0,0,.25)" ${A('pop', (21.3 + i * .12).toFixed(2), .45)}><img src="img/${im}.jpg" style="width:100%;height:100%;object-fit:cover;object-position:${op};transform:scale(1.6);transform-origin:${op}"></div>`; }).join('')}
  ${T('tem origem nos <span class="rd">cidadãos.</span>', 'left:0;right:0;top:880px;text-align:center;font-size:96px', 'bl b9', A('up', 23.22, .45))}
`);

// 06 — que participam na sua organização e no seu exercício
S(24.95, 'zoom', .5, 'navy', `
  ${T('que participam', 'left:0;right:0;top:70px;text-align:center;font-size:90px', 'w b9', A('up', 24.95, .4))}
  <div class="tile" style="left:110px;top:230px;width:830px;height:640px" ${A('right', 25.6, .5)}>${P('mesa', '25.5 28.5 1.03 1.12 0 0')}<div class="gb"></div>
    ${T('na organização', 'left:40px;bottom:40px;font-size:72px', 'w b9 sh', '')}
    ${T('membros de mesa, delegados', 'left:44px;bottom:130px;font-size:34px', 'w b7 sh', A('fade', 26.2, .4))}</div>
  <div class="tile" style="left:980px;top:230px;width:830px;height:640px" ${A('right', 26.9, .5)}>${P('voto', '26.8 28.5 1.03 1.12 0 0')}<div class="gb"></div>
    ${T('e no exercício', 'left:40px;bottom:40px;font-size:72px', 'w b9 sh', '')}
    ${T('votando, escolhendo', 'left:44px;bottom:130px;font-size:34px', 'w b7 sh', A('fade', 27.2, .4))}</div>
`);

// 07 — nos termos da Constituição e da Lei
S(28.25, 'push', .5, 'paper', `
  <div class="print" style="left:300px;top:170px;width:440px;transform:rotate(-3deg);padding:12px" ${A('drop', 28.4, .5)}><div class="ph" style="height:607px">${P('c92b', '28.3 31 1.0 1.06 0 0')}</div></div>
  ${T('nos termos da', 'left:880px;top:330px;font-size:60px', 'ik b6', A('up', 28.5, .4))}
  ${T('Constituição', 'left:870px;top:410px;font-size:130px', 'bl b9', A('up', 29.0, .4))}
  ${T('e da <span class="rd">Lei.</span>', 'left:870px;top:560px;font-size:130px', 'bl b9', A('up', 29.8, .4))}
  ${ICON(IC.scales, 1500, 560, 170, 29.9, 'b', .05, .35)}
`, [1, 1.05, 0, 0]);

// 08 — Em Cabo Verde, a abertura política  (CV map)
S(31.15, 'wipe', .65, 'navy', `
  <svg class="sv" viewBox="250 80 920 860" style="left:760px;top:60px;width:1000px;height:940px">${(window.CVMAP || []).map((p, i) => `<path d="${p.d}" fill="#fff" style="transform-box:fill-box;transform-origin:center" ${A('pop', (31.3 + i * .07).toFixed(2), .4)}/>`).join('')}</svg>
  ${T('CABO<br>VERDE', 'left:120px;top:300px;font-size:170px;line-height:.95', 'w b9 sh', A('up', 31.5, .45))}
  ${T('abertura política', 'left:126px;top:680px;font-size:58px', 'w b7', A('up', 32.4, .4))}
  <div class="bar" style="left:126px;top:760px;width:260px" ${A('grow', 32.6, .35)}></div>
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
  ${T('pluralistas', 'left:110px;bottom:100px;font-size:110px;color:#ff5a63', 'b9 sh', A('up', 36.3, .4))}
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
  ${T('A nossa Constituição estabelece:', 'left:120px;top:160px;font-size:72px', 'w b7', A('up', 47.8, .4))}
  ${T('A soberania', 'left:110px;top:330px;font-size:150px', 'w b9 sh', A('up', 49.8, .45))}
  ${T('pertence ao <span style="color:#ff5a63">povo.</span>', 'left:110px;top:500px;font-size:150px', 'w b9 sh', A('up', 50.25, .45))}
  ${ICON(IC.people, 1380, 330, 380, 50.3, '', .05, .4)}
  <div class="bar" style="left:116px;top:700px;width:420px" ${A('grow', 50.7, .4)}></div>
`, [1, 1.05, 0, 0]);

// 15 — o Estado está subordinado à Constituição e à Lei (hierarchy)
S(51.95, 'push', .5, 'paper', `
  ${T('Estabelece também que...', 'left:120px;top:90px;font-size:50px', 'ik b6', A('up', 51.95, .4))}
  <div class="card" style="left:510px;top:220px;width:900px;height:220px;background:var(--blue)" ${A('drop', 52.6, .45)}>
    ${ICON(IC.constit, 40, 30, 160, 52.7)}
    ${T('Constituição e Lei', 'left:220px;top:72px;font-size:70px', 'w b9', '')}</div>
  <svg class="sv" viewBox="0 0 100 140" style="left:910px;top:455px;width:100px;height:140px"><path d="M50 130 V10 M20 40 L50 10 L80 40" class="ln r" style="stroke-width:12" pathLength="1" ${A('draw', 53.8, .45)}/></svg>
  <div class="card" style="left:660px;top:610px;width:600px;height:200px" ${A('up', 53.2, .45)}>
    ${ICON(IC.palace, 40, 20, 160, 53.25, 'b', .05, .35)}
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
  ${PRIN.map((p, i) => `<div style="position:absolute;left:${300 + i * 230}px;top:600px;width:170px;height:170px;border-radius:50%;background:var(--blue)" ${A('pop', (63.5 + i * .08).toFixed(2), .4)}>${ICON(IC[p[0]], 25, 25, 120, 63.6 + i * .08, '', .03, .3)}</div>`).join('')}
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
    ${ICON(IC[ic], 230, 290, 500, t - .2, ln, .05, .4)}
    ${T(`0${i + 1}`, 'left:880px;top:330px;font-size:60px', 'rd b9', A('up', t, .35))}
    ${T(LBL[i], `left:880px;top:410px;font-size:${LSZ[i]}px`, `${tc} b9`, A('up', t + .05, .4))}
    <div class="bar" style="left:886px;top:${[700, 570, 570, 700, 740, 650][i]}px;width:220px" ${A('grow', t + .3, .4)}></div>
    ${T(PEX[i], `left:886px;top:${[740, 610, 610, 740, 780, 690][i]}px;font-size:46px`, `${nav ? 'w' : 'ik'} b6`, A('up', t + .2, .35))}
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
  ${ORG.map((o, i) => `<div style="position:absolute;left:${420 + i * 290}px;top:610px;width:210px;height:210px;border-radius:20px;background:rgba(255,255,255,.1)" ${A('pop', (84.1 + i * .08).toFixed(2), .4)}>${ICON(IC[o[1]], 25, 25, 160, 84.2 + i * .08, '', .03, .3)}</div>`).join('')}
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
// 25 — O sufrágio é universal, igual, direto, secreto e periódico — five cards that stay
const SUF = [['universal', 107.26, null, 'no país e na diáspora'], ['igual', 108.24, 'igual', 'uma pessoa, um voto'], ['direto', 109.48, 'direto', 'cada um vota por si'], ['secreto', 110.58, 'secreto', 'na cabine, sozinho'], ['periódico', 111.9, null, 'eleições regulares']];
function MAPMINI(t) {
  const Wd = window.WORLD, Pp = Wd.P; let o = `<path d="${Wd.land}" fill="#2a5aa5"/>`;
  ['Lisboa', 'Boston', 'Roterdão', 'Paris', 'Dakar'].forEach((c, i) => {
    const [x, y] = Pp[c], [cx, cy] = Pp.CV, mx = (x + cx) / 2, my = Math.min(y, cy) - 160;
    o += `<path d="M${cx} ${cy} Q${mx} ${my} ${x} ${y}" class="ln r" style="stroke-width:9" pathLength="1" ${A('draw', (t + .05 + i * .07).toFixed(2), .45)}/>`;
    o += `<circle cx="${x}" cy="${y}" r="16" fill="#fff"/>`;
  });
  o += `<circle cx="${Pp.CV[0]}" cy="${Pp.CV[1]}" r="22" fill="#E30613"/>`;
  return `<div style="position:absolute;inset:0;background:#0d2f66"><svg viewBox="540 290 760 500" preserveAspectRatio="xMidYMid meet" style="position:absolute;inset:0;width:100%;height:100%">${o}</svg></div>`;
}
S(106.15, 'wipe', .65, 'paper', `
  ${T('O sufrágio é', 'left:110px;top:80px;font-size:56px', 'ik b6', A('up', 106.15, .4))}
  ${T('SUFRÁGIO', 'left:104px;top:140px;font-size:120px', 'rd b9', A('slam', 106.58, .35))}
  ${SUF.map(([w, t, img, ex], i) => { const x = 95 + i * 355; return `<div class="tile" style="left:${x}px;top:330px;width:330px;height:600px;background:#fbfaf7" ${A('pop', (t - .1).toFixed(2), .45)}>
     <div style="position:absolute;left:0;top:0;width:330px;height:380px;overflow:hidden">${w === 'universal' ? MAPMINI(t) : img ? P(img, `${t} ${t + 6} 1.05 1.15 0 0`) : `<div style="position:absolute;inset:0;background:radial-gradient(120% 110% at 30% 25%,#2d63b5,#0d3068)"></div>${ICON(IC.cycle, 85, 30, 160, t + .05, '', .1, .35)}${['1991', '2001', '2011', '2021'].map((y, k) => T(y, `left:${40 + (k % 2) * 140}px;top:${215 + ((k / 2) | 0) * 70}px;font-size:48px`, 'w b9', A('pop', (t + .15 + k * .08).toFixed(2), .3))).join('')}`}</div>
     <div style="position:absolute;left:0;top:380px;width:330px;height:12px;background:${['#1f4f9d', '#E30613', '#1f4f9d', '#E30613', '#1f4f9d'][i]}"></div>
     ${T(w, 'left:28px;top:420px;font-size:58px', 'bl b9', '')}
     ${T(ex, 'left:30px;top:500px;width:280px;white-space:normal;font-size:30px;line-height:1.2', 'ik b7', '')}</div>`; }).join('')}
`);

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
      case 'xf': { const [x0, y0, s0, x1, y1, s1] = e.dataset.xf.split(' ').map(Number), k = eio(u);
        op = 1; tf = `translate(${x0 + (x1 - x0) * k}px,${y0 + (y1 - y0) * k}px) scale(${s0 + (s1 - s0) * k})`; break; }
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
const COLS = 6, GX = 2260, GY = 1420;
SC.forEach((p, i) => {
  const r = (i / COLS) | 0, c0 = i % COLS, c = r % 2 ? COLS - 1 - c0 : c0;
  p.x = c * GX + ((i * 37) % 7 - 3) * 18; p.y = r * GY + ((i * 53) % 5 - 2) * 22; p.r = [-1.2, .9, -.6, 1.3, -1, .5][i % 6];
  p.el.style.cssText = `left:${p.x - 960}px;top:${p.y - 540}px;transform:rotate(${p.r}deg)`;
});
// connecting strings between consecutive panels
(() => {
  let o = '';
  for (let i = 0; i < SC.length - 1; i++) { const A1 = SC[i], B1 = SC[i + 1]; const mx = (A1.x + B1.x) / 2, my = (A1.y + B1.y) / 2 + 160;
    o += `<path d="M${A1.x} ${A1.y} Q${mx} ${my} ${B1.x} ${B1.y}" fill="none" stroke="#1f4f9d" stroke-opacity=".35" stroke-width="7"/>`; }
  const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'strings');
  sv.setAttribute('style', 'position:absolute;left:0;top:0;width:10px;height:10px;overflow:visible'); sv.innerHTML = o; WL.insertBefore(sv, WL.firstChild);
})();
// camera keys
const CK = SC.map((p, i) => ({ t: p.t, x: p.x, y: p.y, r: p.r }));
function cam(t) {
  const PRE = .55, POST = .25;
  let i = 0; while (i < CK.length - 1 && t >= CK[i + 1].t + POST) i++;
  const P0 = CK[i], P1 = CK[i + 1];
  if (!P1) { const u = clamp((t - P0.t) / 5); return [P0.x, P0.y, 1 + .04 * u, P0.r]; }
  const M = PRE + POST, ms = P1.t - PRE;
  if (t < ms) { const u = clamp((t - P0.t) / Math.max(.5, ms - P0.t)); return [P0.x, P0.y, 1 + .035 * u, P0.r]; }
  const u = clamp((t - ms) / M), e = eio(u), d = Math.hypot(P1.x - P0.x, P1.y - P0.y);
  const K = .42 * clamp(d / 2300, .5, 1.1);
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
