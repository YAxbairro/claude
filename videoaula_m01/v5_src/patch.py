s=open('v5.js').read()
def block(start, end):
    a=s.index(start); b=s.index(end,a); return a,b
def rep_block(start,end,new):
    global s
    a,b=block(start,end); s=s[:a]+new+s[b:]
def rep(a,b):
    global s
    assert a in s,a; s=s.replace(a,b)

# ---- S(): panels in a world
rep("""function S(t, tr, d, cls, html, cam = [1, 1.05, 0, 0]) {
  const el = document.createElement('div'); el.className = 'sc ' + cls;
  el.innerHTML = `<div class="cam">${html}</div>`; ST.appendChild(el);
  SC.push({ t, tr, d, el, cam: el.firstChild, k: cam });
}""","""const WL = document.createElement('div'); WL.id = 'world'; ST.appendChild(WL);
function S(t, tr, d, cls, html, cam) {
  const el = document.createElement('div'); el.className = 'pn ' + cls;
  el.innerHTML = html; WL.appendChild(el);
  SC.push({ t, el });
}""")

# ---- stars further right
rep("return [1450 + Math.cos(a) * 230, 560 + Math.sin(a) * 230]","return [1640 + Math.cos(a) * 185, 500 + Math.sin(a) * 185]")

# ---- scene 02: word -> photo full -> photo flies to slot
rep_block("// 02 — escolher","// 03 —","""// 02 — escolher / expressar / participar : word, then photo full, then photo to its slot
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

""")

# ---- scene 05/06 : citizens -> poder político ; participam (organização / exercício)
rep_block("// 05 — O poder político","// 07 —","""// 05 — O poder político tem origem nos cidadãos : citizens' portraits feed the power card
const FACES = [['m1', '50% 30%'], ['expressar', '62% 25%'], ['a_conh', '30% 30%'], ['m4', '50% 20%'], ['a_resp', '50% 25%'], ['m11', '72% 30%']];
S(21.1, 'push', .55, 'paper', `
  ${T('Num regime democrático,', 'left:0;right:0;top:70px;text-align:center;font-size:54px', 'ik b6', A('up', 21.0, .4))}
  <div class="card" style="left:560px;top:160px;width:800px;height:220px;background:var(--blue)" ${A('drop', 22.4, .45)}>
    ${ICON(IC.palace, 40, 30, 160, 22.5)}
    ${T('O poder político', 'left:230px;top:62px;font-size:84px', 'w b9', '')}</div>
  ${FACES.map(([im, op], i) => { const x = 130 + i * 285; return `
    <svg class="sv" viewBox="0 0 10 10" preserveAspectRatio="none" style="left:0;top:0;width:1920px;height:1080px"><path d="M${(x + 110) / 192} ${600 / 108} L${(760 + i * 80) / 192} ${390 / 108}" vector-effect="non-scaling-stroke" class="ln r" style="stroke-width:5;stroke-dasharray:1 1" pathLength="1" ${A('draw', (23.9 + i * .08).toFixed(2), .5)}/></svg>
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
    ${T('votando, escolhendo', 'left:44px;bottom:130px;font-size:34px', 'w b7 sh', A('fade', 27.5, .4))}</div>
`);

""")

# ---- Constituição e Lei card text
rep("""<div class="card" style="left:560px;top:220px;width:800px;height:220px;background:var(--blue)" ${A('drop', 54.6, .45)}>
    ${ICON(IC.constit, 40, 30, 160, 54.7)}
    ${T('Constituição e Lei', 'left:230px;top:70px;font-size:76px', 'w b9', '')}</div>""","""<div class="card" style="left:510px;top:220px;width:900px;height:220px;background:var(--blue)" ${A('drop', 52.6, .45)}>
    ${ICON(IC.constit, 40, 30, 160, 52.7)}
    ${T('Constituição e Lei', 'left:220px;top:72px;font-size:70px', 'w b9', '')}</div>""")
rep("${T('Estabelece também que...', 'left:120px;top:90px;font-size:50px', 'ik b6', A('up', 52.0, .4))}","${T('Estabelece também que...', 'left:120px;top:90px;font-size:50px', 'ik b6', A('up', 51.95, .4))}")
rep("${A('up', 53.2, .45)}>\n    ${ICON(IC.palace, 40, 20, 160, 53.3, 'b')}","${A('up', 53.2, .45)}>\n    ${ICON(IC.palace, 40, 20, 160, 53.25, 'b', .05, .35)}")

# ---- principle icons draw faster
rep("${ICON(IC[ic], 230, 290, 500, t - .05, ln, .12, .55)}","${ICON(IC[ic], 230, 290, 500, t - .2, ln, .05, .4)}")
rep("${ICON(IC[p[0]], 25, 25, 120, 64.0 + i * .1, '', .05, .4)}","${ICON(IC[p[0]], 25, 25, 120, 63.6 + i * .08, '', .03, .3)}")
rep("${A('pop', (63.9 + i * .1).toFixed(2), .4)}","${A('pop', (63.5 + i * .08).toFixed(2), .4)}")

# ---- sufrágio : five cards that accumulate and stay
a=s.index("// 25 — O sufrágio"); b=s.index("// 26 —")
s=s[:a]+"""// 25 — O sufrágio é universal, igual, direto, secreto e periódico — five cards that stay
const SUF = [['universal', 107.26, null, 'no país e na diáspora'], ['igual', 108.24, 'igual', 'uma pessoa, um voto'], ['direto', 109.48, 'direto', 'cada um vota por si'], ['secreto', 110.58, 'secreto', 'na cabine, sozinho'], ['periódico', 111.9, null, 'eleições regulares']];
function MAPMINI(t) {
  const Wd = window.WORLD, Pp = Wd.P; let o = `<path d="${Wd.land}" fill="#2a5aa5"/>`;
  ['Lisboa', 'Boston', 'Roterdão', 'Paris', 'Dakar'].forEach((c, i) => {
    const [x, y] = Pp[c], [cx, cy] = Pp.CV, mx = (x + cx) / 2, my = Math.min(y, cy) - 160;
    o += `<path d="M${cx} ${cy} Q${mx} ${my} ${x} ${y}" class="ln r" style="stroke-width:9" pathLength="1" ${A('draw', (t + .05 + i * .07).toFixed(2), .45)}/>`;
    o += `<circle cx="${x}" cy="${y}" r="16" fill="#fff"/>`;
  });
  o += `<circle cx="${Pp.CV[0]}" cy="${Pp.CV[1]}" r="22" fill="#E30613"/>`;
  return `<div style="position:absolute;inset:0;background:#0d2f66"><svg viewBox="520 260 820 560" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">${o}</svg></div>`;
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

"""+s[b:]

# ---- engine: camera world instead of push transitions
a=s.index("SC.sort((a, b) => a.t - b.t);"); b=s.index("// grain")
s=s[:a]+"""SC.sort((a, b) => a.t - b.t);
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
  let i = 0; while (i < CK.length - 1 && t >= CK[i + 1].t) i++;
  const P0 = CK[i], P1 = CK[i + 1];
  if (!P1) { const u = clamp((t - P0.t) / 5); return [P0.x, P0.y, 1 + .04 * u, P0.r]; }
  const gap = P1.t - P0.t, M = Math.min(1.0, gap * .45), ms = P1.t - M;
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
"""+s[b:]

# ---- new anim types: xf (transform between two states), zin
rep("      case 'grow':","""      case 'xf': { const [x0, y0, s0, x1, y1, s1] = e.dataset.xf.split(' ').map(Number), k = eio(u);
        op = 1; tf = `translate(${x0 + (x1 - x0) * k}px,${y0 + (y1 - y0) * k}px) scale(${s0 + (s1 - s0) * k})`; break; }
      case 'zin': op = eo(clamp(u * 1.4)); tf = `scale(${1.25 - .25 * eo5(u)})`; break;
      case 'grow':""")
open('v5.js','w').write(s)
print('ok')
