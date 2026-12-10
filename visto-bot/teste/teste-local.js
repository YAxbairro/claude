// Teste do robô contra um portal FALSO local (não toca no E-VISA real).
// Verifica: login, deteção "sem vagas", deteção de vaga, preenchimento, e que NUNCA carrega em Confirmar.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

let pedidosVagas = 0;
let confirmou = false;
const pag = (corpo) => `<!doctype html><html><body>${corpo}</body></html>`;

const srv = http.createServer((req, res) => {
  const logado = (req.headers.cookie || '').includes('sessao=1');
  if (process.env.DBG) console.log('SERVIDOR', req.method, req.url, logado ? 'logado' : 'anónimo');
  res.setHeader('content-type', 'text/html; charset=utf-8');
  if (req.url.startsWith('/entrar')) {
    res.setHeader('set-cookie', 'sessao=1; Path=/');
    res.writeHead(302, { location: '/menu' });
    return res.end();
  }
  if (req.url.startsWith('/confirmar')) {
    confirmou = true;
    return res.end(pag('Marcação confirmada'));
  }
  if (!logado)
    return res.end(pag(`<form action="/entrar"><input id="utilizador"><input id="senha" type="password"><button id="btnEntrar">Entrar</button></form>`));
  if (req.url.startsWith('/menu'))
    return res.end(pag(`<a id="sair" href="/">Sair</a> <a id="menuAgendar" href="/vagas">Agendamento</a>`));
  if (req.url.startsWith('/vagas')) {
    pedidosVagas++;
    if (pedidosVagas < 3) return res.end(pag(`<a id="sair" href="/">Sair</a><p>Não existem vagas disponíveis.</p>`));
    return res.end(
      pag(`<a id="sair" href="/">Sair</a><p>Escolha a data</p>
      <button class="dia livre" onclick="document.getElementById('f').style.display='block'">12</button>
      <form id="f" style="display:none" action="/confirmar"><input id="passaporte"><button id="btnConfirmar">Confirmar</button></form>`)
    );
  }
  res.end(pag('?'));
});

srv.listen(0, async () => {
  const porta = srv.address().port;
  const exemplo = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'dados.exemplo.json'), 'utf8'));
  const dados = {
    ...exemplo,
    conta: { utilizador: 'teste', senha: 'teste' },
    pessoais: { ...exemplo.pessoais, passaporte: 'XX000000' },
    alertas: { som_no_pc: false },
    horario: { inicio: '00:00', janelas: [{ ate: '23:59', segundos: 1 }], aviso_login_antes: '23:59', variacao_segundos: 0 },
    portal: {
      ...exemplo.portal,
      url_inicio: `http://127.0.0.1:${porta}/`,
      login: { campo_utilizador: '#utilizador', campo_senha: '#senha', botao_entrar: '#btnEntrar', sinal_logado: '#sair' },
      passos_ate_vagas: [{ acao: 'ir', url: `http://127.0.0.1:${porta}/menu` }, { acao: 'clicar', seletor: '#menuAgendar' }],
      url_vagas: '',
      seletor_vaga_livre: 'button.dia.livre',
      passos_reserva: [
        { acao: 'clicar', seletor: 'PRIMEIRA_DATA_LIVRE' },
        { acao: 'preencher', seletor: '#passaporte', valor: '{{pessoais.passaporte}}' },
        { acao: 'clicar', seletor: '#btnConfirmar' },
      ],
    },
  };
  const f = path.join(__dirname, 'dados-teste.json');
  fs.writeFileSync(f, JSON.stringify(dados, null, 2));

  const robo = spawn(process.execPath, [path.join(__dirname, '..', 'robo.js'), '--agora', `--dados=${f}`, '--sair-ao-encontrar'], {
    env: { ...process.env, VISTO_HEADLESS: '1', VISTO_CANAL: 'chromium', VISTO_PERFIL: require('os').tmpdir() + '/visto-perfil-teste-' + Date.now() },
    stdio: 'inherit',
  });
  const timeout = setTimeout(() => robo.kill('SIGKILL'), 100000);
  robo.on('exit', (codigo) => {
    clearTimeout(timeout);
    fs.unlinkSync(f);
    srv.close();
    const ok = codigo === 0 && !confirmou && pedidosVagas >= 3;
    console.log(`\nRESULTADO: vaga encontrada=${codigo === 0}, pedidos às vagas=${pedidosVagas}, carregou em Confirmar=${confirmou}`);
    console.log(ok ? 'TESTE PASSOU ✅' : 'TESTE FALHOU ❌');
    process.exit(ok ? 0 : 1);
  });
});
