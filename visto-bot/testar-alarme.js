// Testa os alertas: o telemóvel tem de tocar o alarme até carregares em "Acknowledge".
const fs = require('fs');
const path = require('path');
const { alertar } = require('./alertas');

const dados = JSON.parse(fs.readFileSync(path.join(__dirname, 'dados.json'), 'utf8'));
(async () => {
  const parar = await alertar(
    dados.alertas,
    '🚨 TESTE: alarme do robô E-VISA',
    'Se estás a ouvir isto, o alarme funciona. Carrega em "Acknowledge" para parar.',
    { urgente: true }
  );
  console.log('Enviado. O PC vai tocar 20 segundos e o telemóvel deve tocar até confirmares.');
  setTimeout(() => {
    parar();
    process.exit(0);
  }, 20000);
})();
