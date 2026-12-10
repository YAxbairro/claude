# Contexto para o Claude local: robô E-VISA

Este ficheiro passa o trabalho de uma sessão do Claude na nuvem para o Claude Code no PC do Yax (Windows). Responde-lhe em português, num tom informal ("Mano").

## Objetivo
Conseguir **uma** marcação de visto Schengen de curta duração no **CCV Praia**, através do **Portal E-VISA** (https://pedidodevistos.mne.gov.pt/VistosOnline/).
- Viagem: partida a 5 de fevereiro de 2027 e regresso a 20 de fevereiro de 2027.
- Atendimento: **18 a 21 de janeiro de 2027** (ver o calendário abaixo).

## Factos verificados (atualizado a 10 de dezembro de 2026)
- O CCV abre as vagas online **às sextas-feiras às 10h00** no Portal E-VISA, cada sexta para uma semana de atendimento cerca de 4 semanas depois. Fonte: eurovisaccv.eu, comunicado "Agendamento Online Visto Schengen: 4 datas para dezembro de 2026" (aberturas a 6, 13, 20 e 27 de novembro).
- **Calendário de janeiro de 2027** (publicado pelo CCV a 2 de dezembro; https://eurovisaccv.eu/2026/12/02/agendamento-online-janeiro-2027/):
  - **4 de dezembro, às 10h00**: vagas para 4–8 e 11–15 de janeiro. **Esta data já passou** (a sessão só soube a 10 de dezembro).
  - **18 de dezembro, às 10h00** (sexta-feira): vagas para 18–22 e 25–29 de janeiro. **É esta a data-alvo.**
  - Só servem os dias **18, 19, 20 ou 21 de janeiro**, porque o pedido tem de entrar pelo menos 15 dias antes da partida a 5 de fevereiro. Configura o `passos_reserva` para escolher a **primeira data livre entre 18 e 21 de janeiro** e **nunca** uma data de 22 a 29 de janeiro.
  - Mesmo com o dia 18 de janeiro, a análise (até 15 dias) fica apertada. Garante que o Yax leva o processo completo ao atendimento.
- Dificuldades na plataforma E-VISA: o CCV pede que se use o formulário "Sugestões, Elogios e Reclamações", dentro da plataforma, depois do login (comunicado de 8 de dezembro de 2026).
- O portal tem **Google reCAPTCHA**. O login usa o **nome de utilizador, não o email**.
- O portal **bloqueia IPs de datacenter** ("Request could not be processed"). Por isso o robô tem de correr no IP de casa, e não há VPS.
- **Marcações duplicadas: o CCV cancela TODAS sem aviso.**

## Regras inegociáveis (combinadas com o Yax)
1. Não resolver nem contornar o reCAPTCHA: nada de serviços de resolução, IA ou truques.
2. Nunca carregar no botão final (Confirmar/Submeter). O `robo.js` tem uma trava: `textos_proibidos`.
3. Não usar VPS, proxies ou rotação de IP.
4. Intervalo mínimo de 15 segundos entre atualizações. O horário combinado é: 9h00–9h58 a cada 60 s; 9h58–10h20 a cada 30 s.
5. A senha e os dados pessoais ficam **só** no `dados.json`, que está no `.gitignore`. **O repositório GitHub é público**: nunca faças commit de dados pessoais, capturas ou logs.

## O que já está feito (testado na nuvem contra um portal falso: `npm run teste-local` passa)
- `robo.js`: espera pela hora de início, faz login e, se o reCAPTCHA bloquear, chama o Yax. Navega até às vagas, deteta o estado (`sem`/`livre`/`bloqueado`/`desconhecido`), preenche (`passos_reserva`), para no botão final e toca o alarme. Inclui:
  - um limite de 90 s por ciclo;
  - reabertura do navegador se este fechar;
  - abrandamento de 2 min quando o portal bloqueia.
- `alertas.js`: Pushover (prioridade 2: repete a cada 30 s até "Acknowledge"), Telegram opcional e alarme sonoro no Windows.
- `explorar.js`: o Yax navega à mão e, em cada página, ficam guardados um PNG e um JSON com os campos e botões (seletores) em `capturas/explorar-*/`.
- Ficheiros `.bat` para Windows e o `LEIAME.md` com o passo a passo.
- Nota técnica: o navegador por defeito é o **Chromium do Playwright**. Na nuvem, o canal `chrome` (Chrome for Testing 158, sem janela) ignorava cliques do rato de forma intermitente; com o Chromium os testes passam sempre e o preenchimento leva cerca de 1 s. Também foi removido o `fullPage` das capturas do robô.

## O que falta fazer (por esta ordem)
1. **Instalar**: Node LTS e depois `instalar.bat` (`npm install` + `npx playwright install chromium`). Corre `npm run teste-local` para confirmar que funciona no Windows.
2. **dados.json**: o Yax preenche a conta e os dados pessoais. Os dados pessoais também estão no ficheiro `about-me.md` no Google Drive dele.
3. **Pushover**: criar a app, preencher as chaves e correr `testar-alarme.bat`. Confirmar que o telemóvel toca.
4. **Modo explorar** (com o Yax): correr `explorar.bat`; ele faz login e vai até ao calendário de marcação sem confirmar. Depois tu lês `capturas/explorar-*/NN.json` e `.png` e preenches a secção `portal` do `dados.json`:
   - `login.campo_utilizador`, `login.campo_senha`, `login.botao_entrar`;
   - `login.sinal_logado`: um elemento que só existe com sessão iniciada, por exemplo "Sair" ou "Terminar sessão";
   - `passos_ate_vagas`, ou `url_vagas` se for um endereço direto estável. Ações possíveis: `ir`, `clicar`, `preencher`, `selecionar`, `esperar`. Usa `"navega": false` em cliques que não mudam o endereço;
   - `textos_sem_vagas`: o texto exato que o portal mostra quando não há vagas;
   - `seletor_vaga_livre`: o seletor de um dia ou horário disponível;
   - `passos_reserva`: escolher o posto **"CCV Praia / Centro Comum de Vistos"**, o tipo de visto de curta duração, a primeira data livre (`PRIMEIRA_DATA_LIVRE`) e o preenchimento com `{{pessoais.*}}`. Termina antes do botão final; a trava protege, mas não dependas dela;
   - se o portal for JSF/PrimeFaces e tiver ViewState, prefere `passos_ate_vagas` em vez de `url_vagas`.
5. **Ensaio a seco**: `iniciar.bat --agora` fora do horário de abertura. Tem de chegar a `Estado: sem`. Revê `logs/` e `capturas/`. Ajusta o que for preciso.
6. **Sexta-feira, 18 de dezembro de 2026**: ou o Yax faz duplo clique em `iniciar.bat` antes de sair, ou crias uma tarefa no Agendador de Tarefas do Windows às 08:55 desse dia. Tudo tem de estar testado até quinta-feira, 17 de dezembro. Desativa a suspensão do PC (`powercfg /change standby-timeout-ac 0`).
7. **Chrome Remote Desktop** no PC e no telemóvel, para ele confirmar a partir do trabalho.

## Plano A em paralelo (não é do robô)
O Yax está a tentar uma marcação pelo Balcão Azul do CCV (balcao.azul.ccv.praia@mne.pt; telefone +238 335 21 20, das 09:00 às 12:45) com:
- o convite do fórum em Genebra;
- uma carta-convite de negócios de um amigo com empresa em Portugal (só se a empresa estiver registada e a reunião for real, sem "trabalho pago");
- o festival Tanto Mar em maio, para pedir um visto de entradas múltiplas.

Se o Balcão Azul der a marcação, **o robô não deve ser usado**, porque marcações duplicadas são canceladas.
