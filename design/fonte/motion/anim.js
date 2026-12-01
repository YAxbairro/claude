// Conecta Diáspora 2027 — motion "Destino: Praia" (15 s, 1080x1920, 30 fps)
// Uso: node anim.js <pasta_frames> [frameInicial] [frameFinal] [passo]
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const Lb = require('./lib.js');
const { N, B2, MB, SKY, L, CR, W, MUTED, BOARD, FL, FLT, SPLIT, DARK, esc, rect, disc, band, T, A, logo, qr, constellation, pass, ROWS } = Lb;
const uid = Lb.uid;
const FPS = 30, DUR = 15, NF = FPS * DUR;

// ---------- tempo ----------
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const pr = (t, a, b) => cl((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const eo = x => 1 - Math.pow(1 - x, 3), ei = x => x * x * x, eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eo5 = x => 1 - Math.pow(1 - x, 5), eiq = x => x * x;
const back = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const rnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const AL = 'ABCDEFGHIJKLMNOPRSTUVZ';
const rch = s => AL[Math.floor(rnd(s) * AL.length)];

// ---------- placa animada ----------
const FD = 0.1; // duração de uma viragem
function flapDraw(x, y, w, h, oldc, newc, p, o = {}) {
  const fs = o.fs || h * 0.72, col = o.col || CR, mid = y + h / 2, r = Math.min(w, h) * 0.08, id = 'q' + uid();
  const letter = c => (c && c !== ' ') ? (o.glyph && c === 'O' ? o.glyph : `<text x="${x + w / 2}" y="${mid + fs * 0.43}" font-family="Anton" font-size="${fs}" fill="${col}" text-anchor="middle">${esc(c)}</text>`) : '';
  const top = s => `<g clip-path="url(#t${id})">${s}</g>`, bot = s => `<g clip-path="url(#b${id})">${s}</g>`;
  let s = `<defs><clipPath id="t${id}"><rect x="${x}" y="${y}" width="${w}" height="${h / 2}"/></clipPath><clipPath id="b${id}"><rect x="${x}" y="${mid}" width="${w}" height="${h / 2}"/></clipPath></defs>`;
  s += rect(x, y, w, h, o.bg || FL, r) + rect(x, y, w, h / 2, o.bgt || FLT, r);
  if (p >= 1 || oldc === newc) s += letter(newc);
  else {
    s += top(letter(newc)) + bot(letter(oldc));
    if (p < .5) { const k = Math.cos(p * Math.PI); s += `<g transform="translate(0 ${mid}) scale(1 ${k.toFixed(3)}) translate(0 ${-mid})">${rect(x, y, w, h / 2, '#1A45A8', r)}${top(letter(oldc))}${rect(x, y, w, h / 2, '#000', r, `opacity="${((1 - k) * .45).toFixed(2)}"`)}</g>`; }
    else { const k = -Math.cos(p * Math.PI); s += `<g transform="translate(0 ${mid}) scale(1 ${k.toFixed(3)}) translate(0 ${-mid})">${rect(x, mid, w, h / 2, FL, r)}${bot(letter(newc))}${rect(x, mid, w, h / 2, '#000', r, `opacity="${((1 - k) * .35).toFixed(2)}"`)}</g>`; }
  }
  s += rect(x, mid - Math.max(1.2, h * .012), w, Math.max(2.4, h * .024), SPLIT) + rect(x - 2, mid - h * .05, 5, h * .1, '#4A6BB8', 2) + rect(x + w - 3, mid - h * .05, 5, h * .1, '#4A6BB8', 2);
  return s;
}
// seq: [[tempo, letra], ...]
function cell(x, y, w, h, seq, t, o = {}) {
  let i = -1; for (let k = 0; k < seq.length; k++) if (seq[k][0] <= t) i = k;
  const init = o.init ?? ' ';
  const cur = i >= 0 ? seq[i][1] : init, prev = i > 0 ? seq[i - 1][1] : init;
  const p = i >= 0 ? (t - seq[i][0]) / FD : 1;
  return flapDraw(x, y, w, h, prev, cur, Math.min(1, p), o);
}
// sequência: de "from" a "to" no instante t0, com n letras intermédias
function seqTo(t0, ch, n, seed) { const s = []; for (let k = 0; k < n; k++) s.push([t0 + k * FD, rch(seed + k * 7.3)]); s.push([t0 + n * FD, ch]); return s; }

// ---------- sequências pré-calculadas ----------
const DEST = ROWS.map((_, i) => [...'PRAIA'].map((c, j) => {
  const cs = 1.0 + i * .07 + j * .025, ts = 3.0 + i * .26 + j * .05, s = [];
  let k = 0; for (let tt = cs; tt < ts - .02; tt += FD * (1 + (rnd(i * 31 + j * 7 + k) > .7 ? 1 : 0)), k++) s.push([tt, rch(i * 100 + j * 10 + k)]);
  s.push([ts, c]); return { s, ts };
}));
const CLOCK = ['0', '9', '4', '0'].map((c, j) => { const s = seqTo(.85 + j * .04, c, 2, 900 + j * 5); if (j === 3) s.push([4.0, '1']); return s; });
const CON = [...'CONECTA'].map((c, j) => seqTo(4.55 + j * .045, c, 3, 500 + j * 9));
const PORTAW = ['INVESTIMENTO', 'EMPREENDEDORISMO', 'NETWORKING'], PORTAT = [9.5, 10.3, 11.1];
const PORTA = [...Array(16)].map((_, j) => { let s = []; PORTAW.forEach((wd, w) => { const c = wd[j] || ' '; s = s.concat(seqTo(PORTAT[w] + j * .022, c, 2, 300 + w * 50 + j)); }); return s; });
const DATE = [...'4 JAN 2027'].map((c, j) => seqTo(13.6 + j * .035, c, 3, 700 + j * 3));

// ---------- texto que sobe por linha ----------
function lineRise(x, y, parts, size, t, t0, t1, o = {}) {
  const pin = eo5(pr(t, t0, t0 + .32)), pout = ei(pr(t, t1 - .18, t1));
  if (pin <= 0 || pout >= 1) return '';
  const id = 'r' + uid(), h = size * 1.15;
  const dy = (1 - pin) * h * .9 - pout * h * .9;
  return `<defs><clipPath id="${id}"><rect x="0" y="${y - size * .95}" width="1080" height="${h}"/></clipPath></defs><g clip-path="url(#${id})"><text x="${x}" y="${y + dy}" font-family="Anton" font-size="${size}" text-anchor="${o.anchor || 'middle'}" letter-spacing="${o.ls || 0}">${parts.map(([s, c]) => `<tspan fill="${c}">${esc(s)}</tspan>`).join('')}</text></g>`;
}

// ---------- painel ----------
const OW = { x: 90 + 130 + 60, y: 1520 + 85 }; // centro do "O" de CONECTA (mundo)
const OG = { w: 36.4, h: 91.5, sw: 15.5 };
function boardScene(t, oGlyph = true) {
  let s = '';
  const hin = eo(pr(t, .75, 1.05));
  s += `<g opacity="${hin}" transform="translate(0 ${(1 - hin) * 30})">` + A(70, 235, 'PARTIDAS', 110, CR) + T(72, 285, 'DEPARTURES · DÉPARTS', { size: 28, weight: 700, color: SKY, ls: 6 }) + T(1010, 285, 'HORA DE PRAIA', { size: 22, weight: 700, color: SKY, ls: 4, anchor: 'end' }) + '</g>';
  CLOCK.forEach((sq, j) => s += cell(782 + j * 58 + (j > 1 ? 22 : 0), 150, 52, 80, sq, t));
  s += A(905, 207, ':', 50, CR, { anchor: 'middle', op: hin });
  s += T(70, 372, 'HORA · VOO · ORIGEM', { size: 22, weight: 700, color: MB, ls: 5, op: hin }) + T(1010, 372, 'DESTINO', { size: 22, weight: 700, color: MB, ls: 5, anchor: 'end', op: hin });
  ROWS.forEach(([hr, v, city], i) => {
    const y = 395 + i * 175, rin = eo(pr(t, .85 + i * .06, 1.15 + i * .06));
    s += rect(40, y + 172, 1000 * eo(pr(t, .8 + i * .05, 1.3 + i * .05)), 2, B2);
    s += `<g opacity="${rin}" transform="translate(${(1 - rin) * -40} 0)">` + T(70, y + 50, `${hr} · ${v}`, { size: 30, weight: 600, color: SKY }) + A(70, y + 124, city, 64, CR) + '</g>';
    const done = DEST[i][4].ts + .12, pp = pr(t, done, done + .25);
    if (pp > 0) { const sc = back(pp); s += `<g transform="translate(151 ${y + 152}) scale(${sc.toFixed(3)}) translate(-151 ${-(y + 152)})">` + rect(70, y + 136, 162, 32, L, 16) + T(151, y + 160, 'EMBARQUE', { size: 20, weight: 800, color: N, anchor: 'middle', ls: 2 }) + '</g>'; }
    else s += T(70, y + 160, 'A AGUARDAR', { size: 20, weight: 700, color: MUTED, ls: 3, op: .45 * rin });
    DEST[i].forEach((d, j) => s += cell(548 + j * 94, y + 25, 86, 122, d.s, t));
  });
  s += rect(0, 1468, 1080, 452, BOARD);
  s += lineRise(540, 1600, [['SOMOS ', CR], ['1,5 MILHÕES', L]], 76, t, 1.05, 2.85) + lineRise(540, 1690, [['LÁ FORA.', CR]], 76, t, 1.15, 2.9);
  s += lineRise(540, 1600, [['EM JANEIRO, O DESTINO', CR]], 76, t, 3.05, 4.45) + lineRise(540, 1690, [['É ', CR], ['UM SÓ.', L]], 76, t, 3.15, 4.5);
  if (t > 4.5) {
    s += T(540, 1495, 'EMBARQUE IMEDIATO', { size: 26, weight: 800, color: L, ls: 10, anchor: 'middle', op: eo(pr(t, 4.5, 4.7)) });
    CON.forEach((sq, j) => s += cell(90 + j * 130, 1520, 120, 170, sq, t, j === 1 && oGlyph ? { glyph: oShape(OW.x, OW.y, OG.w, OG.h, OG.sw) } : (j === 1 ? { glyph: ' ' } : {})));
  }
  return s;
}
const oShape = (cx, cy, w, h, sw, op = 1) => `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="none" stroke="${CR}" stroke-width="${sw}" opacity="${op}"/>`;

// ---------- símbolo animado (mesma geometria do logo) ----------
const SY = { cx: 540, cy: 860, r: 240, sw: 80 };
const SYd = SY.r * 1.18, SYax = SY.cx - SYd / 2, SYbx = SY.cx + SYd / 2, SYh = Math.sqrt(SY.r ** 2 - (SYd / 2) ** 2), SYth = Math.atan2(SYh, SYd / 2) * 180 / Math.PI;
function arcP(x, cy, r, s0, span) { span = Math.min(span, 359.9); const a0 = s0 * Math.PI / 180, a1 = (s0 + span) * Math.PI / 180; return `M${(x + r * Math.cos(a0)).toFixed(2)},${(cy + r * Math.sin(a0)).toFixed(2)} A${r},${r} 0 ${span > 180 ? 1 : 0} 1 ${(x + r * Math.cos(a1)).toFixed(2)},${(cy + r * Math.sin(a1)).toFixed(2)}`; }
function symbolA(o) {
  const { cx, cy, r, sw } = SY, tag = 'y' + uid(), g = sw * 10 / 34, X = cx - 4 * r, Y = cy - 4 * r, S_ = 8 * r;
  const big = rect(X, Y, S_, S_, 'white');
  const knock = o.knock ? `<circle cx="${cx}" cy="${cy - SYh}" r="${sw * 0.82 * o.knock}" fill="black"/>` : '';
  const cut = o.pB > 0 ? `<path d="${arcP(SYax, cy, r, SYth - 24, 48)}" fill="none" stroke="black" stroke-width="${sw + 2 * g}"/>` : '';
  const m = (i, inner) => `<mask id="${i}" maskUnits="userSpaceOnUse" x="${X}" y="${Y}" width="${S_}" height="${S_}">${big}${inner}</mask>`;
  let s = '<defs>' + m('ma' + tag, knock) + m('mb' + tag, knock + cut) + '</defs>';
  s += `<path d="${arcP(SYax, cy, r, -SYth, o.spanA)}" fill="none" stroke="${CR}" stroke-width="${sw}" mask="url(#ma${tag})"/>`;
  if (o.pB > 0) s += `<path d="${arcP(SYbx, cy, r, 0, (180 + SYth) * o.pB)}" fill="none" stroke="${L}" stroke-width="${sw}" mask="url(#mb${tag})"/>`;
  if (o.dotY !== undefined) s += `<ellipse cx="${cx}" cy="${o.dotY}" rx="${sw * .5 * (o.sq || 1)}" ry="${sw * .5 / (o.sq || 1)}" fill="${L}"/>`;
  return s;
}

// ---------- cartão (partes) ----------
function zig(top) { let d = top ? 'M-60,-60 H920 V1240' : 'M-60,1240'; const pts = []; for (let x = 0; x <= 860; x += 30) pts.push([x, 1240 + ((x / 30) % 2 ? 16 : -6)]); (top ? pts.reverse() : pts).forEach(([x, y]) => d += ` L${x},${y}`); d += top ? ' L-60,1240 Z' : ' L920,1240 V1540 H-60 Z'; return d; }
function stamp(t, t0) {
  const p = pr(t, t0, t0 + .12); if (p <= 0) return '';
  const sc = lerp(1.9, 1, eo(p)), op = cl(p * 3);
  let s = `<g transform="translate(433 767) rotate(-11) scale(${sc.toFixed(3)})" opacity="${op}">` + rect(-367, -139, 733, 278, L, 29) + rect(-344, -116, 688, 232, 'none', 20, `stroke="${N}" stroke-width="7"`) +
    A(0, 4, 'INSCRIÇÕES', 116, N, { anchor: 'middle' }) + A(0, 92, 'ABERTAS', 76, N, { anchor: 'middle', ls: 18 });
  for (let i = 0; i < 70; i++) s += disc(-350 + rnd(i * 3.1) * 700, -125 + rnd(i * 5.7) * 250, 1.5 + rnd(i * 9.3) * 4, L, .9);
  for (let i = 0; i < 40; i++) s += disc(-350 + rnd(i * 2.3 + 1) * 700, -125 + rnd(i * 4.1 + 2) * 250, 1 + rnd(i * 7.7) * 2.5, CR, .55);
  return s + '</g>';
}
function passFull(t, o = {}) {
  const typed = (s, a, b) => s.slice(0, Math.floor(s.length * pr(t, a, b)));
  const f = {
    PASSAGEIRO: typed('TU', 7.5, 7.6), VOO: typed('CD 0401', 7.65, 7.9), DATA: typed('04 JAN 2027', 7.95, 8.35), LUGAR: typed('1A', 8.4, 8.5), PORTA: ''
  };
  const cur = t < 7.6 ? 'PASSAGEIRO' : t < 7.9 ? 'VOO' : t < 8.35 ? 'DATA' : t < 8.52 ? 'LUGAR' : null;
  const blink = Math.floor(t * 4) % 2 === 0;
  let s = pass({ f, cursor: blink ? cur : null, qr: cl(pr(t, 8.55, 9.15) + .0001), bg: o.bg || N, main: o.main });
  // PORTA em placas
  PORTA.forEach((sq, j) => s += cell(60 + j * 41.4, 858, 38.6, 60, sq, t, { fs: 42 }));
  // traço lima que varre em cada mudança de porta
  PORTAT.forEach(t0 => { const p = pr(t, t0, t0 + .3); if (p > 0 && p < 1) s += rect(60 + 660 * eo(p) - 120, 926, 120, 6, L, 3, `opacity="${1 - p}"`); });
  s += stamp(t, 12.0);
  return s;
}

// ---------- fundo, grão, vinheta ----------
const vign = `<defs><radialGradient id="vg" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#vg)"/>`;
const grain = f => `<defs><filter id="gr${f}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${f % 97}"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 -.2"/></filter></defs><rect width="1080" height="1920" filter="url(#gr${f})" opacity=".09"/>`;

// ================= FOTOGRAMA =================
function frame(f) {
  const t = f / FPS; let s = '';
  // tremor global (impactos)
  let shx = 0, shy = 0;
  for (const [t0, a] of [[6.0, 18], [12.0, 12]]) { const q = pr(t, t0, t0 + .28); if (q > 0 && q < 1) { shx += a * (1 - q) * Math.sin(q * 60); shy += a * (1 - q) * Math.cos(q * 47); } }
  s += `<g transform="translate(${shx.toFixed(2)} ${shy.toFixed(2)})">`;

  // ---- 0–0.85 chamada ----
  if (t < .9) {
    s += rect(-40, -40, 1160, 2000, DARK);
    const pw = eo(pr(t, .12, .4)), px = eio(pr(t, .64, .86));
    const lw = lerp(200 * pw, 1000, px), ly = lerp(930, 322, px);
    const top = 1 - pr(t, .58, .7);
    s += `<g opacity="${pr(t, .28, .5) * top}">` + T(540, 1010, 'PARTIDAS · DEPARTURES · DÉPARTS', { size: 34, weight: 700, color: L, ls: lerp(22, 8, eo(pr(t, .28, .6))), anchor: 'middle' }) + T(540, 1060, '09:40 · PRAIA', { size: 24, weight: 600, color: SKY, ls: 6, anchor: 'middle', op: .7 }) + '</g>';
    if (px > 0) s += `<g opacity="${px}">` + rect(-40, -40, 1160, 2000, BOARD) + '</g>';
    s += rect(540 - lw / 2, ly - 2, lw, 4, L);
  }
  // ---- 0.75–5.9 painel + mergulho ----
  else if (t < 5.9) {
    s += rect(-40, -40, 1160, 2000, BOARD);
    // câmara: ecrã = Oscr + Z * (mundo - OW)
    const S = 1 + .06 * eio(pr(t, .8, 5.0)), C = { x: 540, y: 900 };
    let Z = S, Ox = C.x + S * (OW.x - C.x), Oy = C.y + S * (OW.y - C.y);
    const p = pr(t, 5.0, 5.72), pe = eio(p);
    if (p > 0) { const Z1 = 80 / OG.sw; Z = S * Math.pow(Z1 / S, pe); Ox = lerp(Ox, SYax, pe); Oy = lerp(Oy, SY.cy, pe); }
    const bop = 1 - pr(t, 5.3, 5.62), blur = 14 * Math.sin(Math.PI * p);
    if (bop > 0) {
      s += `<defs><filter id="zb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${blur.toFixed(2)}"/></filter></defs>`;
      s += `<g opacity="${bop}"${blur > .3 ? ' filter="url(#zb)"' : ''}><g transform="translate(${Ox} ${Oy}) scale(${Z}) translate(${-OW.x} ${-OW.y})">${boardScene(t, false)}</g></g>`;
      s += `<g transform="translate(${shx} 0)"></g>`;
    }
    if (p > 0) s += rect(-40, -40, 1160, 2000, N, 0, `opacity="${pr(t, 5.15, 5.55)}"`);
    // linha lima do cabeçalho (vinda da chamada)
    if (t < 1.2) s += rect(40, 320, 1000, 4, L, 0, `opacity="${1 - pr(t, .9, 1.2)}"`);
    else s += `<g transform="translate(${Ox} ${Oy}) scale(${Z}) translate(${-OW.x} ${-OW.y})">${rect(40, 320, 1000, 2, L, 0, `opacity="${.5 * bop}"`)}</g>`;
    // rastos de velocidade
    if (p > 0 && p < 1) { const a0 = Math.sin(Math.PI * p); for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2 + rnd(i) * .1, r1 = 200 + rnd(i * 3) * 400 + p * 300, r2 = r1 + 300 + rnd(i * 7) * 600; s += `<line x1="${Ox + r1 * Math.cos(a)}" y1="${Oy + r1 * Math.sin(a)}" x2="${Ox + r2 * Math.cos(a)}" y2="${Oy + r2 * Math.sin(a)}" stroke="${W}" stroke-width="${2 + i % 3}" opacity="${(a0 * (.12 + (i % 4) * .06)).toFixed(3)}"/>`; } }
    // o "O" (em ecrã) — transforma-se no anel A
    if (t >= 4.55 + .045 + 3 * FD + .1) {
      const m = eio(pr(t, 5.25, 5.75));
      const w = lerp(OG.w * Z, 2 * SY.r, m), h = lerp(OG.h * Z, 2 * SY.r, m), sw = lerp(OG.sw * Z, SY.sw, m);
      s += oShape(Ox, Oy, w, h, sw);
    }
  }
  // ---- 5.75–7.2 o logo ----
  if (t >= 5.75 && t < 7.25) {
    if (t >= 5.9) s += rect(-40, -40, 1160, 2000, N);
    const up = ei(pr(t, 6.9, 7.22)), gy = -1500 * up;
    s += `<g transform="translate(0 ${gy})" opacity="${1 - pr(t, 7.0, 7.2)}">`;
    // flash
    const fl = 1 - pr(t, 6.0, 6.2); if (t >= 6 && fl > 0) s += `<defs><radialGradient id="fl"><stop offset="0" stop-color="${W}" stop-opacity=".55"/><stop offset="1" stop-color="${W}" stop-opacity="0"/></radialGradient></defs><circle cx="540" cy="700" r="900" fill="url(#fl)" opacity="${fl}"/>`;
    // constelação
    if (t >= 6.0) { const lit = Math.floor(lerp(0, 10.99, pr(t, 6.0, 6.7))); s += `<g opacity="${eo(pr(t, 6.0, 6.3))}">${constellation(302, 1290, 170, .8, { lit, glow: true, op: .95 * pr(t, 6.1, 6.6) })}</g>`; }
    // símbolo → encolhe para o logo
    const shp = eio(pr(t, 6.18, 6.55)), s2 = lerp(1, .504, shp), ty2 = lerp(860, 541.4, shp);
    const spanA = 360 - (360 - (180 + SYth)) * eo(pr(t, 5.72, 5.95));
    const pB = eo(pr(t, 5.6, 5.97));
    const dp = pr(t, 5.7, 6.0), dotY = dp > 0 ? lerp(-150, SY.cy - SYh, eiq(dp)) : undefined;
    const bo = pr(t, 6.0, 6.12), sq = t >= 6 ? 1 + .35 * Math.sin(Math.PI * bo) : 1;
    // ondas de choque
    if (t >= 6.0) for (let k = 0; k < 3; k++) { const q = pr(t, 6.0 + k * .07, 6.65 + k * .07); if (q > 0 && q < 1) s += band(540, SY.cy - SYh, 50 + 760 * eo(q), 14 * (1 - q) + 2, L, (1 - q) * .8); }
    if (t >= 6.0) { const q = pr(t, 6.0, 6.35); if (q < 1) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .26, r1 = 70 + 220 * eo(q), r2 = r1 + 90 * (1 - q); s += `<line x1="${540 + r1 * Math.cos(a)}" y1="${SY.cy - SYh + r1 * Math.sin(a)}" x2="${540 + r2 * Math.cos(a)}" y2="${SY.cy - SYh + r2 * Math.sin(a)}" stroke="${L}" stroke-width="9" stroke-linecap="round" opacity="${1 - q}"/>`; } }
    const symOpacity = t < 6.45 ? 1 : 0;
    if (t >= 5.75 && symOpacity) s += `<g transform="translate(540 ${ty2}) scale(${s2}) translate(-540 -860)">${symbolA({ spanA, pB, knock: t >= 5.95 ? 1 : 0, dotY, sq })}</g>`;
    if (t >= 6.45) { // logo verdadeiro, com o nome a aparecer
      const wp = eo(pr(t, 6.45, 6.85)), sb = 330 + (209.7 + 140) * 1.008;
      s += `<defs><clipPath id="lc"><rect x="0" y="0" width="1080" height="${sb}"/><rect x="0" y="${sb}" width="1080" height="${700 * wp}"/></clipPath></defs><g clip-path="url(#lc)"><g transform="translate(0 ${(1 - wp) * 40})">${logo('logo-vertical-sobre-escuro', 160, 330, 760)}</g></g>`;
    }
    s += '</g>';
  }
  // ---- 6.95–15 cartão de embarque ----
  if (t >= 6.95) {
    if (t >= 7.2) s += rect(-40, -40, 1160, 2000, N);
    // transformação do cartão ao longo do tempo
    let tx = 110, ty = 250, sc = 1, rot = 0;
    const emerge = eo(pr(t, 7.08, 7.9)), step = Math.floor(emerge * 18) / 18 * .35 + emerge * .65;
    ty = lerp(230 - 1480, 250, t < 7.9 ? step : 1);
    const z1 = eio(pr(t, 9.15, 9.5)); tx = lerp(tx, -83.5, z1); ty = lerp(ty, -308.75, z1); sc = lerp(1, 1.45, z1);
    const z2 = eio(pr(t, 11.72, 11.98)); tx = lerp(tx, 150, z2); ty = lerp(ty, 130, z2); sc = lerp(sc, .9, z2);
    const z3 = eio(pr(t, 13.2, 13.7)); tx = lerp(tx, 273, z3); ty = lerp(ty, 700, z3); sc = lerp(sc, .62, z3);
    // pêndulo do crachá
    const tau = t - 13.6; const swing = tau > 0 ? 7 * Math.exp(-2.4 * tau) * Math.sin(2 * Math.PI * 1.05 * tau) : 0;
    // ranhura da impressora
    const slot = eo(pr(t, 6.95, 7.12)) * (1 - eio(pr(t, 9.1, 9.35)));
    // fita (crachá)
    const lan = eo(pr(t, 13.35, 13.75));
    let badge = '';
    if (lan > 0) {
      const ly = (1 - lan) * -500;
      badge += `<defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${N}" stop-opacity="1"/><stop offset=".35" stop-color="${N}" stop-opacity="0"/></linearGradient><path id="la" d="M330,${330 + ly} L520,${640 + ly}"/><path id="lb" d="M750,${330 + ly} L560,${640 + ly}"/></defs>`;
      badge += `<line x1="330" y1="${330 + ly}" x2="525" y2="${650 + ly}" stroke="${B2}" stroke-width="54"/><line x1="750" y1="${330 + ly}" x2="555" y2="${650 + ly}" stroke="${B2}" stroke-width="54"/>`;
      badge += `<text font-family="Inter" font-weight="800" font-size="19" fill="${CR}" letter-spacing="3" dy="7"><textPath href="#la">CONECTA DIÁSPORA 2027 · CONECTA</textPath></text><text font-family="Inter" font-weight="800" font-size="19" fill="${CR}" letter-spacing="3" dy="7"><textPath href="#lb">CONECTA DIÁSPORA 2027 · CONECTA</textPath></text>`;
      badge += rect(240, 300 + ly, 600, 200, 'url(#lg)') + rect(505, 630 + ly, 70, 60, MUTED, 10) + rect(522, 680 + ly, 36, 40, '#9AA6BF', 6);
    }
    s += `<g transform="rotate(${swing.toFixed(3)} 540 340)">${badge}`;
    // cartão: parte principal + talão
    const tear = pr(t, 12.42, 13.3), id = 'zz';
    const passInner = passFull(t, { bg: N });
    s += `<defs><clipPath id="${id}m"><path d="${zig(true)}"/></clipPath><clipPath id="${id}s"><path d="${zig(false)}"/></clipPath><clipPath id="slotc"><rect x="-200" y="${t < 9.4 ? 232 : -2000}" width="1500" height="4000"/></clipPath></defs>`;
    s += `<g clip-path="url(#slotc)"><g transform="translate(${tx} ${ty}) scale(${sc})">`;
    if (t < 12.42) s += passInner;
    else {
      s += `<g clip-path="url(#${id}m)">${passInner}</g>`;
      if (tear < 1) { const lift = eo(pr(t, 12.42, 12.6)), fly = eiq(pr(t, 12.55, 13.3)); s += `<g transform="translate(${30 * lift + 900 * fly} ${20 * lift + 500 * fly}) rotate(${4 * lift + 40 * fly} 430 1250)"><g clip-path="url(#${id}s)">${passInner}</g></g>`; }
    }
    if (z3 > 0) s += rect(370, 16, 120, 22, N, 11, `opacity="${z3}"`);
    s += '</g></g></g>';
    if (slot > 0) s += `<g transform="translate(0 ${(1 - slot) * -150})">` + rect(60, 168, 960, 64, DARK, 14) + rect(90, 214, 900, 10, '#000', 5, 'opacity=".6"') + rect(60, 168, 960, 14, B2, 7) + rect(470, 186, 140, 6, L, 3, `opacity="${t < 9 ? (.5 + .5 * Math.sin(t * 30)) : .3}"`) + '</g>';
    // final
    if (t >= 13.55) {
      DATE.forEach((sq, j) => s += cell(108 + j * 88, 110, 80, 114, sq, t));
      s += T(540, 290, 'CIDADE DA PRAIA', { size: 32, weight: 700, color: SKY, ls: lerp(20, 10, eo(pr(t, 13.9, 14.3))), anchor: 'middle', op: eo(pr(t, 13.9, 14.2)) });
      s += lineRise(540, 1630, [['INSCRIÇÕES ABERTAS', CR]], 76, t, 13.95, 99) + lineRise(540, 1700, [['link na bio', L]], 40, t, 14.12, 99);
    }
  }
  s += '</g>' + vign + grain(f);
  return s;
}

// ================= EVENTOS DE SOM =================
if (process.argv[2] === '--events') {
  const ev = { flap: [] };
  const add = (seqs, vol) => seqs.forEach(sq => sq.forEach(([t]) => ev.flap.push([+t.toFixed(3), vol])));
  add(DEST.flat().map(d => d.s), .5); add(CLOCK, .4); add(CON, 1); add(PORTA, .7); add(DATE, .8);
  console.log(JSON.stringify(ev)); process.exit(0);
}
// ================= RENDER =================
(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const a = +(process.argv[3] || 0), b = +(process.argv[4] || NF - 1), st = +(process.argv[5] || 1);
  const list = []; for (let f = a; f <= b; f += st) list.push(f);
  const br = await chromium.launch(); const W_ = 4;
  const pages = await Promise.all([...Array(W_)].map(async () => { const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); await p.setContent(`<html><body style="margin:0;background:#000"><svg id="r" xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920" style="display:block"></svg></body></html>`); return p; }));
  let next = 0; const t0 = Date.now();
  await Promise.all(pages.map(async p => {
    while (next < list.length) {
      const f = list[next++];
      await p.evaluate(h => { document.getElementById('r').innerHTML = h; return document.fonts.ready.then(() => 1); }, frame(f));
      await p.screenshot({ path: path.join(out, `f${String(f).padStart(4, '0')}.png`) });
    }
  }));
  await br.close(); console.log('frames', list.length, ((Date.now() - t0) / 1000).toFixed(1) + 's');
})();
