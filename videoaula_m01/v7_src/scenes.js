// ======================================================================
// v6 — content of v5, visual language of v2 (board, polaroids, tiles, v2 type)
// ======================================================================
SC.length = 0;
function SP(t, cls, html, o = {}) {
  const el = document.createElement('div'); el.className = 'pn ' + cls;
  el.innerHTML = o.full ? html : `<div class="safe">${html}</div>`; WL.appendChild(el); SC.push({ t, el, o });
}
const BLUE = '#1f4f9d', RED = '#e32636', SAL = '#ff5f6d';
// v2 polaroid: white frame, blue lowercase caption, red tape
function POL(img, x, y, w, h, rot, cap, a = '', sub = '', tape = 'r', inner = '') {
  const tp = tape ? `<div style="position:absolute;left:50%;top:-26px;width:${Math.min(220, w * .32)}px;height:52px;transform:translateX(-50%) rotate(${-rot * .6}deg);background:${tape === 'r' ? 'rgba(227,38,54,.93)' : 'rgba(70,120,200,.92)'}"></div>` : '';
  const cb = cap ? Math.max(70, w * .085) : 22;
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;transform:rotate(${rot}deg);background:#fdfcf9;padding:22px 22px ${cb}px;box-shadow:0 18px 40px rgba(30,40,70,.28),0 3px 8px rgba(30,40,70,.18)" ${a}>
    <div style="position:relative;height:${h}px;overflow:hidden">${inner || P(img, '')}</div>
    ${cap ? `<div style="position:absolute;left:30px;bottom:${sub ? cb * .42 : cb * .22}px;font-family:Raleway;font-weight:800;color:${BLUE};font-size:${Math.max(30, w * .042)}px;white-space:nowrap">${cap}</div>` : ''}
    ${sub ? `<div style="position:absolute;left:31px;bottom:${cb * .14}px;font-family:Raleway;font-weight:600;color:#4a5a78;font-size:${Math.max(20, w * .022)}px;white-space:nowrap">${sub}</div>` : ''}
    ${tp}</div>`;
}
const TT = (txt, css, a = '') => `<div class="t" style="font-family:Raleway;${css}" ${a}>${txt}</div>`;
const NAVYBG = 'navy2';

// ---------- 01 opening (v2 exact) ----------
const STR = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 10; return [1475 + Math.cos(a) * 195, 795 + Math.sin(a) * 195]; });
SP(0, NAVYBG, `
  ${TT('Já pensou no que significa', 'left:100px;top:190px;font-size:52px;font-weight:300;color:#fff', A('up', 0.15, .5))}
  ${TT('viver em', 'left:96px;top:255px;font-size:84px;font-weight:300;color:#fff', A('up', 1.3, .5))}
  ${TT('DEMOCRACIA<span style="color:#ff3b4a">?</span>', 'left:90px;top:345px;font-size:196px;font-weight:900;color:#fff;letter-spacing:-.02em', A('slam', 2.92, .35))}
  <div style="position:absolute;left:0;top:765px;width:1920px;height:30px;background:#fff" ${A('grow', 0.1, .9)}></div>
  <div style="position:absolute;left:0;top:795px;width:1920px;height:30px;background:#e10613" ${A('grow', 0.25, .9)}></div>
  <div style="position:absolute;left:0;top:825px;width:1920px;height:30px;background:#fff" ${A('grow', 0.4, .9)}></div>
  ${STR.map(([x, y], i) => `<svg class="sv" viewBox="-12 -12 24 24" style="left:${x - 28}px;top:${y - 28}px;width:56px;height:56px" ${A('pop', (0.6 + i * .09).toFixed(2), .4)}><path d="M0-11 3.2-3.5 11.4-3.4 5-1.6 7 8.9 0 3.8-7 8.9-5-1.6-11.4-3.4-3.2-3.5Z" fill="#FFD100"/></svg>`).join('')}
`);

// ---------- 02 escolher / expressar / participar : word -> polaroid -> slot (on the board) ----------
const SL2 = (img, i, t, word, sub) => {
  const sx = 70 + i * 610, sy = 300, s = .33;   // slot (polaroid is built at 1560 wide)
  return `${TT(word, `left:${sx - 60}px;width:${635}px;top:375px;text-align:center;font-size:${word.length > 9 ? 104 : 116}px;font-weight:900;color:` + BLUE, A('slam', t, .35, `${(t + .42).toFixed(2)}:0:.15`))}
  <div style="position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0" data-keep="1" data-xf="180 70 1 ${sx} ${sy} ${s}" ${A('xf', t + 1.0, .75)}>
    <div ${A('zin', t + .38, .45)}>${POL(img, 0, 0, 1560, 780, 0, word, '', sub, 'r', P(img, `${t + .3} ${t + 7} 1.03 1.1 0 0`) + (i === 0 ? `<svg class="sv" viewBox="0 0 100 100" preserveAspectRatio="none" style="left:0;top:0;width:100%;height:100%"><ellipse cx="50" cy="55" rx="44" ry="40" class="ln r" style="stroke-width:1.2;vector-effect:none" pathLength="1" ${A('draw', t + .7, .6)}/></svg>` : ''))}</div></div>`;
};
SP(4.25, 'paper2', `
  <svg class="sv" viewBox="0 0 1920 1080" style="left:0;top:0;width:1920px;height:1080px"><path d="M330 620 C 520 700, 700 560, 940 620 S 1380 700, 1560 610" fill="none" stroke="#3f66a8" stroke-opacity=".6" stroke-width="5" pathLength="1" ${A('draw', 6.0, 1.2)}/></svg>
  ${SL2('escolher', 0, 4.46, 'escolher', 'os nossos representantes')}
  ${SL2('expressar', 1, 6.42, 'expressar', 'livremente as nossas opiniões')}
  ${SL2('participar', 2, 9.04, 'participar', 'na vida da comunidade')}
`);

// ---------- 03 board recap: polaroids around the DEMOCRACIA? card (v2 0:13) ----------
const BRD = [['m3', 215, 110, 400, 255, -3, 'mesa de voto'], ['m7', 700, 60, 450, 230, 1, 'escola, assembleia de voto'], ['mercado', 1280, 95, 400, 255, 2.5, 'mercado'],
  ['m1', 195, 480, 350, 225, 1.5, 'voto acessível'], ['m2', 235, 745, 380, 205, -1, 'comunidade'], ['m4', 715, 735, 460, 225, 1.2, 'Cabo Verde'], ['rural', 1280, 690, 410, 240, -2, 'meio rural'], ['cidade', 1640, 360, 300, 200, 3, 'cidade']];
SP(11.75, 'paper2', `
  <svg class="sv" viewBox="0 0 1920 1080" style="left:0;top:0;width:1920px;height:1080px"><path d="M515 425 C 560 520, 600 500, 660 520 M1200 490 C 1290 490, 1350 470, 1420 410 M1200 680 C 1230 720, 1260 740, 1300 740 M560 600 C 600 610, 620 600, 650 590" fill="none" stroke="#3f66a8" stroke-opacity=".6" stroke-width="5"/></svg>
  ${BRD.map(([im, x, y, w, h, r, c], i) => POL(im, x, y, w, h, r, c, A('pop', (11.6 + i * .1).toFixed(2), .45), '', i % 3 === 0 ? 'r' : (i % 3 === 1 ? '' : 'b'))).join('')}
  <div style="position:absolute;left:640px;top:400px;width:560px;height:320px;transform:rotate(-.8deg);background:radial-gradient(90% 90% at 30% 20%,#3f74c2,#1c4c97 60%,#143f86);box-shadow:0 18px 40px rgba(30,40,70,.3)" ${A('pop', 13.6, .45)}>
    <div style="position:absolute;left:50%;top:-14px;width:80px;height:26px;transform:translateX(-50%);background:rgba(70,120,200,.92)"></div>
    ${TT('viver em', 'left:34px;top:88px;font-size:22px;font-weight:300;color:#fff')}
    ${TT('DEMOCRACIA<span style="color:#ff3b4a">?</span>', 'left:30px;top:112px;font-size:56px;font-weight:900;color:#fff', A('slam', 13.78, .35))}
    <div style="position:absolute;left:0;right:0;top:226px;height:9px;background:#fff"></div><div style="position:absolute;left:0;right:0;top:235px;height:9px;background:#e10613"></div><div style="position:absolute;left:0;right:0;top:244px;height:9px;background:#fff"></div>
    ${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5; return `<svg class="sv" viewBox="-12 -12 24 24" style="left:${428 + Math.cos(a) * 58 - 9}px;top:${238 + Math.sin(a) * 58 - 9}px;width:18px;height:18px"><path d="M0-11 3.2-3.5 11.4-3.4 5-1.6 7 8.9 0 3.8-7 8.9-5-1.6-11.4-3.4-3.2-3.5Z" fill="#FFD100"/></svg>`; }).join('')}
  </div>
`, { k: .3 });

// ---------- 04 δημοκρατία -> PODER do POVO (v2 0:17-0:21) ----------
const GCARD = (txt, x, y, w, a, size = 64) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${size * 1.9}px;background:#fbf9f5;box-shadow:0 10px 26px rgba(30,40,70,.16);transform:rotate(-1deg)" ${a}>${TT(txt, `left:0;right:0;top:${size * .38}px;text-align:center;font-size:${size}px;color:#3d3528;font-family:Lora;font-style:italic`)}</div>`;
SP(16.05, 'paper2', `
  <div ${A('fade', 16.1, .3, '18.0:0:.3')}>${GCARD('<span ' + A('type', 16.96, .8) + '>δημοκρατία</span>', 1150, 90, 640, '', 70)}</div>
  ${GCARD('δῆμος <span style="font-family:Raleway;font-style:normal;font-weight:800;color:#e32636;font-size:46px">· povo</span>', 1060, 80, 420, A('drop', 18.0, .45), 56)}
  ${GCARD('κράτος <span style="font-family:Raleway;font-style:normal;font-weight:800;color:#1f4f9d;font-size:46px">· poder</span>', 1500, 100, 400, A('drop', 18.15, .45), 56)}
  ${TT('PODER', 'left:70px;top:260px;font-size:250px;font-weight:900;color:' + RED + ';letter-spacing:-.02em', A('slam', 18.76, .35))}
  ${TT('do', 'left:80px;top:630px;font-size:96px;font-weight:700;color:' + BLUE, A('up', 19.4, .35))}
  ${TT('POVO', 'left:250px;top:540px;font-size:250px;font-weight:900;color:' + BLUE + ';letter-spacing:-.02em', A('slam', 19.84, .35))}
  <svg class="sv" viewBox="0 0 900 60" style="left:240px;top:830px;width:900px;height:60px"><path d="M10 40 C 300 20, 600 30, 880 24" class="ln r" style="stroke-width:10" pathLength="1" ${A('draw', 20.1, .5)}/></svg>
  ${POL('punhos', 1240, 470, 560, 330, 3, 'arquivo · 1990/91', A('drop', 19.95, .5))}
`);

// ---------- 05 O poder político tem origem nos cidadãos (v2 navy title + citizens' photos) ----------
const FC = ['m1', 'expressar', 'a_conh', 'm4', 'a_resp', 'm11', 'm3', 'participar'];
SP(21.1, NAVYBG, `
  ${TT('Num regime democrático,', 'left:92px;top:22px;font-size:42px;font-weight:300;color:#fff', A('up', 21.15, .45))}
  ${TT('O poder político', 'left:88px;top:105px;font-size:118px;font-weight:800;color:#fff', A('up', 22.5, .45))}
  ${TT('tem origem nos <span style="color:' + SAL + '">cidadãos.</span>', 'left:88px;top:250px;font-size:118px;font-weight:800;color:#fff', A('up', 23.22, .45))}
  ${FC.map((im, i) => { const x = 95 + i * 222; return `<div style="position:absolute;left:${x}px;top:${520 + (i % 2) * 70}px;width:200px;transform:rotate(${[-3, 2, -1.5, 3, -2.5, 1.5, -2, 2.5][i]}deg);background:#fdfcf9;padding:10px 10px 34px;box-shadow:0 14px 30px rgba(0,0,0,.35)" ${A('pop', (23.45 + i * .07).toFixed(2), .4)}><div style="height:200px;overflow:hidden"><img src="img/${im}.jpg" style="width:100%;height:100%;object-fit:cover"></div></div>`; }).join('')}
`);

// ---------- 06 que participam (navy, two polaroids) ----------
SP(24.95, NAVYBG, `
  ${TT('que participam', 'left:88px;top:95px;font-size:118px;font-weight:800;color:#fff', A('up', 24.98, .45))}
  ${TT('na sua organização e no seu exercício', 'left:92px;top:245px;font-size:50px;font-weight:300;color:#fff', A('up', 25.5, .45))}
  ${POL('mesa', 110, 380, 800, 470, -2.5, 'na organização', A('drop', 25.8, .5), 'membros de mesa, delegados')}
  ${POL('voto', 1000, 400, 800, 450, 2, 'e no exercício', A('drop', 27.2, .5), 'o voto')}
`);

// ---------- 07 nos termos da Constituição e da Lei ----------
SP(28.25, 'paper2', `
  <div style="position:absolute;left:250px;top:150px;width:470px;height:650px;transform:rotate(-4deg);box-shadow:0 30px 60px rgba(30,40,70,.35)" ${A('drop', 28.36, .5)}>${P('c92b', '')}</div>
  ${TT('nos termos da', 'left:860px;top:330px;font-size:60px;font-weight:600;color:#1b2a40', A('up', 28.5, .4))}
  ${TT('Constituição', 'left:850px;top:410px;font-size:130px;font-weight:900;color:' + BLUE, A('up', 29.0, .4))}
  ${TT('e da <span style="color:' + RED + '">Lei.</span>', 'left:850px;top:560px;font-size:130px;font-weight:900;color:' + BLUE, A('up', 29.8, .4))}
  ${ICON(IC.scales, 1500, 590, 170, 29.9, 'b', .05, .35)}
`);

// ---------- 08 Cabo Verde map (the original v2 islands) ----------
SP(31.15, 'paper2', `
  <img src="img/isl/i0.png" style="position:absolute;left:760px;top:104px;width:169px;height:131px;transform-origin:50% 50%" ${A('pop', 31.20, .4)}>
  <img src="img/isl/i1.png" style="position:absolute;left:857px;top:202px;width:107px;height:84px;transform-origin:50% 50%" ${A('pop', 31.29, .4)}>
  <img src="img/isl/i2.png" style="position:absolute;left:1608px;top:226px;width:84px;height:124px;transform-origin:50% 50%" ${A('pop', 31.38, .4)}>
  <img src="img/isl/i3.png" style="position:absolute;left:964px;top:245px;width:63px;height:55px;transform-origin:50% 50%" ${A('pop', 31.47, .4)}>
  <img src="img/isl/i4.png" style="position:absolute;left:1095px;top:288px;width:177px;height:102px;transform-origin:50% 50%" ${A('pop', 31.56, .4)}>
  <img src="img/isl/i5.png" style="position:absolute;left:1626px;top:448px;width:136px;height:122px;transform-origin:50% 50%" ${A('pop', 31.65, .4)}>
  <img src="img/isl/i6.png" style="position:absolute;left:1520px;top:776px;width:84px;height:106px;transform-origin:50% 50%" ${A('pop', 31.74, .4)}>
  <img src="img/isl/i7.png" style="position:absolute;left:1326px;top:778px;width:155px;height:184px;transform-origin:50% 50%" ${A('pop', 31.83, .4)}>
  <img src="img/isl/i8.png" style="position:absolute;left:1062px;top:878px;width:113px;height:115px;transform-origin:50% 50%" ${A('pop', 31.92, .4)}>
  <img src="img/isl/i9.png" style="position:absolute;left:964px;top:922px;width:86px;height:84px;transform-origin:50% 50%" ${A('pop', 32.01, .4)}>
  ${TT('CABO<br>VERDE', 'left:40px;top:330px;font-size:150px;line-height:.95;font-weight:900;color:' + BLUE, A('up', 31.5, .45))}
  ${TT('abertura política', 'left:46px;top:650px;font-size:50px;font-weight:700;color:#1b2a40', A('up', 32.4, .4))}
  <div class="bar" style="left:48px;top:720px;width:240px" ${A('grow', 32.6, .35)}></div>
`, { k: .75, pre: 1.0, post: .35 });

// ---------- 09 1990 (sepia archive, outlined year — v2 exact) ----------
const SEPIA = 'filter:grayscale(1) sepia(.35) contrast(1.08) brightness(.92)';
SP(33.44, 'dark', `
  <div class="ph" style="${SEPIA}">${P('arq1990w', '33.2 35.4 1.0 1.05 0 -6')}</div>
  <div style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.45),rgba(0,0,0,0) 40%)"></div>
  ${TT('1990', 'right:140px;top:250px;font-size:220px;font-weight:900;color:transparent;-webkit-text-stroke:4px #fff', A('slam', 33.6, .35))}
  ${TT('Abertura política.', 'left:140px;bottom:120px;font-size:44px;font-weight:700;color:#fff', A('up', 33.8, .4))}
`, { full: 1 });
// ---------- 10 primeiras eleições + 1991 box + Voz di Povo clipping ----------
SP(35.06, 'dark', `
  <div class="ph" style="${SEPIA}">${P('praca', '34.8 39.6 1.06 1.16 10 0')}</div>
  <div style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.5),rgba(0,0,0,0) 40%)"></div>
  ${TT('Primeiras eleições pluralistas.', 'left:140px;bottom:120px;font-size:44px;font-weight:700;color:#fff', A('up', 35.52, .4))}
  <div style="position:absolute;left:0;top:560px;width:1010px;height:250px;background:#1f4f9d;overflow:hidden" ${A('wipe', 37.5, .45)}>
    ${TT('13 de janeiro de', 'left:140px;top:26px;font-size:40px;font-weight:700;color:#fff', '')}
    ${TT('1991', 'left:134px;top:62px;font-size:190px;font-weight:900;color:#fff', '')}</div>
  <div style="position:absolute;left:1040px;top:120px;width:740px;padding:14px 16px 46px;background:#fbf9f5;transform:rotate(2deg);box-shadow:0 18px 40px rgba(0,0,0,.4)" ${A('drop', 38.2, .5)}>
    <div style="height:136px;overflow:hidden;filter:grayscale(1) contrast(1.2)">${P('voz', '')}</div>
    ${TT('Voz di Povo · 15 de janeiro de 1991', 'left:18px;bottom:10px;font-size:26px;font-weight:800;color:' + BLUE, '')}
    <div style="position:absolute;left:50%;top:-24px;width:160px;height:46px;transform:translateX(-50%) rotate(-2deg);background:rgba(227,38,54,.93)"></div></div>
`, { k: .15, full: 1 });
// ---------- 11 uma nova etapa (polaroid on the board) ----------
SP(39.55, 'paper2', `
  ${POL('p15', 260, 110, 1400, 720, -1.5, 'uma nova etapa', A('zin', 39.6, .5), 'Assembleia Nacional, 1991 · arquivo')}
`);

// ---------- 12 Constituição de 1992 (cover smaller + text + stamp) ----------
SP(42.35, 'paper2', `
  <div style="position:absolute;left:190px;top:120px;width:530px;height:730px;transform:rotate(-3deg);box-shadow:0 34px 70px rgba(30,40,70,.38)" ${A('drop', 42.44, .55)}>${P('const', '')}</div>
  ${TT('A Constituição', 'left:850px;top:200px;font-size:110px;font-weight:900;color:' + BLUE, A('up', 42.68, .45))}
  ${TT('de 1992', 'left:855px;top:335px;font-size:84px;font-weight:900;color:' + RED, A('up', 43.14, .4))}
  ${TT('consagrou os princípios', 'left:855px;top:470px;font-size:56px;font-weight:600;color:#1b2a40', A('up', 43.66, .4))}
  ${TT('fundamentais do', 'left:855px;top:540px;font-size:56px;font-weight:600;color:#1b2a40', A('up', 44.24, .4))}
  <div class="stamp" style="left:850px;top:660px;font-size:72px" ${A('stamp', 45.98, .35)}>Estado de Direito<br>Democrático</div>
`);

// ---------- 13 doc card: a soberania pertence ao povo (v2 0:48-0:52) ----------
const DOC = (inner, a = '') => `<div style="position:absolute;left:210px;top:70px;width:1500px;height:940px;background:#fdfcf9;transform:rotate(-1deg);box-shadow:0 26px 60px rgba(30,40,70,.25)" ${a}>
  ${TT('C O N S T I T U I Ç Ã O', 'left:100px;top:70px;font-size:24px;font-weight:800;color:' + RED, '')}
  <div style="position:absolute;left:100px;top:120px;width:1250px;height:12px;border-radius:6px;background:#e2ddd2"></div><div style="position:absolute;left:100px;top:150px;width:900px;height:12px;border-radius:6px;background:#e2ddd2"></div>
  ${inner}</div>`;
SP(47.86, 'paper2', DOC(`
  ${TT('A nossa Constituição estabelece que', 'left:100px;top:210px;font-size:44px;font-weight:600;color:#4a5a78', A('up', 48.0, .4))}
  ${TT('A soberania', 'left:96px;top:300px;font-size:130px;font-weight:900;color:' + BLUE, A('type', 49.75, .55))}
  ${TT('pertence ao povo.', 'left:96px;top:450px;font-size:130px;font-weight:900;color:' + BLUE, A('type', 50.15, .8))}
  <svg class="sv" viewBox="0 0 1200 40" style="left:96px;top:610px;width:1200px;height:40px"><path d="M5 25 C 400 10, 800 18, 1190 12" class="ln r" style="stroke-width:10" pathLength="1" ${A('draw', 50.62, .5)}/></svg>
  ${POL('voto', 120, 650, 330, 150, -2, 'votar', A('drop', 50.3, .45), '', 'r')}
  ${POL('m6', 520, 660, 330, 150, 1.5, 'dar a opinião', A('drop', 50.48, .45), '', 'b')}
  ${POL('a_part', 920, 650, 330, 150, -1, 'participar', A('drop', 50.66, .45), '', 'r')}
`, A('zin', 47.86, .5)));
// ---------- 14 O Estado está subordinado (doc + hierarchy) ----------
SP(51.9, 'paper2', DOC(`
  ${TT('Estabelece também que', 'left:100px;top:210px;font-size:44px;font-weight:600;color:#4a5a78', A('up', 51.95, .4))}
  <div style="position:absolute;left:1060px;top:230px;width:380px;height:130px;border-radius:16px;background:${BLUE}" ${A('drop', 52.32, .45)}>${ICON(IC.constit, 18, 18, 94, 52.4, '', .04, .3)}${TT('Constituição<br>e Lei', 'left:120px;top:22px;font-size:38px;line-height:1.05;font-weight:900;color:#fff', '')}</div>
  <svg class="sv" viewBox="0 0 100 140" style="left:1200px;top:372px;width:100px;height:110px"><path d="M50 130 V10 M20 40 L50 10 L80 40" class="ln r" style="stroke-width:12" pathLength="1" ${A('draw', 53.54, .4)}/></svg>
  <div style="position:absolute;left:1090px;top:490px;width:320px;height:120px;border-radius:16px;background:#fff;box-shadow:0 10px 24px rgba(30,40,70,.18)" ${A('up', 53.04, .4)}>${ICON(IC.palace, 20, 12, 96, 53.1, 'b', .04, .3)}${TT('Estado', 'left:130px;top:30px;font-size:54px;font-weight:900;color:' + BLUE, '')}</div>
  ${TT('O Estado está subordinado', 'left:96px;top:380px;font-size:66px;font-weight:900;color:' + BLUE, A('type', 53.1, 1.1))}
  ${TT('à Constituição e à Lei.', 'left:96px;top:470px;font-size:66px;font-weight:900;color:' + BLUE, A('type', 54.3, 1.0))}
  ${[['pr', 'Presidente'], ['an', 'Assembleia'], ['gov', 'Governo'], ['stj', 'Tribunais']].map(([im, c], i) => POL(im, 100 + i * 300, 630, 250, 120, [-2, 1.5, -1, 2][i], c, A('drop', (55.3 + i * .18).toFixed(2), .45), '', i % 2 ? 'b' : 'r')).join('')}
  ${TT('todos cumprem as mesmas regras.', 'left:100px;top:858px;font-size:40px;font-weight:800;color:' + RED, A('up', 56.1, .4))}
`));

// ---------- 15 Ninguém está acima da lei (v2 layout, blue instead of red) ----------
SP(57.0, 'dark', `
  <div style="position:absolute;inset:0;background:#1f4f9d"></div>
  <div style="position:absolute;left:860px;top:0;width:1060px;height:1080px;overflow:hidden"><div class="ph" style="filter:grayscale(1) contrast(1.15)">${P('stj', '56.8 63 1.04 1.12 0 0')}</div><div style="position:absolute;inset:0;background:#1f4f9d;mix-blend-mode:multiply;opacity:.85"></div>
    <div style="position:absolute;inset:0;background:linear-gradient(90deg,#1f4f9d 0%,rgba(31,79,157,0) 35%)"></div></div>
  ${TT('NINGUÉM', 'left:140px;top:150px;font-size:160px;font-weight:900;color:#fff', A('slam', 58.0, .35))}
  ${TT('ESTÁ ACIMA<br>DA LEI.', 'left:146px;top:345px;font-size:88px;line-height:1.02;font-weight:900;color:#fff', A('up', 58.58, .4))}
  <svg class="sv" viewBox="0 0 600 30" style="left:146px;top:550px;width:600px;height:30px"><path d="M5 18 C 200 10, 400 14, 590 10" class="ln" style="stroke-width:9" pathLength="1" ${A('draw', 59.2, .45)}/></svg>
  ${TT('incluindo quem exerce o poder político.', 'left:148px;top:610px;font-size:42px;font-weight:600;color:#fff', A('up', 59.8, .4))}
  ${ICON(IC.scales, 150, 730, 190, 60.6, '', .06, .45)}
`, { full: 1 });

// ---------- 16 princípios: tiles rise on the v2 base, then the pediment (temple) ----------
const PIM = ['mob', 'expressar', 'igual', 'm6', 'an', 'stj'];
const PRT = [['heart', 'Dignidade humana', 65.46, 'cada pessoa tem valor'], ['dove', 'Liberdade', 66.88, 'pensar, falar e escolher'], ['equal', 'Igualdade', 68.18, 'os mesmos direitos para todos'], ['plural', 'Pluralismo político', 69.46, 'ideias e partidos diferentes'], ['sep', 'Separação e interdependência dos poderes', 71.62, 'Legislativo · Executivo · Judicial'], ['gavel', 'Independência dos tribunais', 74.22, 'juízes livres de pressões']];
SP(63.1, 'paper2', `
  ${TT('A democracia assenta no respeito pela...', 'left:0;right:0;top:80px;text-align:center;font-size:62px;font-weight:800;color:' + BLUE, A('up', 63.2, .45, '65.2:0:.3'))}
  <div style="position:absolute;left:60px;top:925px;width:1800px;height:26px;background:#1f4f9d" ${A('grow', 63.84, .6)}></div>
  <div style="position:absolute;left:90px;top:900px;width:1740px;height:26px;background:#2d5fab" ${A('grow', 64.2, .6)}></div>
  ${PRT.map(([ic, lab, t, ex], i) => { const nx = PRT[i + 1] ? PRT[i + 1][2] : 76.3; const x = 105 + i * 290;
    return `${TT(lab, 'left:0;right:0;top:70px;text-align:center;font-size:' + (lab.length > 30 ? 56 : 68) + 'px;font-weight:800;color:' + BLUE, A('up', t, .35, `${(nx - .2).toFixed(2)}:0:.2`))}
    ${TT(ex, 'left:0;right:0;top:170px;text-align:center;font-size:40px;font-weight:600;color:#4a5a78', A('up', t + .15, .35, `${(nx - .2).toFixed(2)}:0:.2`))}
    <div style="position:absolute;left:${x}px;top:390px;width:250px;height:510px;transform-origin:50% 100%" data-xf="0 60 .2 0 0 1" ${A('xf', t - .05, .45)}>
      <div style="position:absolute;inset:0;border-radius:14px 14px 0 0;background:linear-gradient(180deg,#e8323f,#c4141f);box-shadow:0 14px 30px rgba(30,40,70,.25)"></div>
      <div style="position:absolute;left:0;top:0;width:250px;height:330px;border-radius:14px 14px 0 0;overflow:hidden" ${A('fade', t + .2, .4)}>${P(PIM[i], `${t} ${t + 12} 1.0 1.12 0 0`)}<div style="position:absolute;inset:0;background:linear-gradient(0deg,#c4141f 0%,rgba(196,20,31,.0) 45%)"></div></div>
      <div style="position:absolute;inset:0;border-radius:14px 14px 0 0;background:linear-gradient(180deg,rgba(58,111,191,.55),#1f4f9d 62%)" ${A('fade', nx - .1, .35)}></div>
      ${ICON(IC[ic], 75, 300, 100, t + .05, '', .04, .35)}
      ${TT(lab.split(' ')[0].toUpperCase(), 'left:0;right:0;top:420px;text-align:center;font-size:' + (lab.split(' ')[0].length > 11 ? 24 : 30) + 'px;font-weight:900;color:#fff', '')}</div>`; }).join('')}
  <svg class="sv" viewBox="0 0 1800 240" style="left:60px;top:180px;width:1800px;height:240px"><path d="M30 225 L900 20 L1770 225 Z" fill="#1f4f9d" stroke="#1f4f9d" stroke-width="6" ${A('drop', 76.32, .5)}/><path d="M60 232 H1740" class="ln r" style="stroke-width:12" pathLength="1" ${A('draw', 77.72, .5)}/></svg>
  ${TT('Protegem os cidadãos e garantem o <span style="color:' + RED + '">equilíbrio das instituições.</span>', 'left:0;right:0;top:985px;text-align:center;font-size:48px;font-weight:800;color:' + BLUE, A('up', 77.7, .45))}
`);

// ---------- 17 Órgãos de soberania: v2 tiles with the real buildings inside ----------
const OGT = [['pr', 'palace', 'Presidente da<br>República', 'Palácio do Plateau', 85.56], ['an', 'hemi', 'Assembleia<br>Nacional', 'Achada Santo António', 87.46], ['gov', 'build', 'Governo', 'Palácio do Governo', 89.06], ['stj', 'scales', 'Tribunais', 'Supremo Tribunal de Justiça', 90.6]];
SP(83.0, NAVYBG, `
  ${TT('ÓRGÃOS DE <span style="color:' + SAL + '">SOBERANIA</span>', 'left:20px;top:52px;font-size:118px;font-weight:900;color:#fff', A('up', 84.02, .45))}
  ${OGT.map(([img, ic, lab, place, t], i) => { const x = 20 + i * 477; const nx = OGT[i + 1] ? OGT[i + 1][4] : 91.6;
    return `<div style="position:absolute;left:${x}px;top:288px;width:396px;height:584px;border-radius:16px;overflow:hidden;border:2px solid rgba(255,255,255,.25);background:rgba(255,255,255,.07)" ${A('pop', (84.6 + i * .1).toFixed(2), .4)}>
      <div style="position:absolute;inset:0;opacity:0" ${A('fade', t - .05, .35)}>${P(img, `${t} ${t + 10} 1.0 1.1 0 0`)}<div style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(10,30,70,.92) 0%,rgba(10,30,70,.25) 55%,rgba(10,30,70,.1))"></div></div>
      <div style="position:absolute;inset:0;background:#1a4690;mix-blend-mode:multiply" data-a="fade ${nx} .4" data-o="91.7:0:.4"></div>
      ${ICON(IC[ic], 118, 70, 160, 84.7 + i * .1, '', .03, .3)}
      ${TT(lab, 'left:0;right:0;bottom:70px;text-align:center;font-size:44px;font-weight:800;color:#fff;white-space:normal;line-height:1.1', '')}
      ${TT(place, 'left:0;right:0;bottom:26px;text-align:center;font-size:22px;font-weight:600;color:#cfe0ff', A('fade', t + .2, .4))}</div>
      <svg class="sv" viewBox="0 0 416 604" style="left:${x - 10}px;top:278px;width:416px;height:604px"><rect x="5" y="5" width="406" height="594" rx="20" class="ln r" style="stroke-width:7" pathLength="1" ${A('draw', (94.86 + i * .12).toFixed(2), .6)}/></svg>`; }).join('')}
  ${TT('Cada um exerce as suas competências, respeitando os <span style="color:' + SAL + '">limites</span> da Constituição.', 'left:24px;top:930px;font-size:44px;font-weight:700;color:#fff', A('up', 92.2, .45))}
`);

// ---------- 18 Eleições: v2 urn + real polaroids ----------
SP(97.48, 'paper2', `
  ${TT('ELEIÇÕES', 'left:40px;top:40px;font-size:130px;font-weight:900;color:' + BLUE, A('up', 97.94, .4))}
  <div style="position:absolute;left:110px;top:560px;width:430px;height:330px" ${A('pop', 98.3, .45)}>
    <div style="position:absolute;left:0;top:0;width:430px;height:36px;border-radius:6px;background:#173f86"></div>
    <div style="position:absolute;left:12px;top:36px;width:406px;height:294px;border-radius:0 0 10px 10px;background:linear-gradient(180deg,#2457a6,#1d4a94)"></div>
    <div style="position:absolute;left:12px;top:180px;width:406px;height:16px;background:#fff"></div><div style="position:absolute;left:12px;top:196px;width:406px;height:14px;background:#e10613"></div><div style="position:absolute;left:12px;top:210px;width:406px;height:16px;background:#fff"></div>
    <div style="position:absolute;left:140px;top:12px;width:150px;height:10px;border-radius:5px;background:#0d2a5e"></div></div>
  <div style="position:absolute;left:255px;top:380px;width:150px;height:190px;background:#fff;box-shadow:0 6px 14px rgba(0,0,0,.2)" ${A('drop', 100.4, .4, '101.5:0:.3')}>
    <div style="position:absolute;left:16px;top:30px;width:80px;height:8px;background:#ddd"></div><div style="position:absolute;left:16px;top:70px;width:80px;height:8px;background:#ddd"></div><div style="position:absolute;left:16px;top:110px;width:80px;height:8px;background:#ddd"></div>
    <svg class="sv" viewBox="0 0 40 40" style="left:108px;top:58px;width:30px;height:30px"><rect x="3" y="3" width="34" height="34" fill="none" stroke="#1f4f9d" stroke-width="4"/><path d="M8 8 L32 32 M32 8 L8 32" class="ln r" style="stroke-width:5" pathLength="1" ${A('draw', 100.9, .3)}/></svg></div>
  ${TT('uma das principais formas de exercício<br>da soberania popular', 'left:46px;top:200px;font-size:40px;line-height:1.2;font-weight:600;color:#4a5a78', A('up', 99.3, .4))}
  ${POL('urna', 1000, 80, 540, 340, 3, 'mesa de voto', A('drop', 98.6, .5))}
  ${POL('voto2', 1300, 470, 540, 300, -3, 'através do voto', A('drop', 102.44, .5), '', 'b')}
  ${POL('ink', 700, 560, 520, 300, 2, 'os cidadãos escolhem', A('drop', 103.62, .5), 'os seus representantes')}
`);

// ---------- 19 Sufrágio: v2 checklist + one polaroid per word (all stay) ----------
const SF = [['universal', 107.36, 'univ', 'todos, no país e na diáspora', 70, 210, -2], ['igual', 108.42, 'igual', 'uma pessoa, um voto', 690, 230, 1.5], ['direto', 109.56, 'direto', 'cada um vota por si', 1310, 210, -1.5], ['secreto', 110.66, 'secreto', 'na cabine, sozinho', 370, 610, 1.5], ['periódico', 111.96, 'period', 'eleições regulares, desde 1991', 1000, 600, -1.5]];
function MAPM(t) {
  const Wd = window.WORLD, Pp = Wd.P; let o = `<path d="${Wd.land}" fill="#2a5aa5"/>`;
  ['Lisboa', 'Boston', 'Roterdão', 'Paris', 'Dakar'].forEach((c, i) => { const [x, y] = Pp[c], [cx, cy] = Pp.CV, mx = (x + cx) / 2, my = Math.min(y, cy) - 160;
    o += `<path d="M${cx} ${cy} Q${mx} ${my} ${x} ${y}" class="ln r" style="stroke-width:9" pathLength="1" ${A('draw', (t + .05 + i * .07).toFixed(2), .45)}/><circle cx="${x}" cy="${y}" r="16" fill="#fff"/>`; });
  o += `<circle cx="${Pp.CV[0]}" cy="${Pp.CV[1]}" r="22" fill="#E30613"/>`;
  return `<div style="position:absolute;inset:0;background:#0d2f66"><svg viewBox="540 290 760 500" preserveAspectRatio="xMidYMid meet" style="position:absolute;inset:0;width:100%;height:100%">${o}</svg></div>`;
}
const YRS = t => `<div style="position:absolute;inset:0;background:radial-gradient(120% 110% at 30% 25%,#2d63b5,#0d3068)"></div>${ICON(IC.cycle, 20, 20, 120, t + .05, '', .1, .35)}${['1991', '2001', '2011', '2021'].map((y, k) => TT(y, `left:${150 + (k % 2) * 76}px;top:${40 + ((k / 2) | 0) * 50}px;font-size:34px;font-weight:900;color:#fff`, A('pop', (t + .15 + k * .08).toFixed(2), .3))).join('')}`;
SP(106.15, 'paper2', `
  ${TT('ELEIÇÕES', 'left:40px;top:40px;font-size:110px;font-weight:900;color:#c3cfe3', '')}
  ${TT('SUFRÁGIO', 'left:720px;top:40px;font-size:110px;font-weight:900;color:' + RED, A('slam', 106.42, .35))}
  ${SF.map(([w, t, img, ex, x, y, r]) => POL(img, x, y, 540, 250, r, w, A('drop', (t - .15).toFixed(2), .45), ex, 'r', P(img, `${t} ${t + 6} 1.03 1.1 0 0`))).join('')}
`);

// ---------- 20 Mas a democracia não se resume às eleições (board recap -> note card) ----------
SP(113.16, 'paper2', `
  <div style="position:absolute;left:260px;top:170px;width:1400px;height:740px;background:#fdfcf9;transform:rotate(1deg);box-shadow:0 26px 60px rgba(30,40,70,.25)">
    ${ICON(IC.urn, 90, 200, 330, 113.3, 'b', .05, .4)}
    ${TT('Mas a democracia', 'left:500px;top:190px;font-size:84px;font-weight:800;color:' + BLUE, A('up', 113.4, .4))}
    ${TT('<span style="color:' + RED + '">não</span> se resume', 'left:500px;top:310px;font-size:110px;font-weight:900;color:' + BLUE, A('up', 114.7, .4))}
    ${TT('às eleições.', 'left:500px;top:450px;font-size:110px;font-weight:900;color:' + BLUE, A('up', 115.4, .4))}
    <div style="position:absolute;left:50%;top:-24px;width:200px;height:48px;transform:translateX(-50%);background:rgba(227,38,54,.93)"></div></div>
`, { k: .7, pre: .5, post: .4 });

// ---------- 21 Participar / Respeitar / Conhecer / Acompanhar (v2 tiles + photos) ----------
const AC = [['a_part', 'people', 'Participar', 'na comunidade', 116.68, '#1f4f9d'], ['a_resp', 'chat', 'Respeitar', 'diferentes opiniões', 118.36, '#e32636'], ['a_conh', 'book', 'Conhecer', 'os nossos direitos', 120.38, '#2e6bc0'], ['amun', 'eye', 'Acompanhar', 'a atuação das instituições', 122.08, '#123a78']];
SP(116.4, 'paper2', `
  ${AC.map(([img, ic, w, ex, t, col], i) => { const x = 50 + i * 470; const nx = AC[i + 1] ? AC[i + 1][4] : 123.5;
    return `<div style="position:absolute;left:${x}px;top:110px;width:425px;height:640px;border-radius:14px;overflow:hidden;background:${col};box-shadow:0 22px 46px rgba(30,40,70,.28)" ${A('pop', (t - .1).toFixed(2), .45)}>
      <div class="ph" style="opacity:.8">${P(img, `${t} ${t + 8} 1.04 1.12 0 0`)}</div>
      <div style="position:absolute;inset:0;background:linear-gradient(0deg,${col} 22%,rgba(0,0,0,.05) 70%)"></div>
      ${ICON(IC[ic], 142, 380, 140, t + .05, '', .06, .35)}
      ${TT(w.toUpperCase(), 'left:0;right:0;top:540px;text-align:center;font-size:44px;font-weight:900;color:#fff', '')}
      <div style="position:absolute;inset:0;background:rgba(243,240,234,.55)" data-a="fade ${nx} .35" data-o="123.6:0:.4"></div></div>
      ${TT(w + ' <span style="color:' + RED + '">' + ex + '</span>', 'left:0;right:0;top:820px;text-align:center;font-size:60px;font-weight:800;color:' + BLUE, A('up', t + .1, .35, `${(nx - .15).toFixed(2)}:0:.2`))}`; }).join('')}
  ${TT('também são formas de exercer a <span style="color:' + RED + '">cidadania.</span>', 'left:0;right:0;top:820px;text-align:center;font-size:64px;font-weight:800;color:' + BLUE, A('up', 123.7, .45))}
`);

// ---------- 22 Conhecer a democracia (board) ----------
SP(126.44, 'paper2', `
  ${POL('fin', 120, 150, 980, 620, -2, 'enquanto cidadãos', A('zin', 126.5, .5))}
  ${TT('Conhecer a<br>democracia', 'left:1220px;top:230px;font-size:96px;line-height:1.02;font-weight:900;color:' + BLUE, A('up', 126.6, .45))}
  ${TT('é compreender', 'left:1224px;top:470px;font-size:56px;font-weight:600;color:#1b2a40', A('up', 128.0, .4))}
  ${TT('o nosso <span style="color:' + RED + '">papel.</span>', 'left:1224px;top:545px;font-size:70px;font-weight:900;color:' + BLUE, A('up', 128.84, .4))}
`, { k: .7, pre: .9, post: .35 });

// ---------- 23 Uma responsabilidade de todos (v2 card) ----------
SP(130.26, NAVYBG, `
  <div style="position:absolute;left:110px;top:90px;width:1700px;height:900px;border:10px solid #fff"></div>
  ${TT('A democracia é', 'left:0;right:0;top:230px;text-align:center;font-size:64px;font-weight:300;color:#fff', A('up', 130.8, .4))}
  ${TT('Uma responsabilidade', 'left:0;right:0;top:330px;text-align:center;font-size:120px;font-weight:800;color:#fff', A('up', 131.44, .45))}
  ${TT('de todos.', 'left:0;right:0;top:490px;text-align:center;font-size:140px;font-weight:900;color:' + SAL, A('slam', 132.06, .35))}
  ${['univ', 'm10', 'expressar', 'voto', 'm6', 'fila', 'm12', 'igual'].map((im, i) => `<div style="position:absolute;left:${300 + i * 165}px;top:770px;width:140px;height:140px;border-radius:50%;overflow:hidden;border:5px solid #fff;box-shadow:0 10px 24px rgba(0,0,0,.35)" ${A('pop', (132.3 + i * .1).toFixed(2), .4)}><img src="img/${im}.jpg" style="width:100%;height:100%;object-fit:cover"></div>`).join('')}
`, { k: .55, pre: .9, post: .3 });

// ---------- 24 Conheça. Compreenda. Participe. (v2 exact) ----------
SP(133.95, NAVYBG, `
  ${TT('Conheça.', 'left:0;right:0;top:200px;text-align:center;font-size:170px;font-weight:900;color:#fff', A('up', 134.3, .45))}
  ${TT('Compreenda.', 'left:0;right:0;top:380px;text-align:center;font-size:170px;font-weight:900;color:#fff', A('up', 135.3, .45))}
  ${TT('Participe.', 'left:0;right:0;top:560px;text-align:center;font-size:170px;font-weight:900;color:' + SAL, A('slam', 136.74, .35))}
  <img src="img/logo_w.png" style="position:absolute;left:50%;top:850px;width:420px;transform:translateX(-50%)" data-tf="translateX(-50%)" ${A('fade', 137.3, .7)}>
`);

// decorative polaroids scattered on the board (seen in pull-backs, like v2)
window.DECOR = ['m1', 'm2', 'm5', 'm6', 'm8', 'm10', 'm12', 'punhos', 'mesa', 'igual', 'a_part', 'a_resp', 'secreto', 'direto'];
