// Esqueleto de um motion 3D em three.js. A cena de exemplo (três peças que brotam e um plano fechado) existe só
// para provar que o pipeline roda: troque tudo que está marcado com TROCAR e apague o que não usar.
//
// A regra que sustenta o resto: renderAt(t) recalcula a cena INTEIRA para o instante t. Nada de relógio, nada de
// "+=" entre quadros, nada de sorteio sem semente. Assim qualquer quadro sai sozinho, fora de ordem, sempre igual,
// e dá para refazer um trecho, conferir um card ou comparar com a referência instante a instante.
import * as THREE from 'three';
import { cl, mix, ss, seg, outBack, outCubic, inOut, baque, planoEm, mulberry32 } from './lib/tempo.js';
import { criarCamera, aplicarCamera, entreCameras, cameraDeTexto, naTela, enquadrar, cameraPorChaves } from './lib/camera.js';
import { rb, cyl, sph, cap, torno, caixaMacia, M, granulado, canvasTex } from './lib/formas.js';
import { criarPipeline } from './lib/pos.js';
import { carregarFontes, criarTexto, zonaSegura } from './lib/texto.js';
import { carregarPeca, pecasQueFaltam } from './lib/pecas.js';
import { DS } from './ds.js';
import { montarLuz } from './luz.js';

// ---------------------------------------------------------------- 1 · formato e qualidade (o render.mjs manda pela URL)
const qs = new URLSearchParams(location.search);
const W = Number(qs.get('w') || 1920), H = Number(qs.get('h') || 1080), FPS = Number(qs.get('fps') || 30);
const RASCUNHO = qs.get('q') === 'rascunho', ALFA = qs.has('alfa');
const S = Math.min(W / 1920, H / 1080) * (W < H ? 1.6 : 1);   // escala de tudo que é medido em px (texto, traço)

// ---------------------------------------------------------------- 2 · sistema de design: mora em src/ds.js (cores, luz, imagem)
//                                                                  e a luz em src/luz.js; a cena e o banco de peças usam os mesmos

// ---------------------------------------------------------------- 3 · linha do tempo
// Ilustração 2D em código: uma mulher anda "no mesmo sítio" e o mundo passa por trás (parallax).
const DUR = 10;
const KEYS = [{ id: '01', t: 1.2, titulo: 'Passo' }, { id: '02', t: 5.0, titulo: 'Fogo' }];
const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#2aa89b');
const LUZ = { porSubquadro: () => {} };
const camera = criarCamera(W, H);
function estado(t) { aplicarCamera(camera, W, H, { az: 0, el: 0, dist: 10, alvo: [0, 0, 0], fov: 30 }); }

// ---------------------------------------------------------------- 6 · desenho 2D (tudo aqui)
const C = {
  ceu: '#2aa89b', ceu2: '#4fc2b0', sol: '#ffe7a8', ilha: '#1d7e76', ilha2: '#217f78', nuvem: '#fff3dc', nuvemS: '#f3d9b1',
  cais: '#e8d2ad', caisS: '#c9ac80', mar: '#08283a', mar2: '#0d3b52', espuma: '#f6ead2', espumaS: '#d9c29a',
  pele: '#6b3e26', peleS: '#55301d', vestido: '#f2b632', vestidoS: '#cf8c1a', lenco: '#d6402b', lencoS: '#a92d1e', ouro: '#f7d26a', sand: '#2a1a12',
};
const HOR = H * 0.64, PASSO = 1.05;                // linha do chão · passos por segundo (ciclo completo)
const HC = H * 0.27, CX = W * 0.46;               // altura da personagem · posição
const VEL = HC * 0.62 * PASSO * 2;                  // px/s do chão (o passo "empurra" o mundo)
const rnd = mulberry32(5);
const nuvens = Array.from({ length: 7 }, (_, i) => ({ x: rnd() * W * 1.6, y: H * (0.22 + rnd() * 0.3), s: 0.6 + rnd() * 0.8, v: 0.10 + rnd() * 0.08 }));
const ondas = Array.from({ length: 16 }, (_, i) => ({ x: rnd() * W * 1.8, y: HOR + H * (0.06 + (i % 4) * 0.075 + rnd() * 0.03), s: 0.7 + (i % 4) * 0.35 + rnd() * 0.2, v: 0.35 + (i % 4) * 0.18 }));
const grao = document.createElement('canvas'); grao.width = 512; grao.height = 512;
{ const g = grao.getContext('2d'), im = g.createImageData(512, 512); for (let i = 0; i < im.data.length; i += 4) { const v = rnd() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 22; } g.putImageData(im, 0, 0); }
const wrap = (x, span) => ((x % span) + span) % span;

function nuvem(ctx, x, y, s, cor, sombra) {
  const r = 34 * S * s;
  ctx.fillStyle = sombra; ctx.beginPath();
  [[0, 0, 1], [1.1, -0.35, 1.25], [2.3, -0.05, 1.0], [3.2, 0.15, 0.7]].forEach(([dx, dy, k]) => ctx.arc(x + dx * r, y + dy * r + r * 0.18, r * k, 0, 6.283));
  ctx.fill();
  ctx.fillStyle = cor; ctx.beginPath();
  [[0, 0, 1], [1.1, -0.35, 1.25], [2.3, -0.05, 1.0], [3.2, 0.15, 0.7]].forEach(([dx, dy, k]) => ctx.arc(x + dx * r, y + dy * r, r * k, 0, 6.283));
  ctx.fill();
  ctx.fillRect(x - r * 0.3, y, r * 4.0, r * 0.55);
  ctx.beginPath(); ctx.moveTo(x + r * 3.7, y + r * 0.55); ctx.lineTo(x + r * 5.4, y + r * 0.5); ctx.lineTo(x + r * 3.7, y + r * 0.2); ctx.fill();
}
function onda(ctx, x, y, s) {
  const r = 22 * S * s;
  ctx.fillStyle = C.espumaS; ctx.beginPath();
  for (let k = 0; k < 4; k++) ctx.arc(x + k * r * 1.5, y + r * 0.25, r * (1 - k * 0.15), Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = C.espuma; ctx.beginPath();
  for (let k = 0; k < 4; k++) ctx.arc(x + k * r * 1.5, y, r * (1 - k * 0.15), Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - r, y - 1, r * 6.5, r * 0.35);
}
// membro de 2 segmentos (cinemática direta)
function membro(ctx, x, y, a1, l1, a2, l2, larg, cor) {
  const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1;
  const ex = kx + Math.sin(a2) * l2, ey = ky + Math.cos(a2) * l2;
  ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(kx, ky); ctx.lineTo(ex, ey); ctx.stroke();
  return [ex, ey];
}
function pessoa(ctx, t) {
  const fi = t * Math.PI * 2 * PASSO;
  const L1 = HC * 0.25, L2 = HC * 0.24, PE = HC * 0.085;
  const perna = (lado) => {
    const p = fi + lado * Math.PI, coxa = 0.42 * Math.sin(p), dobra = 0.95 * Math.pow(Math.max(0, Math.cos(p)), 1.4);
    return { coxa, canela: coxa - dobra, p };
  };
  const pern = [perna(0), perna(1)];
  // altura da anca para o pé mais baixo tocar o chão (dá o sobe-e-desce natural)
  const alt = Math.max(...pern.map(q => Math.cos(q.coxa) * L1 + Math.cos(q.canela) * L2));
  const hip = [CX, HOR - alt - PE * 0.25];
  // sombra
  ctx.fillStyle = 'rgba(60,40,20,0.22)'; ctx.beginPath(); ctx.ellipse(CX, HOR + 3 * S, HC * 0.2, HC * 0.025, 0, 0, 6.283); ctx.fill();
  const desenhaPerna = (q, cor) => {
    const [ax, ay] = membro(ctx, hip[0], hip[1], q.coxa, L1, q.canela, L2, HC * 0.055, cor);
    const lev = 0.5 * Math.max(0, Math.cos(q.p));             // ponta do pé sobe no balanço
    ctx.fillStyle = C.sand; ctx.save(); ctx.translate(ax, ay); ctx.rotate(-lev * 0.6);
    ctx.beginPath(); ctx.ellipse(PE * 0.45, PE * 0.12, PE * 0.62, PE * 0.2, 0, 0, 6.283); ctx.fill(); ctx.restore();
  };
  desenhaPerna(pern[1], C.peleS);                          // perna de trás, mais escura
  // braço de trás
  const sh = [hip[0] + HC * 0.01, hip[1] - HC * 0.31];
  const bracoA = (lado) => -0.38 * Math.sin(fi + lado * Math.PI + Math.PI);
  let [hx, hy] = membro(ctx, sh[0], sh[1], bracoA(1), HC * 0.14, bracoA(1) - 0.35, HC * 0.13, HC * 0.045, C.peleS);
  desenhaPerna(pern[0], C.pele);
  // vestido (cobre até meia canela, a bainha balança)
  const bal = Math.sin(fi * 2) * HC * 0.018, bal2 = Math.sin(fi) * HC * 0.03;
  const hemY = hip[1] + HC * 0.34, topoY = sh[1] - HC * 0.02;
  const gr = ctx.createLinearGradient(CX - HC * 0.2, 0, CX + HC * 0.2, 0); gr.addColorStop(0, C.vestidoS); gr.addColorStop(0.55, C.vestido); gr.addColorStop(1, C.vestido);
  ctx.fillStyle = gr; ctx.beginPath();
  ctx.moveTo(CX - HC * 0.06, topoY);
  ctx.bezierCurveTo(CX - HC * 0.1, hip[1] - HC * 0.12, CX - HC * 0.16 + bal2, hemY - HC * 0.12, CX - HC * 0.2 + bal2, hemY + bal);
  ctx.quadraticCurveTo(CX + bal2 * 0.3, hemY + HC * 0.025 - bal, CX + HC * 0.19 + bal2, hemY - bal);
  ctx.bezierCurveTo(CX + HC * 0.14 + bal2, hemY - HC * 0.15, CX + HC * 0.1, hip[1] - HC * 0.1, CX + HC * 0.07, topoY);
  ctx.closePath(); ctx.fill();
  // pregas do vestido
  ctx.strokeStyle = C.vestidoS; ctx.lineWidth = 2 * S; ctx.beginPath();
  ctx.moveTo(CX - HC * 0.02, hip[1]); ctx.quadraticCurveTo(CX - HC * 0.05 + bal2, hemY - HC * 0.1, CX - HC * 0.08 + bal2, hemY);
  ctx.moveTo(CX + HC * 0.05, hip[1] + HC * 0.05); ctx.quadraticCurveTo(CX + HC * 0.06 + bal2, hemY - HC * 0.08, CX + HC * 0.07 + bal2, hemY - bal); ctx.stroke();
  // pescoço, cabeça e lenço
  const hc = [CX + HC * 0.035, topoY - HC * 0.085 + Math.sin(fi * 2) * HC * 0.004];
  ctx.fillStyle = C.pele; ctx.fillRect(CX - HC * 0.012, topoY - HC * 0.05, HC * 0.05, HC * 0.06);
  ctx.beginPath(); ctx.ellipse(hc[0], hc[1], HC * 0.058, HC * 0.068, 0, 0, 6.283); ctx.fill();
  ctx.beginPath(); ctx.moveTo(hc[0] + HC * 0.05, hc[1] - HC * 0.005); ctx.lineTo(hc[0] + HC * 0.078, hc[1] + HC * 0.018); ctx.lineTo(hc[0] + HC * 0.052, hc[1] + HC * 0.028); ctx.fill();   // nariz
  ctx.fillStyle = '#1a0f0a'; ctx.beginPath(); ctx.ellipse(hc[0] + HC * 0.03, hc[1] - HC * 0.004, HC * 0.007, HC * 0.005, 0, 0, 6.283); ctx.fill();
  ctx.strokeStyle = '#3a1d12'; ctx.lineWidth = 2 * S; ctx.beginPath(); ctx.moveTo(hc[0] + HC * 0.045, hc[1] + HC * 0.04); ctx.lineTo(hc[0] + HC * 0.06, hc[1] + HC * 0.038); ctx.stroke();
  ctx.fillStyle = C.lenco; ctx.beginPath();
  ctx.moveTo(hc[0] + HC * 0.055, hc[1] - HC * 0.03);
  ctx.bezierCurveTo(hc[0] + HC * 0.06, hc[1] - HC * 0.14, hc[0] - HC * 0.12, hc[1] - HC * 0.17, hc[0] - HC * 0.085, hc[1] - HC * 0.02);
  ctx.quadraticCurveTo(hc[0] - HC * 0.08, hc[1] + HC * 0.02, hc[0] - HC * 0.04, hc[1] + HC * 0.01);
  ctx.quadraticCurveTo(hc[0], hc[1] - HC * 0.05, hc[0] + HC * 0.055, hc[1] - HC * 0.03); ctx.fill();
  ctx.fillStyle = C.lencoS; [[-0.05, -0.08], [-0.02, -0.11], [0.02, -0.075], [-0.07, -0.04]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(hc[0] + dx * HC, hc[1] + dy * HC, HC * 0.008, 0, 6.283); ctx.fill(); });
  ctx.fillStyle = C.ouro; ctx.beginPath(); ctx.arc(hc[0] - HC * 0.012, hc[1] + HC * 0.045, HC * 0.011, 0, 6.283); ctx.fill();
  // braço da frente com manga
  [hx, hy] = membro(ctx, sh[0], sh[1], bracoA(0), HC * 0.14, bracoA(0) - 0.35, HC * 0.13, HC * 0.048, C.pele);
  ctx.fillStyle = C.pele; ctx.beginPath(); ctx.arc(hx, hy, HC * 0.028, 0, 6.283); ctx.fill();
  ctx.fillStyle = C.ouro; ctx.fillRect(hx - HC * 0.03, hy - HC * 0.05, HC * 0.05, HC * 0.012);
  ctx.save(); ctx.translate(sh[0], sh[1]); ctx.rotate(-bracoA(0));
  ctx.fillStyle = C.vestido; ctx.beginPath(); ctx.ellipse(0, HC * 0.035, HC * 0.04, HC * 0.055, 0, 0, 6.283); ctx.fill(); ctx.restore();
}
function sobre(ctx, t) {
  // céu
  const g = ctx.createLinearGradient(0, 0, 0, HOR); g.addColorStop(0, C.ceu); g.addColorStop(1, C.ceu2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, HOR);
  ctx.fillStyle = C.sol; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(W * 0.78, H * 0.2, W * 0.11, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
  // ilha do Fogo ao longe (muito devagar)
  const ix = W - wrap(t * VEL * 0.05 + W * 0.2, W * 2.2) ;
  ctx.fillStyle = C.ilha; ctx.beginPath();
  ctx.moveTo(ix - W * 0.55, HOR); ctx.lineTo(ix - W * 0.08, HOR - H * 0.13); ctx.lineTo(ix - W * 0.03, HOR - H * 0.145);
  ctx.lineTo(ix + W * 0.02, HOR - H * 0.135); ctx.lineTo(ix + W * 0.5, HOR); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.arc(ix - W * 0.02, HOR - H * 0.17, H * 0.012, 0, 6.283); ctx.arc(ix + W * 0.01, HOR - H * 0.185, H * 0.016, 0, 6.283); ctx.fill();   // fumo do vulcão
  // nuvens
  nuvens.forEach(n => nuvem(ctx, W * 1.3 - wrap(n.x + t * VEL * n.v, W * 1.9), n.y, n.s, C.nuvem, C.nuvemS));
  // cais (o chão onde ela anda)
  ctx.fillStyle = C.cais; ctx.fillRect(0, HOR, W, H * 0.022);
  ctx.fillStyle = C.caisS; const lj = HC * 0.32;
  for (let x = -wrap(t * VEL, lj); x < W; x += lj) ctx.fillRect(x, HOR, 3 * S, H * 0.022);
  ctx.fillRect(0, HOR + H * 0.019, W, H * 0.004);
  // mar
  const m = ctx.createLinearGradient(0, HOR + H * 0.022, 0, H); m.addColorStop(0, C.mar2); m.addColorStop(0.35, C.mar); m.addColorStop(1, '#041722');
  ctx.fillStyle = m; ctx.fillRect(0, HOR + H * 0.022, W, H);
  ondas.forEach(o => onda(ctx, W * 1.3 - wrap(o.x + t * VEL * o.v, W * 2.0), o.y + Math.sin(t * 1.6 + o.x) * 4 * S, o.s));
  // reflexo do sol no mar
  ctx.fillStyle = 'rgba(255,231,168,0.25)';
  for (let k = 0; k < 6; k++) ctx.fillRect(W * 0.7 + Math.sin(t * 2 + k) * 10 * S, HOR + H * (0.04 + k * 0.035), W * (0.16 - k * 0.02), 3 * S);
  pessoa(ctx, t);
  // grão de papel
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; const ox = (Math.floor(t * 12) * 97) % 512, oy = (Math.floor(t * 12) * 53) % 512;
  ctx.translate(-ox, -oy); ctx.fillStyle = ctx.createPattern(grao, 'repeat'); ctx.fillRect(0, 0, W + 512, H + 512); ctx.restore();
}

// ---------------------------------------------------------------- 7 · render e contrato com o render.mjs
const pipe = criarPipeline(renderer, W, H, {
  fps: FPS, alfa: ALFA,
  sub: 1,
  obturador: 0.5,
  // foco: { alvo: [0.2, 0.9, 0.2], abertura: 0.12 },   // profundidade de campo: ligue se a referência tiver (e suba sub para 32+)
  ...DS.imagem,
});
function renderAt(t) { pipe.render(t, { estado, scene, camera, porSubquadro: LUZ.porSubquadro, sobre }); return t; }

window.renderAt = renderAt;
window.grab = pipe.grab;
window.DURATION = DUR;
window.FPS = FPS;
window.KEYS = KEYS;
window.SHOTS = [0];
window.FALTAM = pecasQueFaltam();          // peças ainda em substituto: o render final recusa sair com alguma faltando
const gl = renderer.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info');
window.gpuInfo = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'placa desconhecida';

// fontes antes do primeiro quadro: sem isso o primeiro card sai com a fonte reserva
const F = '/node_modules/@fontsource/inter/files/inter-latin-';
await carregarFontes([{ familia: 'Inter', peso: 500, url: F + '500-normal.woff2' }, { familia: 'Inter', peso: 800, url: F + '800-normal.woff2' }]);
await renderer.compileAsync(scene, camera).catch(() => {});
// no navegador: ?t=2.5 mostra um instante · ?key=1 mostra um card · sem nada, toca em laço para olhar o movimento
if (qs.has('t')) renderAt(Number(qs.get('t')));
else if (qs.has('key')) renderAt(KEYS[Number(qs.get('key'))].t);
else if (qs.has('toca')) { const t0 = performance.now(); (function laco() { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(laco); })(); }
else renderAt(0);
window.ready = true;
