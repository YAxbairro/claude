// Confirmação de inscrição: um cartão de embarque (PNG) e um e-mail (HTML) por participante.
// Uso (exemplo):  NODE_PATH=$(npm root -g) node gerar.js
// Uso (real):     NODE_PATH=$(npm root -g) node gerar.js participantes.json saida-real
//   participantes.json = [{"nome": "...", "email": "...", "lingua": "fr" (opcional)}]  (não vai para o repositório)
// Os dados do evento (local, hora, links) estão em config.json.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const R = p => path.resolve(__dirname, p);
const [, , listaArg = 'exemplo.json', saidaArg = 'saida'] = process.argv;
const CFG = JSON.parse(fs.readFileSync(R('config.json'), 'utf8'));
const LISTA = listaArg === '--generico' ? [] : JSON.parse(fs.readFileSync(R(listaArg), 'utf8'));
const OUT = R(saidaArg);
const N = '#012776', L = '#ECFA4D', CR = '#FCF5E2', B3 = '#1E56C8', SKY = '#6E98E8', DK = '#011B57', TX = '#0B1B4D';
const LG = f => fs.readFileSync(R('../../materiais/00-logo/aviao/' + f), 'utf8');
const logo = LG('logo-aviao-horizontal-sobre-claro.svg').replace('<svg ', '<svg class="lg" ');
const simb = LG('simbolo-aviao-claro-transparente.svg').replace('<svg ', '<svg class="sy" ');
const ANTON = `@font-face{font-family:Anton;src:url(data:font/woff2;base64,${fs.readFileSync(R('fontes/anton.woff2')).toString('base64')}) format('woff2')}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Nome bonito: "liliana patricia DOS santos" -> "Liliana Patricia dos Santos"
const nomeBonito = s => s.trim().replace(/\s+/g, ' ').toLowerCase().split(' ')
  .map((w, i) => (i > 0 && ['da', 'de', 'do', 'das', 'dos', 'e'].includes(w)) ? w : w.replace(/(^|[.\-])(\p{L})/gu, (m, p, c) => p + c.toUpperCase())).join(' ');
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
let bars = ''; { let x = 0; const ws = [3,1,2,1,4,1,1,3,2,1,1,2,3,1,2,4,1,1,2,1,3,1,2,2,1,4,1,2,1,3,1,1,2]; for (const [i, w] of ws.entries()) { if (i % 2 == 0) bars += `<rect x="${x}" y="0" width="${w * 3}" height="200" fill="${N}"/>`; x += w * 3 + 3; } }

// ---------- CARTÃO DE EMBARQUE 1600x760 ----------
const cartao = (nome, num, label = 'PASSAGEIRO · PASSENGER') => `<html><head><meta charset="utf-8"><style>${ANTON}
*{margin:0;box-sizing:border-box}
body{width:1600px;height:760px;overflow:hidden;font-family:Inter;background:radial-gradient(1200px 800px at 85% 0%,#0A3A9E,${N} 55%,${DK});position:relative}
.c{position:absolute;left:40px;top:40px;width:1520px;height:680px;display:flex;border-radius:34px;overflow:hidden;box-shadow:0 30px 60px rgba(0,8,40,.5)}
.m{flex:1;min-width:0;background:${CR};padding:50px 60px;position:relative}
.hd{display:flex;justify-content:space-between;align-items:center}.lg{height:86px;width:auto}
.hd b{font:800 19px Inter;letter-spacing:6px;color:${N};text-align:right}.hd b i{display:block;font:400 18px Inter;letter-spacing:1px;color:${B3};font-style:normal}
small{display:block;font:800 15px Inter;letter-spacing:4px;color:${B3}}
.ps{margin-top:44px}.nm{display:inline-block;margin-top:18px;font:400 92px/1 Anton;color:${N};white-space:nowrap}
.rt{display:flex;align-items:center;gap:20px;margin-top:30px}.rt b{font:400 44px/1 Anton;color:${N}}.rt i{flex:1;border-top:3px dashed ${SKY}}.sy{width:54px;height:auto}
.fs{display:grid;grid-template-columns:1fr 1fr 1.4fr;gap:24px;margin-top:34px}.fs b{display:block;margin-top:6px;font:800 26px/1.15 Inter;color:${N}}
.s{width:420px;flex:none;background:${L};border-left:5px dashed rgba(1,39,118,.45);padding:50px 46px;display:flex;flex-direction:column}
.s small{color:${N}}.s h2{margin-top:8px;font:400 88px/1 Anton;color:${N}}.s p{margin-top:12px;font:700 22px/1.35 Inter;color:${N}}
.s .bc{margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between}.s .bc span{font:400 40px Anton;color:${N}}
.nt{position:absolute;right:400px;width:52px;height:52px;border-radius:50%;background:${N};z-index:3}
</style></head><body><div class="c"><div class="m">
<div class="hd">${logo}<b>CARTÃO DE EMBARQUE<i>Boarding pass</i></b></div>
<div class="ps"><small>${esc(label)}</small><div class="nm" id="nm">${esc(nome)}</div></div>
<div class="rt"><b>DIÁSPORA</b><i></i>${simb}<i></i><b>PRAIA</b></div>
<div class="fs"><div><small>VOO</small><b>CD 2027</b></div><div><small>DATA</small><b>${esc(CFG.data)}</b></div><div><small>DESTINO</small><b>${esc(CFG.cidade)}</b></div></div>
</div><div class="s"><small>DATA · DESTINO</small><h2>4 JAN<br>2027</h2><p>${esc(CFG.cidade)}</p><p style="margin-top:20px;font-weight:600;font-size:19px">Mostra este cartão à entrada.<br>Show this pass at the entrance.</p>
<div class="bc"><span>${num ? 'Nº ' + String(num).padStart(3, '0') : ''}</span><svg width="130" height="120" viewBox="0 0 180 200" preserveAspectRatio="none">${bars}</svg></div></div></div>
<div class="nt" style="top:12px"></div><div class="nt" style="bottom:12px"></div>
</body></html>`;

// ---------- E-MAIL (HTML simples, compatível com Gmail) ----------
const T = {
  pt: { ola: 'Olá', conf: 'A tua inscrição no <b>Conecta Diáspora 2027</b> está confirmada. Este é o teu cartão de embarque.', q: 'Quando', o: 'Onde', data: CFG.quando || CFG.data_extenso, mapa: 'ver no mapa',
    seg: CFG.local ? '' : 'O local e a hora seguem nos próximos dias.', lug: 'Os lugares são limitados. <b>Confirma que vens</b>, para guardarmos o teu lugar:', bt: 'RESPONDE A ESTE E-MAIL COM “SIM”',
    dia: 'No dia, mostra este cartão à entrada (no telemóvel serve).', wa: 'Junta-te ao grupo dos participantes no WhatsApp, onde vamos partilhar as novidades:', wl: 'entrar no grupo',
    ate: 'Até dia 4!', eq: 'Equipa Conecta Diáspora 2027', alt: 'Cartão de embarque',
    rod: 'EN · Your registration is confirmed. Please reply <b style="color:#ECFA4D">YES</b> to confirm you are coming. ' + (CFG.local ? 'Venue: Praia City Hall (Plateau), Monday 4 January, 2 pm. See you there!' : 'Venue and time will follow soon. See you on 4 January in Praia.') + '' },
  fr: { ola: 'Bonjour', conf: 'Votre inscription au <b>Conecta Diáspora 2027</b> est confirmée. Voici votre carte d’embarquement.', q: 'Quand\u00a0', o: 'Où\u00a0', data: CFG.quando_fr || '4 janvier 2027', mapa: 'voir le plan',
    seg: CFG.local ? '' : 'Le lieu et l’heure vous seront communiqués dans les prochains jours.', lug: 'Les places sont limitées. <b>Confirmez votre présence</b> pour que nous gardions votre place :', bt: 'RÉPONDEZ « OUI » À CET E-MAIL',
    dia: 'Le jour J, présentez cette carte à l’entrée (sur votre téléphone, c’est suffisant).', wa: 'Rejoignez le groupe WhatsApp des participants, où nous partagerons les nouvelles :', wl: 'rejoindre le groupe',
    ate: 'À très bientôt, le 4 janvier !', eq: 'L’équipe Conecta Diáspora 2027', alt: 'Carte d’embarquement',
    rod: 'PT · A tua inscrição está confirmada. Responde <b style="color:#ECFA4D">SIM</b> para confirmar que vens. ' + (CFG.local ? 'Local: Câmara Municipal da Praia (Plateau), segunda-feira, 4 de janeiro, 14h00.' : 'O local e a hora seguem em breve. Até dia 4, na Praia.') + '' },
};
const email = (nome, img, lang = 'pt') => {
  const pn = nome.split(' ')[0], t = T[lang] || T.pt;
  return `<div style="padding:24px 0;font-family:Arial,Helvetica,sans-serif;color:${TX}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#F4F1E8" style="background-color:#F4F1E8"><tr><td align="center" style="padding:24px 0">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:14px;overflow:hidden">
<tr><td><img src="${img}" width="600" alt="${t.alt} Conecta Diáspora 2027 — ${esc(nome)}" style="display:block;width:100%;height:auto;border:0"></td></tr>
<tr><td style="padding:28px 32px 8px;font-size:16px;line-height:1.55">
<p style="margin:0 0 14px">${t.ola} ${esc(pn)},</p>
<p style="margin:0 0 14px">${t.conf}</p>
<p style="margin:0 0 14px"><b>${t.q}:</b> ${esc(t.data)}<br><b>${t.o}:</b> ${esc(CFG.local || CFG.cidade)}${CFG.mapa && CFG.local ? ` · <a href="${esc(CFG.mapa)}" style="color:${B3}">${t.mapa}</a>` : ''}</p>
${t.seg ? `<p style="margin:0 0 14px">${t.seg}</p>` : ''}
<p style="margin:0 0 18px">${t.lug}</p>
</td></tr>
<tr><td align="center" style="padding:0 32px 22px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="${L}" style="background-color:${L};color:${N};font-weight:bold;font-size:16px;letter-spacing:1px;padding:15px 28px;border-radius:10px">${t.bt}</td></tr></table></td></tr>
<tr><td style="padding:0 32px 26px;font-size:16px;line-height:1.55">
<p style="margin:0 0 14px">${t.dia}</p>
${CFG.whatsapp && !CFG.whatsapp.startsWith('[') ? `<p style="margin:0 0 14px">${t.wa} <a href="${esc(CFG.whatsapp)}" style="color:${B3};font-weight:bold">${t.wl}</a></p>` : ''}
<p style="margin:0">${t.ate}<br><b>${t.eq}</b></p>
</td></tr>
<tr><td bgcolor="${N}" style="padding:16px 32px;background-color:${N};color:#D6DEF0;font-size:13px;line-height:1.5">${t.rod}</td></tr>
</table></td></tr></table></div>`;
};

(async () => {
  if (listaArg === '--generico') { // cartão sem nome, para a resposta automática do Jotform
    fs.mkdirSync(R('jotform'), { recursive: true });
    const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 760 } });
    await p.setContent(cartao('Bem-vindo(a) a bordo', null, 'INSCRIÇÃO RECEBIDA · REGISTRATION RECEIVED'));
    await p.evaluate(async () => { await document.fonts.ready; });
    await p.screenshot({ path: R('jotform/cartao-generico.png') }); await b.close(); console.log('ok cartão genérico'); return;
  }
  fs.mkdirSync(OUT + '/cartoes', { recursive: true }); fs.mkdirSync(OUT + '/emails', { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage();
  const resumo = [];
  for (const [i, pp] of LISTA.entries()) {
    const nome = nomeBonito(pp.nome), num = i + 1, base = `${String(num).padStart(3, '0')}-${slug(nome)}`;
    await p.setViewportSize({ width: 1600, height: 760 }); await p.setContent(cartao(nome, num));
    await p.evaluate(async () => { await document.fonts.ready; const e = document.getElementById('nm'), w = e.parentElement.clientWidth; let f = 92; while (e.getBoundingClientRect().width > w && f > 36) { f -= 2; e.style.fontSize = f + 'px'; } });
    const png = `${OUT}/cartoes/${base}.png`; await p.screenshot({ path: png });
    fs.writeFileSync(`${OUT}/emails/${base}.html`, email(nome, 'cid:att0', pp.lingua));
    resumo.push({ num, nome, email: pp.email, lingua: pp.lingua || 'pt', cartao: png, html: `${OUT}/emails/${base}.html` });
    if (i === 0) { // pré-visualização do e-mail com a imagem embutida
      const prev = email(nome, 'data:image/png;base64,' + fs.readFileSync(png).toString('base64'));
      await p.setViewportSize({ width: 680, height: 400 }); await p.setContent('<html><head><meta charset="utf-8"></head><body style="margin:0">' + prev + '</body></html>');
      await p.screenshot({ path: `${OUT}/previsualizacao-email.png`, fullPage: true });
    }
  }
  fs.writeFileSync(`${OUT}/lista.json`, JSON.stringify(resumo, null, 2));
  await b.close(); console.log('ok', resumo.length, 'participantes →', OUT);
})();
