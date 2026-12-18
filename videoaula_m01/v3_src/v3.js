// M01 Democracia v3 — one continuous camera over a world of real prints
const CV = window.CVMAP, WD = window.WORLD;
const W = document.getElementById('world');
const items = {};   // id -> {el, x, y, w, h, rot, inner}

// ---------- helpers ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eo = u => 1 - Math.pow(1 - u, 3);
const eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const back = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
function h(tag, attrs = {}, html = '') { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.innerHTML = html; return e; }

// ---------- item factory ----------
// kind: 'photo' (white-border print) | 'card' (paper) | 'navy' | 'portrait'
function add(id, kind, x, y, w, rot, inner, img) {
  const aspect = kind === 'portrait' ? 1100 / 1500 : 16 / 9;
  const iw = kind === 'portrait' ? 1100 : 1920, ih = kind === 'portrait' ? 1500 : 1080;
  const s = w / iw, hgt = w / aspect, b = kind === 'photo' || kind === 'portrait' ? w * .028 : 0;
  const el = h('div', { class: 'it ' + kind, id: 'it_' + id });
  el.style.cssText = `left:${x - w / 2 - b}px;top:${y - hgt / 2 - b}px;width:${w}px;height:${hgt}px;padding:${b}px;transform:rotate(${rot}deg)`;
  const inn = h('div', { class: 'in' });
  inn.style.cssText = `width:${iw}px;height:${ih}px;transform:scale(${s})`;
  if (img) { const im = h('img', { src: 'img/' + img + '.jpg', class: 'ph' }); inn.appendChild(im); }
  inn.insertAdjacentHTML('beforeend', inner || '');
  el.appendChild(inn); W.appendChild(el);
  items[id] = { el, x, y, w, h: hgt, rot, inner: inn, img: inn.querySelector('img.ph'), heroW: [] };
}

// ---------- WORLD LAYOUT ----------
const PW = 960;
const G = (cls = 'gb') => `<div class="grad ${cls}" data-a="fade TT 0.5"></div>`;
// Row A — viver em democracia
add('s1', 'photo', 0, 0, PW, -2, `
  <div class="grad gb" data-a="fade 1.0 .8"></div>
  <div class="t tl" style="left:110px;bottom:360px;font-size:84px;font-weight:600" data-a="up 1.25 .6">viver em</div>
  <div class="t tl hero" style="left:100px;bottom:120px;font-size:210px" data-a="slam 2.9 .35">Democracia?</div>`, 's1');
add('s2', 'photo', 1130, -70, PW, 1.6, `<div class="grad gb" data-a="fade 4.2 .4"></div>
  <div class="t tl hero" style="left:100px;bottom:110px;font-size:190px" data-a="slam 4.46 .3">escolher</div>`, 's2');
add('s3', 'photo', 2240, 50, PW, -1.2, `<div class="grad gb" data-a="fade 6.3 .4"></div>
  <div class="t tl hero" style="left:100px;bottom:110px;font-size:190px" data-a="slam 6.42 .3">expressar</div>`, 's3');
add('s4', 'photo', 3350, -40, PW, 2, `<div class="grad gb" data-a="fade 9.0 .4"></div>
  <div class="t tl hero" style="left:100px;bottom:110px;font-size:190px" data-a="slam 9.14 .3">participar</div>`, 's4');
// Poder do povo — archive
add('punhos', 'photo', 4720, 170, 900, -1.6, `<div class="dim" data-a="fade 17.0 .6"></div>
  <div class="t serif" style="left:0;right:0;top:150px;text-align:center;font-size:92px;color:#f3e6c8" data-a="type 17.4 .7">δημοκρατία</div>
  <div class="t hero" style="left:0;right:0;top:330px;text-align:center;font-size:250px" data-a="slam 18.58 .3">PODER</div>
  <div class="t" style="left:0;right:0;top:610px;text-align:center;font-size:90px;font-weight:600" data-a="up 19.4 .35">do</div>
  <div class="t hero red" style="left:0;right:0;top:700px;text-align:center;font-size:250px" data-a="slam 19.72 .3">POVO</div>
  <div class="cap" data-a="fade 16.6 .6">Arquivo 1990/91</div>`, 'a_punhos');
add('s6', 'photo', 5900, 0, PW, 1.1, `<div class="grad gt" data-a="fade 22.3 .5"></div>
  <div class="t" style="left:110px;top:110px;font-size:96px;font-weight:700" data-a="up 22.6 .5">O poder político</div>
  <div class="t hero" style="left:100px;top:230px;font-size:132px;line-height:1.02" data-a="up 23.22 .55">tem origem<br>nos cidadãos.</div>`, 's6');
// Row B — história
add('map', 'navy', 6100, 1450, PW, -1, `<svg id="cvmap" viewBox="0 0 1400 1000" style="position:absolute;left:520px;top:40px;width:1400px;height:1000px"></svg>
  <div class="t hero" style="left:110px;top:120px;font-size:150px;line-height:1" data-a="up 31.5 .5">Cabo<br>Verde</div>`);
add('bebe', 'photo', 4950, 1560, 900, 2, `<div class="grad gb" data-a="fade 33.3 .5"></div>
  <div class="t hero" style="right:120px;bottom:90px;font-size:300px" data-a="slam 33.6 .3">1990</div>
  <div class="cap" data-a="fade 32.6 .6">Arquivo 1990/91</div>`, 'a_bebe');
add('praca', 'photo', 3800, 1420, 900, -1.5, `<div class="grad gb" data-a="fade 35.5 .5"></div>
  <div class="t hero" style="left:100px;bottom:110px;font-size:118px;line-height:1.02" data-a="up 35.84 .55">Primeiras eleições<br>pluralistas.</div>
  <div class="cap" data-a="fade 35.0 .6">Arquivo 1990/91</div>`, 'a_praca');
add('voz', 'card', 2680, 1540, PW, 1, `<img src="img/voz.jpg" style="position:absolute;left:110px;top:120px;width:1700px;opacity:.92;mix-blend-mode:multiply" data-a="drop 37.1 .5">
  <div class="t ink" style="left:0;right:0;top:470px;text-align:center;font-size:96px;font-weight:700" data-a="up 37.35 .4">13 de janeiro de</div>
  <div class="t ink hero" style="left:0;right:0;top:560px;text-align:center;font-size:330px;color:#134A8E" data-a="slam 37.5 .3">1991</div>
  <svg class="sv" viewBox="0 0 1920 1080"><path d="M620 960 C 900 935, 1100 945, 1310 958" pathLength="1" class="ln red" data-a="draw 38.3 .6"/></svg>`);
add('sessao', 'photo', 1560, 1450, PW, -2, `<div class="grad gb" data-a="fade 39.4 .5"></div>
  <div class="t hero" style="left:100px;bottom:110px;font-size:150px" data-a="up 39.6 .5">Uma nova etapa.</div>
  <div class="cap" data-a="fade 39.2 .6">Assembleia Nacional, 1991</div>`, 'a_sessao');
add('const', 'portrait', 480, 1560, 520, 1.8, `<div class="stamp" style="left:120px;top:960px;font-size:78px" data-a="stamp 45.5 .35">Estado de Direito<br>Democrático</div>`, 'const');
// Row C — princípios
add('doc', 'card', 520, 2980, PW, -1, `
  <div class="t ink" style="left:150px;top:110px;font-size:40px;letter-spacing:.35em;color:#E20613;font-weight:800">CONSTITUIÇÃO</div>
  <div class="gl" style="top:190px;width:1300px"></div><div class="gl" style="top:225px;width:1000px"></div>
  <div class="t ink hero dimq" style="left:150px;top:300px;font-size:118px;line-height:1.05;color:#134A8E" data-a="type 49.7 1.2" data-o="52.9:.35:.5">A soberania pertence ao povo.</div>
  <svg class="sv" viewBox="0 0 1920 1080"><path d="M150 560 C 600 545, 1100 552, 1640 548" pathLength="1" class="ln red" data-a="draw 50.95 .5" data-o="52.9:.35:.5"/></svg>
  <div class="t ink hero" style="left:150px;top:650px;font-size:96px;line-height:1.08;color:#0d2346" data-a="type 53.1 2.4">O Estado está subordinado<br>à Constituição e à Lei.</div>
  <div class="gl" style="top:960px;width:1200px"></div><div class="gl" style="top:995px;width:800px"></div>`);
add('plen', 'photo', 1700, 2860, PW, 1.2, `<div class="redov"></div>
  <div class="t hero" style="left:0;right:0;top:250px;text-align:center;font-size:270px" data-a="slam 57.98 .3">Ninguém</div>
  <div class="t" style="left:0;right:0;top:560px;text-align:center;font-size:130px;font-weight:800" data-a="up 58.4 .45">está acima da lei.</div>
  <svg class="sv" viewBox="0 0 1920 1080"><path d="M560 735 C 900 720, 1150 728, 1380 732" pathLength="1" class="ln white" data-a="draw 59.3 .5"/></svg>`, 'plen');
const PR = [['dig', 'Dignidade humana', 65.56, 'dig'], ['lib', 'Liberdade', 67.14, 'lib'], ['igu', 'Igualdade', 68.32, 'igu'], ['plu', 'Pluralismo político', 69.70, 'plu']];
PR.forEach(([id, lab, t, img], i) => add(id, 'photo', 2950 + i * 1060, 2900 + (i % 2 ? -50 : 30), PW, [-1.5, 1.2, -0.8, 1.6][i],
  `<div class="band" data-a="wipe ${t} .45"><span>${lab}</span></div>`, img));
add('sep', 'navy', 7190, 2880, PW, -1.2, `<svg class="sv" viewBox="0 0 1920 1080">
   <rect x="250" y="330" width="380" height="380" rx="30" class="ln w6" pathLength="1" data-a="draw 71.62 .5"/>
   <rect x="770" y="330" width="380" height="380" rx="30" class="ln w6" pathLength="1" data-a="draw 71.85 .5"/>
   <rect x="1290" y="330" width="380" height="380" rx="30" class="ln w6" pathLength="1" data-a="draw 72.1 .5"/>
   <path d="M630 520 H770 M1150 520 H1290" class="ln red w6" pathLength="1" data-a="draw 72.48 .45"/></svg>
  <div class="t hero" style="left:0;right:0;top:770px;text-align:center;font-size:88px;line-height:1.05" data-a="up 71.62 .5">Separação e interdependência<br>dos poderes</div>`);
add('ind', 'photo', 8250, 2930, PW, 1.4, `<div class="band" data-a="wipe 74.6 .45"><span>Independência dos tribunais</span></div>`, 'trib');
// Row D — órgãos
add('org', 'navy', 7350, 3480, PW, 1, `<div class="t hero" style="left:0;right:0;top:330px;text-align:center;font-size:170px;line-height:1" data-a="up 84.1 .5">Órgãos de<br>soberania</div>`);
const OG = [['pr', 'Presidente da República', 85.66, 6820, 4130], ['an', 'Assembleia Nacional', 87.46, 7880, 4130], ['gov', 'Governo', 89.24, 6820, 4740], ['trb', 'Tribunais', 90.6, 7880, 4740]];
OG.forEach(([id, lab, t, x, y], i) => add(id, 'photo', x, y, 1000, 0, `<div class="band" data-a="wipe ${t} .4"><span>${lab}</span></div>
   <svg class="sv" viewBox="0 0 1920 1080"><rect x="14" y="14" width="1892" height="1052" class="ln red w14" pathLength="1" data-a="draw ${94.6 + i * .18} .7"/></svg>`, id === 'trb' ? 'trib' : id));
add('urna', 'photo', 5420, 4420, PW, -1.3, `<div class="grad gb" data-a="fade 97.6 .5"></div>
  <div class="t hero" style="left:100px;bottom:110px;font-size:230px" data-a="slam 97.94 .3">Eleições</div>`, 'urna');
add('ink', 'photo', 4300, 4330, PW, 1.6, ``, 'ink');
add('suf', 'navy', 3050, 4460, PW, -1, `
  <div class="t hero" style="left:120px;top:110px;font-size:150px" data-a="up 106.58 .45">Sufrágio</div>
  <div id="chk" style="position:absolute;left:130px;top:330px"></div>
  <div class="panel" style="position:absolute;left:900px;top:120px;width:900px;height:840px;border-radius:24px;overflow:hidden;background:#0b1f3f" data-a="fade 106.9 .5">
    <svg id="dias" viewBox="440 190 1010 940" preserveAspectRatio="xMidYMid meet" style="position:absolute;inset:0;width:100%;height:100%"></svg>
    <img src="img/cab.jpg" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" data-a="fade 110.4 .4" data-o="111.75:0:.4">
    <div style="position:absolute;inset:0;background:#0b1f3f" data-a="fade 111.75 .35"></div><svg viewBox="0 0 900 840" style="position:absolute;inset:0"><g data-a="fade 111.85 .3">
      <path d="M450 190 A230 230 0 1 1 222 450" class="ln w14" pathLength="1" data-a="draw 111.9 .7"/>
      <path d="M168 452 L222 372 L276 452" class="ln w14" data-a="fade 112.5 .2"/>
      </g></svg>
  </div>`);
// Row E — participação
const PT = [['p1', 'Participar', 116.64], ['p2', 'Respeitar', 118.28], ['p3', 'Conhecer', 120.06], ['p4', 'Acompanhar', 121.8]];
PT.forEach(([id, lab, t], i) => add(id, 'photo', 1500 + i * 1080, 6000 + (i % 2 ? -60 : 30), PW, [1.4, -1.2, 1.8, -1][i],
  `<div class="band blue" data-a="wipe ${t} .45"><span>${lab}</span></div>`, id));
add('fin', 'photo', 5900, 6020, PW, 1.2, ``, 'fin');
add('end', 'navy', 7300, 6100, PW, 0, `
  <div class="t hero" style="left:0;right:0;top:170px;text-align:center;font-size:150px" data-a="up 134.02 .45">Conheça.</div>
  <div class="t hero" style="left:0;right:0;top:340px;text-align:center;font-size:150px" data-a="up 135.36 .45">Compreenda.</div>
  <div class="t hero red2" style="left:0;right:0;top:510px;text-align:center;font-size:150px" data-a="slam 136.7 .3">Participe.</div>
  <img src="img/logo_w.png" style="position:absolute;left:50%;top:800px;width:560px" data-tf="translateX(-50%)" data-a="fade 137.3 .7">`);

// ---------- generated graphics ----------
(function cvmap() {
  const s = document.getElementById('cvmap');
  s.innerHTML = CV.map((p, i) => `<path d="${p.d}" fill="#fff" data-tf="" style="transform-box:fill-box;transform-origin:center" data-a="pop ${(31.6 + i * .08).toFixed(2)} .4"/>`).join('');
})();
(function dias() {
  const s = document.getElementById('dias'), P = WD.P;
  let o = `<path d="${WD.land}" fill="#1d3f73"/>`;
  const cities = ['Lisboa', 'Boston', 'Roterdão', 'Paris', 'Dakar'];
  cities.forEach((c, i) => {
    const [x, y] = P[c], [cx, cy] = P.CV, mx = (x + cx) / 2, my = Math.min(y, cy) - 160;
    o += `<path d="M${cx} ${cy} Q${mx} ${my} ${x} ${y}" class="ln red w6" fill="none" pathLength="1" data-a="draw ${(107.3 + i * .12).toFixed(2)} .7"/>`;
    o += `<circle cx="${x}" cy="${y}" r="16" fill="#fff" style="transform-box:fill-box;transform-origin:center" data-a="pop ${(107.8 + i * .12).toFixed(2)} .3"/>`;
    const L = { Lisboa: [26, 22, 'start'], Boston: [-10, -34, 'start'], 'Roterdão': [-26, -24, 'end'], Paris: [28, 40, 'start'], Dakar: [26, 62, 'start'] }[c];
    o += `<text x="${x + L[0]}" y="${y + L[1]}" text-anchor="${L[2]}" font-family="Raleway" font-weight="800" font-size="58" fill="#fff" data-a="fade ${(107.9 + i * .12).toFixed(2)} .3">${c}</text>`;
  });
  o += `<circle cx="${P.CV[0]}" cy="${P.CV[1]}" r="20" fill="#E20613" style="transform-box:fill-box;transform-origin:center" data-a="pop 107.26 .3"/>`;
  s.innerHTML = o;
})();
(function chk() {
  const L = [['universal', 107.26], ['igual', 108.24], ['direto', 109.48], ['secreto', 110.58], ['periódico', 111.9]];
  document.getElementById('chk').innerHTML = L.map(([w, t], i) => `<div class="ck" style="top:${i * 128}px" data-a="up ${t - .05} .35">
     <svg viewBox="0 0 80 80"><rect x="4" y="4" width="72" height="72" rx="14" fill="none" stroke="#fff" stroke-width="6"/>
     <path d="M18 42 L34 58 L62 22" class="ln red w10" pathLength="1" data-a="draw ${t + .12} .3"/></svg><span>${w}</span></div>`).join('');
})();

// ---------- SHOTS (camera) ----------
// [arrive, leave, target, fillArrive, fillLeave, dxLeave, dyLeave]
// target: item id, or {x,y,w,r} explicit frame (w = world width seen)
const F = (ids, pad = 1.12) => { // frame several items
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  ids.forEach(i => { const it = items[i]; x0 = Math.min(x0, it.x - it.w / 2); x1 = Math.max(x1, it.x + it.w / 2); y0 = Math.min(y0, it.y - it.h / 2); y1 = Math.max(y1, it.y + it.h / 2); });
  const w = Math.max(x1 - x0, (y1 - y0) * 16 / 9) * pad; return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w, r: 0, ids };
};
const SH = [
  [0.0, 3.55, 's1', .90, 1.03], [4.15, 6.0, 's2', 1.01, 1.05], [6.3, 8.8, 's3', 1.01, 1.06], [9.05, 11.2, 's4', 1.01, 1.05],
  [12.0, 15.5, F(['s1', 's2', 's3', 's4'], 1.08), 1, 1.04],
  [16.4, 20.6, 'punhos', .93, .99], [21.3, 30.3, 's6', 1.01, 1.12],
  [31.0, 32.2, 'map', 1.01, 1.04], [32.65, 34.5, 'bebe', .94, .99], [35.0, 36.7, 'praca', .94, .99],
  [37.15, 38.95, 'voz', 1.01, 1.05], [39.45, 41.9, 'sessao', 1.0, 1.05],
  [42.35, 47.3, 'const', .62, .7],
  [47.75, 56.3, 'doc', 1.0, 1.06], [56.65, 62.25, 'plen', 1.01, 1.07],
  [63.1, 64.9, F(['dig', 'lib', 'igu', 'plu', 'sep', 'ind'], 1.05), 1, 1.03],
  [65.35, 66.5, 'dig', .86, .9], [67.0, 67.8, 'lib', .86, .9], [68.2, 69.1, 'igu', .86, .9], [69.6, 70.9, 'plu', .86, .9],
  [71.45, 73.9, 'sep', .95, 1.0], [74.4, 76.0, 'ind', .9, .95],
  [76.7, 82.0, F(['dig', 'lib', 'igu', 'plu', 'sep', 'ind'], 1.05), 1, 1.05],
  [83.2, 85.0, 'org', 1.0, 1.04],
  [85.6, 86.8, 'pr', .82, .86], [87.3, 88.6, 'an', .82, .86], [89.05, 90.0, 'gov', .82, .86], [90.45, 91.3, 'trb', .82, .86],
  [91.85, 96.9, F(['pr', 'an', 'gov', 'trb'], 1.1), 1, 1.04],
  [97.6, 101.9, 'urna', 1.01, 1.08], [102.3, 105.7, 'ink', 1.01, 1.08], [106.05, 112.9, 'suf', 1.0, 1.06],
  [113.6, 115.6, F(['urna', 'ink', 'suf', 'pr', 'an', 'gov', 'trb', 'org'], 1.05), 1, 1.04],
  [116.5, 117.7, 'p1', .9, .94], [118.15, 119.5, 'p2', .9, .94], [119.95, 121.25, 'p3', .9, .94], [121.7, 123.3, 'p4', .9, .94],
  [123.8, 126.0, F(['p1', 'p2', 'p3', 'p4'], 1.06), 1, 1.03],
  [126.5, 129.9, 'fin', 1.01, 1.08],
  [131.0, 133.2, { all: 1 }, 1, 1.06],
  [134.0, 139.2, 'end', 1.0, 1.06],
];
const ALL = (() => { const ids = Object.keys(items).filter(i => i !== 'end'); return F(ids, 1.04); })();
function frameOf(tg) { if (typeof tg === 'string') { const it = items[tg]; return { x: it.x, y: it.y, w: it.w, r: it.rot, ids: [tg] }; } if (tg.all) return ALL; return tg; }
// build keys
const K = [];
SH.forEach(([a, l, tg, fa, fl, dx = 0, dy = 0], i) => {
  const f = frameOf(tg), z0 = 1920 / f.w * fa, z1 = 1920 / f.w * fl;
  const nx = SH[i + 1] ? frameOf(SH[i + 1][2]) : f;
  // drift slightly toward next target during the hold
  const vx = (nx.x - f.x), vy = (nx.y - f.y), vl = Math.hypot(vx, vy) || 1, dr = 14 / z1;
  K.push([a, f.x, f.y, Math.log(z0), -f.r]);
  K.push([l, f.x + vx / vl * dr + dx, f.y + vy / vl * dr + dy, Math.log(z1), -f.r]);
  f.ids.forEach(id => items[id].heroW.push([a - .45, (SH[i + 1] ? SH[i + 1][0] : 999) - .45]));
});
// monotone cubic (Fritsch–Carlson) per channel
const T = K.map(k => k[0]);
const SL = [1, 2, 3, 4].map(c => {
  const y = K.map(k => k[c]), n = y.length, d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (T[i + 1] - T[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (d[i - 1] + d[i]) / ((2 * (T[i + 1] - T[i]) + (T[i] - T[i - 1])) / (T[i + 1] - T[i - 1]) * 0 + (1 / d[i - 1] + 1 / d[i]) * 1.5);
  for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) m[i] = 2 / (1 / d[i - 1] + 1 / d[i]); // harmonic mean
  // moves are fast, holds slow -> also zero slope at boundaries of long moves to avoid overshoot
  return { y, m };
});
function camAt(t) {
  let i = 0; while (i < T.length - 2 && t > T[i + 1]) i++;
  const t0 = T[i], t1 = T[i + 1], hh = t1 - t0, u = clamp((t - t0) / hh);
  const isMove = i % 2 === 1; // odd segment = between leave and next arrive
  return SL.map(({ y, m }) => {
    if (isMove) { // eased move: smooth S curve, but carry hold velocities in/out
      const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
      const v0 = (y[i] - y[i - 1]) / (T[i] - T[i - 1] || 1), v1 = y[i + 2] !== undefined ? (y[i + 2] - y[i + 1]) / (T[i + 2] - T[i + 1]) : 0;
      return h00 * y[i] + h10 * hh * v0 + h01 * y[i + 1] + h11 * hh * v1;
    }
    // hold: gentle ease (in from move velocity handled by move), linear-ish drift
    const e = u;
    return y[i] + (y[i + 1] - y[i]) * e;
  });
}

// ---------- animation engine ----------
const AN = [...document.querySelectorAll('[data-a]')].map(e => {
  const [ty, t0, d] = e.dataset.a.split(' '); const o = { e, ty, t0: +t0, d: +d, tf: e.dataset.tf || '' };
  if (ty === 'type') { const txt = e.innerHTML; e.innerHTML = txt.split(/(<br>)/).map(p => p === '<br>' ? p : [...p].map(c => `<span class="ch">${c}</span>`).join('')).join(''); o.ch = [...e.querySelectorAll('.ch')]; }
  if (e.dataset.o) o.out = e.dataset.o.split(',').map(s => s.split(':').map(Number));
  return o;
});
function anim(t) {
  for (const a of AN) {
    const u = clamp((t - a.t0) / a.d), e = a.e; let op = 1, tf = '';
    switch (a.ty) {
      case 'fade': op = eo(u); break;
      case 'up': op = eo(clamp(u * 1.4)); tf = `translateY(${(1 - eo(u)) * 60}px)`; break;
      case 'slam': op = clamp(u * 3); tf = `scale(${1 + (1 - back(u)) * .6})`; break;
      case 'stamp': op = clamp(u * 3); tf = `rotate(-6deg) scale(${1 + (1 - eo(u)) * 1.2})`; break;
      case 'pop': op = clamp(u * 2); tf = `scale(${back(u)})`; break;
      case 'drop': op = eo(clamp(u * 1.5)); tf = `translateY(${(1 - eo(u)) * -90}px)`; break;
      case 'wipe': op = 1; e.style.clipPath = `inset(0 ${(1 - eio(u)) * 100}% 0 0)`; break;
      case 'draw': op = u > 0 ? 1 : 0; e.style.strokeDasharray = '1 1'; e.style.strokeDashoffset = 1 - eio(u); break;
      case 'type': { op = 1; const n = Math.floor(u * a.ch.length + (u > 0 ? 1 : 0)); a.ch.forEach((c, k) => c.style.opacity = k < n ? 1 : 0); break; }
    }
    if (a.out) for (const [ot, ov, od] of a.out) { const w = clamp((t - ot) / od); op *= 1 - (1 - ov) * eio(w); }
    e.style.opacity = op;
    if (a.ty !== 'wipe' && a.ty !== 'draw' && a.ty !== 'type') e.style.transform = (a.tf + ' ' + tf).trim();
  }
}
// hero dimming + Ken Burns
function heroes(t) {
  for (const id in items) {
    const it = items[id]; let v = 0;
    for (const [a, b] of it.heroW) v = Math.max(v, clamp((t - a) / .45) * clamp((b - t) / .45 + 1));
    v = clamp(v);
    it.el.style.filter = `brightness(${.42 + .58 * v}) saturate(${.55 + .45 * v})`;
    if (it.img) { const w = it.heroW[0]; const k = w ? clamp((t - w[0]) / Math.max(4, w[1] - w[0])) : 0; it.img.style.transform = `scale(${1.02 + .07 * k}) translate(${(k - .5) * -12}px,${(k - .5) * -6}px)`; }
  }
}
// ---------- grain ----------
const gc = document.createElement('canvas'); gc.width = gc.height = 256; const gx = gc.getContext('2d'), gd = gx.createImageData(256, 256);
for (let i = 0; i < gd.data.length; i += 4) { const v = Math.random() * 255; gd.data[i] = gd.data[i + 1] = gd.data[i + 2] = v; gd.data[i + 3] = 255; }
gx.putImageData(gd, 0, 0); const GR = document.getElementById('grain'); GR.style.backgroundImage = `url(${gc.toDataURL()})`;
const FIN = document.getElementById('finhud');

window.seek = function (t) {
  anim(t); heroes(t);
  let [x, y, lz, r] = camAt(t); let z = Math.exp(lz);
  // handheld
  const hx = (Math.sin(t * 1.3) * 3 + Math.sin(t * 2.7 + 1) * 1.6 + Math.sin(t * .55 + 2) * 2.4) / z;
  const hy = (Math.sin(t * 1.1 + 3) * 2.6 + Math.sin(t * 2.3) * 1.3 + Math.sin(t * .47) * 2) / z;
  const hr = Math.sin(t * .9 + 1) * .1 + Math.sin(t * 1.7) * .05;
  W.style.transform = `translate(960px,540px) rotate(${r + hr}deg) scale(${z}) translate(${-(x + hx)}px,${-(y + hy)}px)`;
  GR.style.backgroundPosition = `${(t * 997) % 256 | 0}px ${(t * 613) % 256 | 0}px`;
  // final line HUD (over the whole-world pull back)
  const a1 = clamp((t - 131.82) / .45), a2 = clamp((t - 132.66) / .3), out = 1 - clamp((t - 133.45) / .45);
  FIN.style.opacity = Math.max(a1, 0) * out;
  FIN.children[0].style.transform = `translateY(${(1 - eo(a1)) * 50}px)`;
  FIN.children[1].style.opacity = clamp(a2 * 3); FIN.children[1].style.transform = `scale(${1 + (1 - back(a2)) * .6})`;
  document.getElementById('veil').style.opacity = .55 * Math.max(a1, 0) * out;
};
window.camAt = camAt;
const q = new URLSearchParams(location.search); seek(+(q.get('t') || 0));
