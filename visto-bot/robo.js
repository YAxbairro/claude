// Robô de marcação E-VISA — versão "humano no fim".
// O robô: entra, vigia as vagas, preenche tudo e CHAMA-TE.
// O robô NUNCA: resolve reCAPTCHA, carrega em Confirmar/Submeter, ou atualiza em excesso.
//
// Uso:
//   node robo.js            -> espera pela hora de início (dados.json > horario.inicio)
//   node robo.js --agora    -> começa já (para ensaios)
//   node robo.js --dados=outro.json --sair-ao-encontrar   (usado nos testes)

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { alertar } = require('./alertas');

const DIR = __dirname;
const args = process.argv.slice(2);
const AGORA = args.includes('--agora');
const SAIR_AO_ENCONTRAR = args.includes('--sair-ao-encontrar');
const ficheiroDados = (args.find((a) => a.startsWith('--dados=')) || '').split('=')[1] || path.join(DIR, 'dados.json');

// ---------- utilitários ----------
fs.mkdirSync(path.join(DIR, 'logs'), { recursive: true });
fs.mkdirSync(path.join(DIR, 'capturas'), { recursive: true });
const hoje = new Date().toISOString().slice(0, 10);
const ficheiroLog = path.join(DIR, 'logs', `robo-${hoje}.log`);
function log(...m) {
  const linha = `[${new Date().toLocaleTimeString('pt-PT')}] ${m.join(' ')}`;
  console.log(linha);
  fs.appendFileSync(ficheiroLog, linha + '\n');
}
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
function horaHoje(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
}
function pendente(v) {
  return typeof v !== 'string' || v.trim() === '' || v.includes('PREENCHER');
}

if (!fs.existsSync(ficheiroDados)) {
  console.error(`Falta o ficheiro ${ficheiroDados}. Copia dados.exemplo.json para dados.json e preenche.`);
  process.exit(1);
}
const dados = JSON.parse(fs.readFileSync(ficheiroDados, 'utf8'));
const P = dados.portal;

function preencherModelo(v) {
  return String(v).replace(/\{\{([\w.]+)\}\}/g, (_, chave) => {
    const val = chave.split('.').reduce((o, k) => (o ? o[k] : undefined), dados);
    if (val === undefined) throw new Error(`Campo {{${chave}}} não existe no dados.json`);
    return val;
  });
}

async function captura(page, nome) {
  const f = path.join(DIR, 'capturas', `${Date.now()}-${nome}.png`);
  await page.screenshot({ path: f }).catch(() => {}); // sem fullPage: o fullPage desalinhava os cliques seguintes
  return f;
}

// ---------- navegador ----------
async function abrirNavegador() {
  const perfil = process.env.VISTO_PERFIL || path.join(DIR, 'perfil-chrome'); // guarda cookies: menos logins, menos reCAPTCHA
  const headless = process.env.VISTO_HEADLESS === '1';
  // Em modo invisível (só nos testes) usa um ecrã fixo; no teu PC a janela abre maximizada.
  const base = headless
    ? { headless, viewport: { width: 1366, height: 900 }, locale: 'pt-PT' }
    : { headless, viewport: null, locale: 'pt-PT', args: ['--start-maximized'] };
  // Por defeito usa o Chromium do Playwright (testado). "canal": "chrome" no dados.json usa o Chrome instalado.
  const canal = process.env.VISTO_CANAL || (dados.navegador && dados.navegador.canal) || 'chromium';
  if (canal === 'chrome') {
    try {
      return await chromium.launchPersistentContext(perfil, { ...base, channel: 'chrome' });
    } catch (e) {
      log('Chrome não encontrado, a usar o Chromium do Playwright.');
    }
  }
  return chromium.launchPersistentContext(perfil, base);
}

// ---------- login ----------
async function visivel(page, seletor, ms = 1500) {
  if (pendente(seletor)) return false;
  return page.locator(seletor).first().isVisible({ timeout: ms }).catch(() => false);
}

let ultimoAvisoLogin = 0;
async function garantirLogin(page) {
  if (await visivel(page, P.login.sinal_logado)) return true;
  if (!(await visivel(page, P.login.campo_utilizador))) {
    await page.goto(P.url_inicio, { waitUntil: 'domcontentloaded', timeout: 60000 });
    if (await visivel(page, P.login.sinal_logado, 4000)) return true;
  }
  if (await visivel(page, P.login.campo_utilizador, 4000)) {
    log('A fazer login...');
    await page.locator(P.login.campo_utilizador).first().fill(dados.conta.utilizador);
    await page.locator(P.login.campo_senha).first().fill(dados.conta.senha);
    await page.locator(P.login.botao_entrar).first().click();
    if (await visivel(page, P.login.sinal_logado, 10000)) {
      log('Login feito.');
      return true;
    }
  }
  // Não entrou: provavelmente o reCAPTCHA pediu imagens. Chama o Yax (no máximo de 10 em 10 min).
  if (Date.now() - ultimoAvisoLogin > 10 * 60000) {
    ultimoAvisoLogin = Date.now();
    await captura(page, 'login-bloqueado');
    await alertar(
      dados.alertas,
      '🔐 E-VISA: preciso de ti no login',
      'O reCAPTCHA pediu verificação. Abre o PC no Chrome Remote Desktop, resolve e faz login. Eu continuo sozinho a seguir.',
      { log }
    );
  }
  log('À espera que faças login (verifico de 10 em 10 s)...');
  for (let i = 0; i < 90; i++) {
    await dormir(10000);
    if (await visivel(page, P.login.sinal_logado)) {
      log('Login detetado. A continuar.');
      return true;
    }
  }
  return false;
}

// ---------- passos ----------
async function executarPasso(page, passo, { naReserva = false } = {}) {
  let seletor = passo.seletor === 'PRIMEIRA_DATA_LIVRE' ? P.seletor_vaga_livre : passo.seletor;
  if (passo.acao === 'ir') return page.goto(preencherModelo(passo.url), { waitUntil: 'domcontentloaded' });
  if (passo.acao === 'esperar') return dormir(passo.ms || 1000);
  if (pendente(seletor)) throw new Error(`Passo por configurar: ${JSON.stringify(passo)}`);
  const alvo = page.locator(seletor).first();
  await alvo.waitFor({ state: 'visible', timeout: passo.timeout || 15000 });

  if (passo.acao === 'clicar') {
    if (naReserva) {
      // Trava de segurança: nunca carrega no botão final.
      const texto = ((await alvo.innerText().catch(() => '')) + ' ' + ((await alvo.getAttribute('value')) || '')).toLowerCase();
      const proibido = (P.textos_proibidos || []).find((t) => texto.includes(t.toLowerCase()));
      if (proibido) {
        log(`TRAVA: não carrego em "${texto.trim()}" — isso é contigo.`);
        return 'parar';
      }
    }
    const antes = page.url();
    await alvo.click();
    // Na reserva não espera mudança de página (cada segundo conta), salvo se o passo tiver "navega": true.
    // E nunca repete o clique na reserva (podia desmarcar a data escolhida).
    if (passo.navega ?? !naReserva) {
      // espera que a página mude (até 5 s); se não mudar, é uma página que atualiza sem mudar de endereço
      const mudou = () =>
        page
          .waitForURL((u) => u.toString() !== antes, { timeout: passo.espera_navegacao_ms || 5000 })
          .then(() => true)
          .catch(() => false);
      if (!(await mudou()) && !naReserva) {
        // às vezes o Chrome ignora o clique simulado: tenta de novo com um clique "do próprio site"
        await alvo.evaluate((el) => el.click()).catch(() => {});
        await mudou();
      }
    }
  } else if (passo.acao === 'preencher') {
    await alvo.fill(preencherModelo(passo.valor), { timeout: 5000 });
  } else if (passo.acao === 'selecionar') {
    await alvo.selectOption({ label: preencherModelo(passo.valor) }).catch(() => alvo.selectOption(preencherModelo(passo.valor)));
  } else {
    throw new Error(`Ação desconhecida: ${passo.acao}`);
  }
  await page.waitForTimeout(passo.espera_ms || 800);
  await page.waitForLoadState('domcontentloaded').catch(() => {});
}

async function irParaVagas(page) {
  if (!pendente(P.url_vagas)) return page.goto(P.url_vagas, { waitUntil: 'domcontentloaded', timeout: 60000 });
  for (const passo of P.passos_ate_vagas) await executarPasso(page, passo);
}

async function estadoDasVagas(page) {
  const e = await lerEstado(page);
  if (e !== 'desconhecido') return e;
  await dormir(2500); // página pode ainda estar a carregar
  return lerEstado(page);
}

async function lerEstado(page) {
  const texto = ((await page.locator('body').innerText().catch(() => '')) || '').toLowerCase();
  if (texto.includes('request could not be processed') || texto.includes('unable to complete your request'))
    return 'bloqueado';
  if (await visivel(page, P.seletor_vaga_livre, 1000)) return 'livre';
  if ((P.textos_sem_vagas || []).some((t) => texto.includes(t.toLowerCase()))) return 'sem';
  return 'desconhecido';
}

function comLimite(promessa, ms, msg) {
  let t;
  return Promise.race([promessa, new Promise((_, rej) => (t = setTimeout(() => rej(new Error(msg)), ms)))]).finally(() =>
    clearTimeout(t)
  );
}

// ---------- ciclo principal ----------
function intervaloAgora() {
  const agora = new Date();
  for (const j of dados.horario.janelas) if (agora < horaHoje(j.ate)) return j.segundos;
  return null; // passou a última janela
}

async function principal() {
  log('=== Robô E-VISA arrancou ===');
  if (!AGORA) {
    const inicio = horaHoje(dados.horario.inicio);
    if (new Date() < inicio) {
      log(`À espera das ${dados.horario.inicio} para começar...`);
      await dormir(inicio - new Date());
    }
  }
  const fimTeste = AGORA ? Date.now() + 20 * 60000 : null;

  let contexto = await abrirNavegador();
  let page = contexto.pages()[0] || (await contexto.newPage());
  const configurarPagina = (p) => {
    p.setDefaultTimeout(20000);
    p.setDefaultNavigationTimeout(45000);
  };
  configurarPagina(page);
  let ultimoEstado = '';
  let bloqueios = 0;
  let erros = 0;
  let avisoAntesDasDez = false;

  while (true) {
    let segundos = intervaloAgora();
    if (AGORA) segundos = Date.now() < fimTeste ? segundos || 60 : null;
    if (segundos === null) break;

    try {
      if (!(await garantirLogin(page))) {
        log('Sem login após 15 min de espera. Vou tentar de novo.');
        continue;
      }
      if (!avisoAntesDasDez && !AGORA && new Date() >= horaHoje(dados.horario.aviso_login_antes)) {
        avisoAntesDasDez = true;
        await alertar(dados.alertas, '✅ E-VISA: estou dentro e pronto', 'Login feito. Fica atento ao telemóvel às 10h00.', { log });
      }
      const estado = await comLimite(
        (async () => {
          await irParaVagas(page);
          return estadoDasVagas(page);
        })(),
        90000,
        'O ciclo demorou mais de 90 s'
      );
      erros = 0;
      if (estado !== ultimoEstado) {
        log(`Estado: ${estado} (${page.url()})`);
        if (estado === 'desconhecido') log('Texto da página: ' + ((await page.locator('body').innerText().catch(() => '')) || '').slice(0, 200).replace(/\s+/g, ' '));
        await captura(page, `estado-${estado}`);
      }

      if (estado === 'livre') {
        log('>>> VAGA ENCONTRADA! A preencher...');
        let parouNaTrava = false;
        for (const passo of P.passos_reserva) {
          if ((await executarPasso(page, passo, { naReserva: true })) === 'parar') {
            parouNaTrava = true;
            break;
          }
        }
        const f = await captura(page, 'vaga-preenchida');
        await page.bringToFront();
        await alertar(
          dados.alertas,
          '🚨 VAGA E-VISA! CONFIRMA JÁ',
          'Já preenchi tudo. Abre o PC no Chrome Remote Desktop, resolve o reCAPTCHA e carrega em Confirmar. Rápido!',
          { urgente: true, log }
        );
        log(`Preenchido (${parouNaTrava ? 'parei no botão final' : 'passos concluídos'}). Captura: ${f}`);
        log('O navegador fica aberto à tua espera. NÃO fecho nada.');
        if (SAIR_AO_ENCONTRAR) {
          await contexto.close();
          return 'livre';
        }
        await new Promise(() => {}); // fica à espera para sempre
      }

      if (estado === 'bloqueado') {
        bloqueios++;
        log(`O portal recusou o pedido (${bloqueios}x). A abrandar 2 min.`);
        if (bloqueios === 2)
          await alertar(dados.alertas, '⚠️ E-VISA bloqueou o acesso', 'O portal está a recusar pedidos. Abrandei. Se continuar, entra tu manualmente às 10h.', { log });
        await dormir(120000);
        continue;
      }
      bloqueios = 0;

      if (estado === 'desconhecido' && ultimoEstado !== 'desconhecido') {
        await alertar(dados.alertas, '❓ E-VISA: página diferente', 'Não reconheço a página das vagas. Dá uma olhadela ao PC quando puderes (ou pode ser vaga!).', { log });
      }
      ultimoEstado = estado;
    } catch (e) {
      erros++;
      log(`Erro: ${e.message.split('\n')[0]}`);
      if (/has been closed|Target closed|browser has disconnected/i.test(e.message)) {
        log('O navegador fechou. A reabrir...');
        await contexto.close().catch(() => {});
        contexto = await abrirNavegador();
        page = contexto.pages()[0] || (await contexto.newPage());
        configurarPagina(page);
        continue;
      }
      await captura(page, 'erro');
      if (erros === 3) await alertar(dados.alertas, '⚠️ E-VISA: o robô está com erros', e.message.slice(0, 200), { log });
    }

    const variacao = (Math.random() * 2 - 1) * (dados.horario.variacao_segundos || 0);
    await dormir(Math.max(process.env.VISTO_HEADLESS === '1' ? 1 : 15, segundos + variacao) * 1000);
  }

  log('Terminou a janela de hoje sem vagas.');
  await alertar(dados.alertas, 'E-VISA: hoje não deu', 'A janela terminou sem vagas. Tentamos na próxima sexta.', { log });
  await contexto.close();
  return 'fim';
}

principal()
  .then((r) => {
    if (SAIR_AO_ENCONTRAR) process.exit(r === 'livre' ? 0 : 2);
  })
  .catch((e) => {
    log('ERRO FATAL:', e.stack || e.message);
    process.exit(1);
  });
