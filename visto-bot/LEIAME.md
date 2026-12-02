# Robô E-VISA: marcação de visto Schengen no CCV Praia

Este robô corre **no teu PC** e trata da parte repetitiva da marcação:
- entra no Portal E-VISA;
- vai atualizando a página das vagas;
- quando aparece uma vaga, **preenche tudo** e toca um **alarme no teu telemóvel**.

Tu só tens de fazer duas coisas no fim, pelo telemóvel: resolver o reCAPTCHA e carregar em **Confirmar**.

> **Porque é que o robô não faz tudo sozinho?** Contornar o reCAPTCHA ou carregar no botão final por ti já seria um bot ilegal, e o MNE pode cancelar a marcação. Por isso o robô faz 95% do trabalho e a decisão final é tua.
>
> **Porque é que não usamos uma VPS?** O portal **bloqueia IPs de servidores**: foi testado e devolveu "Request could not be processed". O robô tem de correr na internet de casa.

---

## 1. Instalar (uma vez, cerca de 10 min)

1. Instala o **Node.js LTS**: https://nodejs.org. Escolhe a versão "LTS" e carrega sempre em Seguinte.
2. Nesta pasta (`visto-bot`), faz duplo clique em **`instalar.bat`**.
3. Abre o **`dados.json`** no Bloco de Notas e preenche:
   - `conta`: o **nome de utilizador** do E-VISA (não é o email) e a senha;
   - `pessoais`: os teus dados, exatamente como estão no passaporte.
4. Põe esta pasta **fora** do OneDrive, Google Drive ou Dropbox, porque tem a tua senha. O `dados.json` nunca vai para o GitHub.

## 2. Alarme no telemóvel (Pushover)

1. Instala a app **Pushover** no telemóvel. Tem 30 dias grátis; depois custa 4,99 USD, pagos uma única vez.
2. Cria uma conta em https://pushover.net. No topo da página aparece a tua **User Key**: copia-a para `alertas.pushover_user_key`.
3. Em https://pushover.net/apps/build, cria uma aplicação chamada "Visto". Copia o **API Token** para `alertas.pushover_app_token`.
4. Faz duplo clique em **`testar-alarme.bat`**. O telemóvel tem de tocar sem parar até carregares em "Acknowledge".
5. No iPhone, dá autorização a "Critical Alerts" na app, para o alarme tocar mesmo em silêncio.

(Opcional) Também podes receber os avisos no Telegram: cria um bot no @BotFather e preenche `telegram_bot_token` e `telegram_chat_id`.

## 3. Controlar o PC pelo telemóvel (Chrome Remote Desktop)

1. No PC, abre https://remotedesktop.google.com/access e ativa o acesso remoto. Define um PIN.
2. No telemóvel, instala a app **Chrome Remote Desktop** e entra com a mesma conta Google.
3. Testa: abre o PC a partir do telemóvel.

## 4. Ensinar o robô a navegar no portal (modo explorar, com o Claude)

O portal bloqueia servidores na nuvem, por isso o caminho até às vagas tem de ser aprendido no teu PC:

1. Faz duplo clique em **`explorar.bat`**.
2. Faz login à mão e vai até à página onde se escolhe a data. **Não confirmes nada.**
3. Fecha o navegador.
4. Abre o Claude Code nesta pasta e escreve: **"lê o CONTEXTO-PARA-CLAUDE.md e configura o robô com as capturas do modo explorar"**.

## 5. Ensaio a seco

- Num dia qualquer, sem ser à sexta às 10h, executa `iniciar.bat --agora`.
- O robô deve fazer login, chegar à página das vagas e mostrar `Estado: sem`.
- Tudo o que acontece fica registado em `logs/` e `capturas/`.

## 6. Na sexta-feira das vagas

1. Antes de saíres de casa, faz duplo clique em **`iniciar.bat`**.
2. **Não feches a janela preta.** O robô espera sozinho pelas 9h00 e começa.
3. Horário:
   - das 9h00 às 9h58, verifica de 1 em 1 minuto;
   - das 9h58 às 10h20, verifica de 30 em 30 segundos;
   - às 9h50 avisa-te "estou dentro e pronto".
4. Se o reCAPTCHA pedir imagens no login, recebes "🔐 preciso de ti no login". Abre o PC pelo telemóvel e faz o login; o robô continua sozinho.
5. Quando aparecer **🚨 VAGA E-VISA! CONFIRMA JÁ**:
   1. abre o PC no Chrome Remote Desktop;
   2. verifica a data;
   3. resolve o reCAPTCHA;
   4. carrega em **Confirmar**.

### Antes de sair de casa
- PC ligado à corrente e **sem suspensão**. No Windows: Definições > Sistema > Energia > Suspensão: **Nunca**.
- Internet ligada por cabo, se possível.
- Telemóvel carregado, com som e Pushover autorizado.

## Regras de segurança do robô (não mudar)
- Nunca resolve o reCAPTCHA.
- Nunca carrega em Confirmar, Submeter, Finalizar ou Concluir. Isso fica sempre contigo.
- Nunca atualiza mais depressa do que de 15 em 15 segundos. Se o portal recusar pedidos, abranda 2 minutos.
- **Nunca faças duas marcações.** O CCV cancela todas as marcações em duplicado, sem aviso.
