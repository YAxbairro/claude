// Esqueleto de um motion 3D em three.js. A cena de exemplo (três peças que brotam e um plano fechado) existe só
// para provar que o pipeline roda: troque tudo que está marcado com TROCAR e apague o que não usar.
//
// A regra que sustenta o resto: renderAt(t) recalcula a cena INTEIRA para o instante t. Nada de relógio, nada de
// "+=" entre quadros, nada de sorteio sem semente. Assim qualquer quadro sai sozinho, fora de ordem, sempre igual,
// e dá para refazer um trecho, conferir um card ou comparar com a referência instante a instante.
import * as THREE from 'three';
import { cl, mix, ss, seg, outBack, outCubic, inOut, baque, planoEm } from './lib/tempo.js';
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
const DUR = 7;
const T = { paraDeAndar: 3.0, vira: 3.15, palavra: 3.85, acena: 4.6, pisca: 5.5, sorri: 4.5 };
const CHAVES = [
  { t: 0,   cam: { az: -6, el: 4, dist: 11, alvo: [-1.9, 1.45, 0], fov: 30 } },
  { t: 3.6, cam: { az: 0,  el: 4, dist: 9.6, alvo: [0, 1.75, 0], fov: 30 } },
  { t: 7,   cam: { az: 5,  el: 5, dist: 8.4, alvo: [0, 1.85, 0], fov: 30 } },
];
const KEYS = [
  { id: '01-anda', t: 1.4, titulo: 'Anda' },
  { id: '02-palavra', t: 4.2, titulo: 'Palavra' },
  { id: '03-acena', t: 5.3, titulo: 'Acena' },
];

// ---------------------------------------------------------------- 4 · cena
const F0 = '/node_modules/@fontsource/inter/files/inter-latin-';
await carregarFontes([{ familia: 'Inter', peso: 900, url: F0 + '900-normal.woff2' }, { familia: 'Inter', peso: 800, url: F0 + '800-normal.woff2' }]);
const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const LUZ = montarLuz(scene, renderer);
if (!ALFA) scene.background = canvasTex(1024, 576, (g, w, h) => {
  const d = g.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, w * 0.75);
  d.addColorStop(0, DS.fundo[0]); d.addColorStop(1, DS.fundo[1]); g.fillStyle = d; g.fillRect(0, 0, w, h);
}, { repetir: false });
const chao = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: DS.sombra.cor, opacity: DS.sombra.opacidade }));
chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);

// a palavra gigante, num plano 3D ATRÁS do boneco: ele tapa as letras (profundidade)
const texPal = canvasTex(2048, 900, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = DS.tinta; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = '900 300px Inter'; g.fillText('BOM DIA,', w / 2, 360);
  g.font = '900 420px Inter'; g.fillText('PRAIA.', w / 2, 820);
}, { repetir: false });
const palavra = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 4.13), new THREE.MeshBasicMaterial({ map: texPal, transparent: true, depthWrite: false }));
palavra.position.set(0, 2.75, -2.6); scene.add(palavra);

// o boneco (desenho original: cabeça redonda, mãos em bola, boné com pala)
const pele = M(DS.pele, { r: 0.42, verniz: 0.5, vr: 0.3 });
const casaco = M(DS.casaco, { r: 0.4, verniz: 0.45, vr: 0.3 });
const calca = M(DS.calca, { r: 0.45, verniz: 0.4, vr: 0.3 });
const bone = M(DS.bone, { r: 0.35, verniz: 0.5 });
const tenis = M(DS.tenis, { r: 0.5 });
const preto = M('#0d0d0f', { r: 0.3 });
const boneco = new THREE.Group(); scene.add(boneco);
function pivo(x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); return g; }
// pernas
const pernas = [-0.24, 0.24].map(x => {
  const p = pivo(x, 1.0, 0);
  const perna = caixaMacia(0.4, 0.86, 0.46, calca, { expoente: 6 }); perna.position.y = -0.47; p.add(perna);
  const pe = caixaMacia(0.42, 0.16, 0.6, tenis, { expoente: 5 }); pe.position.set(0, -0.92, 0.07); p.add(pe);
  boneco.add(p); return p;
});
const anca = caixaMacia(0.92, 0.26, 0.5, calca, { expoente: 6 }); anca.position.y = 1.1; boneco.add(anca);
const tronco = new THREE.Group(); tronco.position.y = 1.22; boneco.add(tronco);
const peito = caixaMacia(1.02, 0.92, 0.56, casaco, { expoente: 6 }); peito.position.y = 0.46; tronco.add(peito);
const fecho = caixaMacia(0.035, 0.84, 0.03, M(DS.fecho, { r: 0.4 }), { expoente: 6 }); fecho.position.set(0, 0.46, 0.285); tronco.add(fecho);
const pescoco = cyl(0.16, 0.16, 0.1, pele, 0, 0.96, 0); tronco.add(pescoco);
const bracos = [-1, 1].map(lado => {
  const p = pivo(lado * 0.6, 0.82, 0);
  const b = cap(0.135, 0.5, casaco, 0, -0.36, 0); p.add(b);
  const mao = sph(0.15, pele, 0, -0.74, 0.02); p.add(mao);
  tronco.add(p); return p;
});
const cabeca = new THREE.Group(); cabeca.position.y = 1.0; tronco.add(cabeca);
cabeca.add(torno([[0.001, 0], [0.36, 0], [0.42, 0.07], [0.43, 0.3], [0.42, 0.55], [0.36, 0.63], [0.001, 0.63]], pele));
const olhos = [-0.14, 0.14].map(x => { const o = sph(0.062, preto, x, 0.35, 0.4); o.scale.z = 0.45; cabeca.add(o); return o; });
const sobr = [-1, 1].map(l => { const b = caixaMacia(0.15, 0.035, 0.03, preto, { expoente: 6 }); b.position.set(l * 0.14, 0.47, 0.405); cabeca.add(b); return b; });
const boca = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 10, 32, Math.PI), preto);
boca.rotation.z = Math.PI; boca.position.set(0, 0.22, 0.41); cabeca.add(boca);
const copa = new THREE.Mesh(new THREE.SphereGeometry(0.45, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), bone); copa.position.y = 0.55; copa.scale.y = 0.62; copa.castShadow = true; cabeca.add(copa);
const pala = cyl(0.3, 0.3, 0.05, bone, 0, 0.58, 0.42); pala.scale.set(1.1, 1, 1.0); cabeca.add(pala);
boneco.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

const camera = criarCamera(W, H);
const camInspecao = qs.get('cam') ? cameraDeTexto(qs.get('cam')) : null;

// ---------------------------------------------------------------- 5 · estado(t)
function estado(t) {
  const kAnda = seg(t, 0, T.paraDeAndar), andar = 1 - ss(t, T.paraDeAndar - 0.35, T.paraDeAndar + 0.1);
  boneco.position.x = -7.5 + 7.5 * (1 - Math.pow(1 - kAnda, 1.6));
  const fi = t * Math.PI * 2 * 0.95;
  pernas[0].rotation.x = 0.55 * Math.sin(fi) * andar; pernas[1].rotation.x = -0.55 * Math.sin(fi) * andar;
  const balanco = 0.45 * Math.sin(fi) * andar;
  bracos[0].rotation.x = -balanco; bracos[1].rotation.x = balanco;
  boneco.position.y = 0.06 * Math.abs(Math.sin(fi)) * andar;
  tronco.rotation.y = 0.08 * Math.sin(fi) * andar;
  // vira para a câmara
  const kv = outBack(seg(t, T.vira, 0.65), 1.3);
  boneco.rotation.y = mix(Math.PI / 2, 0.12, kv) + 0.03 * Math.sin(t * 1.2);
  // respira e reage à palavra
  const tremor = baque(t, T.palavra + 0.05, 0.05, 5, 7);
  tronco.scale.y = 1 + 0.012 * Math.sin(t * 2.4) + tremor;
  cabeca.rotation.z = 0.05 * Math.sin(t * 1.3) * (1 - andar) - tremor * 2;
  cabeca.rotation.x = -0.12 * ss(t, T.palavra, T.palavra + 0.25) * (1 - ss(t, T.acena, T.acena + 0.4));
  // acena com o braço direito (lado -x do boneco)
  const ka = ss(t, T.acena, T.acena + 0.35) * (1 - ss(t, 6.4, 6.8));
  bracos[0].rotation.z = mix(0, -2.65, ka) + 0.32 * Math.sin((t - T.acena) * 11) * ka;
  bracos[0].rotation.x += -0.2 * ka;
  // cara: sorriso e piscar
  const sorri = ss(t, T.sorri, T.sorri + 0.3);
  boca.scale.set(mix(0.75, 1.15, sorri), mix(0.25, 1.1, sorri), 1);
  const pisca = Math.max(1 - 3.5 * Math.max(0, 0.14 - Math.abs(t - T.pisca)) / 0.14 * 0.28, 0.08);
  olhos.forEach(o => { o.scale.y = pisca; });
  const zang = 1 - ss(t, T.sorri - 0.2, T.sorri + 0.2);
  sobr.forEach((b, i) => { const l = i ? 1 : -1; b.rotation.z = l * mix(-0.15, 0.4, zang) * -1; b.position.y = mix(0.5, 0.45, zang); });
  // a palavra cai e assenta com um baque
  const kp = seg(t, T.palavra, 0.35);
  palavra.visible = kp > 0;
  palavra.scale.setScalar(mix(1.6, 1, outCubic(kp)) * (1 + baque(t, T.palavra + 0.35, 0.025, 6, 8)));
  palavra.material.opacity = ss(t, T.palavra, T.palavra + 0.12);
  aplicarCamera(camera, W, H, camInspecao || cameraPorChaves(CHAVES, t));
  scene.updateMatrixWorld(true);
}

// ---------------------------------------------------------------- 6 · texto (2D, por cima)
const texto = criarTexto(DS.fonte, S, DS.tinta), ZONA = zonaSegura(W, H);
function sobre(ctx, t) {
  if (ALFA) return;
  const a = ss(t, 5.9, 6.3);
  if (a > 0) texto(ctx, 'EAGLE · TESTE DE PERSONAGEM 3D', ZONA.x0, ZONA.y1 - 10 * S, { tam: 20, peso: 800, esp: 4, cor: DS.acento, alfa: a, max: ZONA.largura });
}

// ---------------------------------------------------------------- 7 · render e contrato com o render.mjs
const pipe = criarPipeline(renderer, W, H, {
  fps: FPS, alfa: ALFA,
  sub: RASCUNHO ? 4 : 16,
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
