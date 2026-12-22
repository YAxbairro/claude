# Resposta automática no Jotform: como ativar

Quem se inscrever passa a receber logo o e-mail de confirmação, com o cartão de embarque genérico e o link do WhatsApp.

Ficheiros nesta pasta:
- `cartao-generico.png`: o cartão "Bem-vindo(a) a bordo" (sem nome, porque o Jotform não gera imagens por pessoa).
- `resposta-automatica.html`: o e-mail, pronto a colar.

## Passos (5 minutos)

1. Abrir o formulário no Jotform: https://www.jotform.com/build/263344011190041
2. **Settings → Emails → Add Email → Autoresponder Email**.
3. Separador **Email**:
   - **Subject:** `Inscrição confirmada: Conecta Diáspora 2027 · 4 de janeiro`
   - No editor, abrir o modo código (botão `</>` ou "Source") e colar todo o conteúdo de `resposta-automatica.html`.
   - Voltar ao modo normal e trocar:
     - `{PRIMEIRO_NOME}` pelo campo do formulário: botão **Form Fields** → **Nome completo** → **First Name**.
     - `[IMAGEM]` pelo cartão: botão de imagem → carregar `cartao-generico.png` → largura 600.
4. Separador **Recipients**:
   - **Recipient Email:** o campo **E-mail / Email / Adresse e-mail**.
   - **Sender Name:** `Conecta Diáspora 2027`
   - **Reply-To Email:** o e-mail da organização, para receberes as respostas "SIM".
5. **Save**.
6. Testar: fazer uma inscrição de teste com o teu e-mail e ver se chega bem. Depois apagar essa inscrição no Inbox do Jotform.

## Se o editor não tiver modo código

Escrever o texto diretamente no editor normal (sem cores):

```
Olá {First Name},

A tua inscrição no Conecta Diáspora 2027 está confirmada. Este é o teu cartão de embarque.
[cartão]

Quando: 4 de janeiro de 2027
Onde: Cidade da Praia
O local e a hora seguem nos próximos dias.

Os lugares são limitados. Confirma que vens, para guardarmos o teu lugar: responde a este e-mail com "SIM".

No dia, mostra este cartão à entrada (no telemóvel serve).

Junta-te ao grupo dos participantes no WhatsApp: https://chat.whatsapp.com/En7cWbqcWCBHbWveNh9WIX

Até dia 4!
Equipa Conecta Diáspora 2027

EN · Your registration is confirmed. Please reply YES to confirm you are coming. Venue and time will follow soon. See you on 4 January in Praia.
```

## Quando houver local e hora

Editar este mesmo e-mail no Jotform e trocar "O local e a hora seguem nos próximos dias" pelo local e a hora.
