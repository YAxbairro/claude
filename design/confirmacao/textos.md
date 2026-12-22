# Confirmação de inscrição: textos

Esta versão não tem local nem hora: dizemos que seguem nos próximos dias. Para os pôr mais tarde, edita `config.json` e `gerar.js`. O e-mail em HTML e o cartão de embarque saem de `gerar.js`.

## 1. E-mail de confirmação (para os inscritos)

**Assunto:** Inscrição confirmada: Conecta Diáspora 2027 · 4 de janeiro

**Corpo** (versão em texto simples, igual à do HTML):

```
Olá [PRIMEIRO NOME],

A tua inscrição no Conecta Diáspora 2027 está confirmada. Este é o teu cartão de embarque.

Quando: 4 de janeiro de 2027
Onde: Cidade da Praia

O local e a hora seguem nos próximos dias.

Os lugares são limitados. Confirma que vens, para guardarmos o teu lugar: responde a este e-mail com "SIM".

No dia, mostra o cartão à entrada (no telemóvel serve).

Junta-te ao grupo dos participantes no WhatsApp, onde vamos partilhar o local, a hora e as novidades: https://chat.whatsapp.com/En7cWbqcWCBHbWveNh9WIX

Até dia 4!
Equipa Conecta Diáspora 2027

EN · Your registration is confirmed. Please reply YES to confirm you are coming. Venue and time will follow soon. See you on 4 January in Praia.
```

## 2. Resposta automática do Jotform (para quem se inscrever a partir de agora)

Jotform → formulário → **Settings → Emails → Add email → Autoresponder**. No destinatário, escolher o campo do e-mail.

- **Assunto:** Recebemos a tua inscrição: Conecta Diáspora 2027
- **Texto:**

```
Olá {Nome completo},

Recebemos a tua inscrição no Conecta Diáspora 2027, a 4 de janeiro de 2027, na Cidade da Praia.

Nos próximos dias enviamos-te o teu cartão de embarque, com o local e a hora.

Até breve!
Equipa Conecta Diáspora 2027

EN · We received your registration. Your boarding pass, with the venue and time, will follow soon.
```

## 3. Lembrete por e-mail (2 de janeiro)

**Assunto:** Faltam 2 dias: Conecta Diáspora 2027

```
Olá [PRIMEIRO NOME],

Faltam 2 dias! Esperamos por ti na segunda-feira, 4 de janeiro, às [HORA], em [LOCAL], Cidade da Praia.

Traz o teu cartão de embarque (em anexo) no telemóvel.

Até segunda!
Equipa Conecta Diáspora 2027
```

## 4. Lembrete por WhatsApp (3 de janeiro)

```
Olá! ✈️ Amanhã é o Conecta Diáspora 2027.
📅 Segunda-feira, 4 de janeiro, [HORA]
📍 [LOCAL], Cidade da Praia
Leva o teu cartão de embarque no telemóvel. Até amanhã!
```

## Como gerar para os inscritos reais

1. Exportar os inscritos do Jotform (Inbox → Download → CSV) e guardar como `participantes.json` nesta pasta: `[{"nome": "...", "email": "..."}]`. Este ficheiro não vai para o repositório.
2. Preencher `config.json` com o local, a hora e os links.
3. `NODE_PATH=$(npm root -g) node gerar.js participantes.json saida-real`
4. Sai um cartão PNG e um e-mail HTML por pessoa, e `lista.json` com tudo junto. A partir daí criam-se os rascunhos no Gmail, um por pessoa, com o cartão incorporado no e-mail.
