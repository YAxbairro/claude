// Esqueleto de um motion 3D em three.js. A cena de exemplo (três peças que brotam e um plano fechado) existe só
// para provar que o pipeline roda: troque tudo que está marcado com TROCAR e apague o que não usar.
//
// A regra que sustenta o resto: renderAt(t) recalcula a cena INTEIRA para o instante t. Nada de relógio, nada de
// "+=" entre quadros, nada de sorteio sem semente. Assim qualquer quadro sai sozinho, fora de ordem, sempre igual,
// e dá para refazer um trecho, conferir um card ou comparar com a referência instante a instante.
import * as THREE from 'three';
import { cl, mix, ss, seg, outBack, outCubic, inOut, baque, planoEm, quique } from './lib/tempo.js';
import { criarCamera, aplicarCamera, entreCameras, cameraDeTexto, naTela, enquadrar, cameraPorChaves } from './lib/camera.js';
import { rb, cyl, sph, M, granulado, canvasTex, extrusao } from './lib/formas.js';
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
const DUR = 6;
const T = { asaA: 0.3, asaB: 0.55, ponto: 1.35, gira: 0.3, titulo: 2.4, soco: 3.6, fim: 5.4 };
const CHAVES = [
  { t: 0,   cam: { az: 38, el: 16, dist: 21, alvo: [0, 0.6, 0], fov: 28 } },
  { t: 2.2, cam: { az: 8,  el: 8,  dist: 18, alvo: [0, 0.75, 0], fov: 28 } },
  { t: 6,   cam: { az: -4, el: 6,  dist: 17, alvo: [0, 0.75, 0], fov: 28 } },
];
const KEYS = [
  { id: '01-monta', t: 1.0, titulo: 'Asas entram' },
  { id: '02-titulo', t: 3.0, titulo: 'Título' },
  { id: '03-soco', t: 3.75, titulo: 'Soco' },
];

// ---------------------------------------------------------------- 4 · cena
const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const LUZ = montarLuz(scene, renderer);
if (!ALFA) scene.background = canvasTex(1024, 576, (g, w, h) => {
  const d = g.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, w * 0.7);
  d.addColorStop(0, DS.fundo[0]); d.addColorStop(1, DS.fundo[1]); g.fillStyle = d; g.fillRect(0, 0, w, h);
}, { repetir: false });
const chao = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: DS.sombra.cor, opacity: DS.sombra.opacidade }));
chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);

// o emblema: avião de papel / seta em duas peças + um ponto laranja (lógica das referências, desenho nosso)
const preto = M(DS.pecas[0], { r: 0.32, verniz: 0.6, vr: 0.25 });
const laranja = M(DS.acento, { r: 0.35, verniz: 0.5 });
const asaA = extrusao([[-1.25, 0.55], [1.15, 1.45], [-0.15, 0.36]], 0.32, preto, 0.03);
const asaB = extrusao([[1.25, 1.42], [0.78, -1.3], [0.32, -0.52], [-0.62, -1.0], [-0.06, 0.12]], 0.32, preto, 0.03);
[asaA, asaB].forEach(m => m.geometry.translate(0, 0, -0.16));
const ponto = sph(0.27, laranja, 0, 0, 0);
const emblema = new THREE.Group(); emblema.add(asaA, asaB, ponto); emblema.position.set(0, 1.7, 0); scene.add(emblema);
const PONTO = [-0.98, -1.28, 0];

const camera = criarCamera(W, H);
const camInspecao = qs.get('cam') ? cameraDeTexto(qs.get('cam')) : null;

// ---------------------------------------------------------------- 5 · estado(t)
function estado(t) {
  const a = outCubic(seg(t, T.asaA, 0.9)), b = outCubic(seg(t, T.asaB, 0.9));
  asaA.position.set(mix(-3.2, 0, a), mix(2.2, 0, a), mix(-2, 0, a)); asaA.rotation.set(mix(0.9, 0, a), mix(-1.2, 0, a), 0);
  asaB.position.set(mix(3.0, 0, b), mix(-2.4, 0, b), mix(-2, 0, b)); asaB.rotation.set(mix(-0.8, 0, b), mix(1.3, 0, b), 0);
  asaA.visible = a > 0; asaB.visible = b > 0;
  // o ponto cai e quica
  const k = seg(t, T.ponto, 0.7), q = quique(k);
  ponto.position.set(PONTO[0], mix(PONTO[1] + 2.4, PONTO[1], q), PONTO[2]);
  ponto.scale.setScalar(Math.max(ss(t, T.ponto - 0.05, T.ponto + 0.1), 0.0001));
  // o emblema roda até ficar de frente, depois o soco e a respiração
  const soco = 1 + baque(t, T.soco, 0.07, 4, 7);
  emblema.rotation.y = mix(-0.7, 0, outCubic(seg(t, T.gira, 2.2))) + 0.035 * Math.sin(t * 1.1);
  emblema.rotation.z = 0.02 * Math.sin(t * 0.8);
  emblema.position.y = 1.7 + 0.06 * Math.sin(t * 1.4) + mix(0, 0.15, outBack(seg(t, T.soco - 0.05, 0.4), 2)) * (1 - ss(t, T.soco + 0.3, T.soco + 0.9));
  emblema.scale.setScalar(soco);
  aplicarCamera(camera, W, H, camInspecao || cameraPorChaves(CHAVES, t));
  scene.updateMatrixWorld(true);
}

// ---------------------------------------------------------------- 6 · texto
const texto = criarTexto(DS.fonte, S, DS.tinta), ZONA = zonaSegura(W, H);
function sobre(ctx, t) {
  if (ALFA) return;
  const a = ss(t, T.titulo, T.titulo + 0.5);
  if (a > 0) {
    const sobe = (1 - outCubic(seg(t, T.titulo, 0.7))) * 28 * S, cx = W / 2, y = H * 0.70 + sobe;
    texto(ctx, 'EAGLE', cx, y, { tam: 96, peso: 800, esp: 6, alfa: a, alinha: 'center', max: ZONA.largura });
    const b = ss(t, T.titulo + 0.35, T.titulo + 0.85);
    texto(ctx, 'MARKETING COM INTELIGÊNCIA', cx, y + 74 * S, { tam: 30, peso: 600, esp: 5, cor: DS.acento, alfa: b, alinha: 'center', max: ZONA.largura });
  }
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
