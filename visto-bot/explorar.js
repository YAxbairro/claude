// Modo EXPLORAR: abre o Chrome no portal e tu navegas À MÃO (login, menu, agendamento).
// Em cada página nova guarda: captura de ecrã + lista de campos/botões (com seletores).
// Depois o Claude lê a pasta capturas/explorar-* e preenche a secção "portal" do dados.json.
// Nada aqui carrega em botões: só observa. Fecha o navegador para terminar.

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const DIR = __dirname;
const pasta = path.join(DIR, 'capturas', `explorar-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}`);
fs.mkdirSync(pasta, { recursive: true });
const URL_INICIO = 'https://pedidodevistos.mne.gov.pt/VistosOnline/';

async function descrever(page) {
  return page.evaluate(() => {
    const seletor = (e) => {
      if (e.id) return `#${CSS.escape(e.id)}`;
      if (e.name) return `${e.tagName.toLowerCase()}[name="${e.name}"]`;
      const t = (e.innerText || e.value || '').trim().slice(0, 40);
      return t ? `${e.tagName.toLowerCase()}:has-text("${t}")` : e.tagName.toLowerCase();
    };
    const rotulo = (e) => {
      if (e.labels && e.labels[0]) return e.labels[0].innerText.trim();
      return e.getAttribute('aria-label') || e.placeholder || '';
    };
    const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length);
    const campos = [...document.querySelectorAll('input,select,textarea')]
      .filter((e) => vis(e) && e.type !== 'hidden')
      .map((e) => ({
        seletor: seletor(e),
        tipo: e.type || e.tagName.toLowerCase(),
        rotulo: rotulo(e),
        opcoes: e.tagName === 'SELECT' ? [...e.options].slice(0, 15).map((o) => o.text.trim()) : undefined,
      }));
    const botoes = [...document.querySelectorAll('button,a,input[type=submit],input[type=button],[role=button],td[onclick],[class*=day],[class*=dia]')]
      .filter(vis)
      .map((e) => ({ seletor: seletor(e), texto: (e.innerText || e.value || '').trim().slice(0, 60), classe: e.className?.toString().slice(0, 60) }))
      .filter((b) => b.texto || b.classe)
      .slice(0, 150);
    return {
      url: location.href,
      titulo: document.title,
      recaptcha: !!document.querySelector('iframe[src*="recaptcha"], .g-recaptcha, script[src*="recaptcha"]'),
      texto: document.body.innerText.slice(0, 3000),
      campos,
      botoes,
    };
  });
}

(async () => {
  const perfil = path.join(DIR, 'perfil-chrome');
  // Mesmo navegador e mesmo perfil do robô (assim o login feito aqui fica guardado para o robô).
  const dados = fs.existsSync(path.join(DIR, 'dados.json')) ? JSON.parse(fs.readFileSync(path.join(DIR, 'dados.json'), 'utf8')) : {};
  const canal = (dados.navegador && dados.navegador.canal) || 'chromium';
  const ctx = await chromium.launchPersistentContext(perfil, {
    headless: false,
    viewport: null,
    locale: 'pt-PT',
    args: ['--start-maximized'],
    ...(canal === 'chrome' ? { channel: 'chrome' } : {}),
  });
  const page = ctx.pages()[0] || (await ctx.newPage());
  let n = 0;
  let ultimaUrl = '';

  async function guardar(motivo) {
    try {
      await page.waitForLoadState('domcontentloaded');
      await page.waitForTimeout(1500);
      const info = await descrever(page);
      n++;
      const base = path.join(pasta, String(n).padStart(2, '0'));
      fs.writeFileSync(`${base}.json`, JSON.stringify({ motivo, ...info }, null, 2));
      await page.screenshot({ path: `${base}.png`, fullPage: true }); // aqui não há cliques do robô, pode ser página inteira
      console.log(`[${n}] ${motivo}: ${info.url}  (campos: ${info.campos.length}, botões: ${info.botoes.length}, reCAPTCHA: ${info.recaptcha ? 'SIM' : 'não'})`);
    } catch (e) {
      console.log('Não consegui guardar esta página:', e.message.split('\n')[0]);
    }
  }

  page.on('framenavigated', async (f) => {
    if (f !== page.mainFrame() || f.url() === ultimaUrl) return;
    ultimaUrl = f.url();
    await guardar('nova página');
  });

  console.log('\n=== MODO EXPLORAR ===');
  console.log('1. Faz login à mão (resolve o reCAPTCHA se aparecer).');
  console.log('2. Vai até à página onde se escolhe a DATA da marcação, passo a passo.');
  console.log('3. Em páginas que mudam sem mudar o endereço, carrega ENTER aqui no terminal para eu guardar.');
  console.log('4. NÃO confirmes nenhuma marcação. Fecha o navegador quando chegares ao calendário.\n');
  console.log(`As capturas ficam em: ${pasta}\n`);

  process.stdin.on('data', () => guardar('ENTER manual'));
  await page.goto(URL_INICIO);
  await new Promise((r) => ctx.on('close', r));
  console.log(`\nFeito. ${n} páginas guardadas em ${pasta}`);
  console.log('Agora diz ao Claude: "lê as capturas do modo explorar e configura o dados.json".');
  process.exit(0);
})();
