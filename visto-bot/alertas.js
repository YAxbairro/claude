// Alertas: Pushover (alarme que repete até carregares em "Recebido"),
// Telegram (reserva) e som no próprio PC.
const { spawn } = require('child_process');

function temValor(v) {
  return typeof v === 'string' && v.trim() !== '' && !v.includes('COLAR_AQUI');
}

async function pushover(alertas, titulo, mensagem, { urgente = false, url } = {}) {
  if (!temValor(alertas.pushover_app_token) || !temValor(alertas.pushover_user_key)) return 'sem-config';
  const corpo = new URLSearchParams({
    token: alertas.pushover_app_token,
    user: alertas.pushover_user_key,
    title: titulo,
    message: mensagem,
    priority: urgente ? '2' : '1',
    sound: urgente ? 'siren' : 'pushover',
  });
  if (urgente) {
    corpo.set('retry', '30'); // repete a cada 30 s
    corpo.set('expire', '1800'); // durante 30 min, até carregares em "Acknowledge"
  }
  if (url) {
    corpo.set('url', url);
    corpo.set('url_title', 'Abrir');
  }
  const r = await fetch('https://api.pushover.net/1/messages.json', { method: 'POST', body: corpo });
  return r.ok ? 'ok' : `erro ${r.status}: ${await r.text()}`;
}

async function telegram(alertas, titulo, mensagem) {
  if (!temValor(alertas.telegram_bot_token) || !temValor(alertas.telegram_chat_id)) return 'sem-config';
  const r = await fetch(`https://api.telegram.org/bot${alertas.telegram_bot_token}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: alertas.telegram_chat_id, text: `${titulo}\n\n${mensagem}` }),
  });
  return r.ok ? 'ok' : `erro ${r.status}`;
}

// Toca o alarme do Windows em loop. Devolve uma função para parar.
function somNoPC(minutos = 10) {
  if (process.platform !== 'win32') {
    const t = setInterval(() => process.stdout.write('\x07'), 1500);
    setTimeout(() => clearInterval(t), minutos * 60000);
    return () => clearInterval(t);
  }
  const ps =
    `$p = New-Object Media.SoundPlayer 'C:\\Windows\\Media\\Alarm01.wav'; ` +
    `$fim = (Get-Date).AddMinutes(${minutos}); while ((Get-Date) -lt $fim) { $p.PlaySync() }`;
  const proc = spawn('powershell', ['-NoProfile', '-Command', ps], { stdio: 'ignore', windowsHide: true });
  return () => proc.kill();
}

async function alertar(alertas, titulo, mensagem, { urgente = false, url, log = console.log } = {}) {
  const res = await Promise.allSettled([
    pushover(alertas, titulo, mensagem, { urgente, url }),
    telegram(alertas, titulo, mensagem),
  ]);
  const [p, t] = res.map((x) => (x.status === 'fulfilled' ? x.value : `falhou: ${x.reason?.message}`));
  log(`ALERTA (${urgente ? 'URGENTE' : 'normal'}) "${titulo}" -> Pushover: ${p} | Telegram: ${t}`);
  if (p !== 'ok' && t !== 'ok') log('!! Nenhum alerta chegou ao telemóvel. Verifica as chaves no dados.json.');
  if (urgente && alertas.som_no_pc !== false) return somNoPC(10);
  return () => {};
}

module.exports = { alertar, pushover, telegram, somNoPC };
