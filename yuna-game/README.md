# Ilhas da Yuna · v2.0

Jogo educativo em português (com muito inglês) para crianças a partir dos 4 anos. A Yuna e a Gata Tanha andam, saltam, nadam e navegam de barco num mundo 3D com 35 ilhas mais a casa delas. Em cada ilha há cinco missões e um amigo preso numa bolha para salvar.

## Correr

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # conteúdo, vozes, variedade, dificuldade e gravações antigas
npm run build    # gera dist/ (site estático)
```

- `?test=mecanica:ilha:nivel` abre um mini-jogo diretamente (ex.: `?test=puzzle:7:2`); `&fast=1` salta as falas.
- `node --experimental-strip-types tests/e2e/play-all.mjs 390x844 5 1/4` joga os 48 mini-jogos sozinho (com o `npm run dev` ligado) e avisa se algo fica fora do ecrã.

## Como se joga

- Um dedo faz tudo: tocar no chão para ir lá, ou arrastar para conduzir. Botão para saltar. Teclado: setas/WASD, Espaço, Enter.
- Missões por ilha: 0 Avô Tito (contas, sílabas, ler, horas, programar), 1 caçada em 3D (palavras em inglês, números ou letras), 2 Polly (só inglês), 3 desafio do tema, 4 salvar o amigo (abre depois de três missões).
- A dificuldade sobe da ilha 1 à 35 (níveis 0 a 5), com o ponto de partida escolhido na área dos adultos, e adapta-se a cada tipo de exercício (`src/games/session.ts`).
- Moedas compram roupa no roupeiro do Avô Tito, em casa. Há um presente por dia (sem castigo se faltar) e um lembrete de pausa.

## Estrutura

- `src/w3/` — o mundo: `kit` (modelador e material), `terrain` (relevo), `props`, `landmarks` (36 cenários), `critters` (37 personagens), `isle` (monta uma ilha, colisões e caminhos), `actors` (Yuna, Tanha, barco), `world` (o jogo em si), `hunt` (caçadas), `ui` (mapa, loja, amigos). Tudo é modelado em código: cada ilha é uma malha só, leve para tablets.
- `src/games/` — 48 mini-jogos. `src/data/` — itens, ilhas, amigos, falas, sílabas, histórias. `src/screens/` — título, missão, área dos adultos, modo simples (sem 3D).
- `src/core/` — som, progresso (guardado só no aparelho), desenho dos itens.

## App Android (APK)

O jogo vai todo dentro da app (funciona sem internet).

```bash
npm run app:apk        # → android/app/build/outputs/apk/release/app-release.apk
```

Precisa de Java 21 e do Android SDK (`android/local.properties` com `sdk.dir=...`). A chave que assina (`android/yuna-release.jks` + `android/keystore.properties`) não está no git: guarda a cópia. Uma atualização só instala por cima se for assinada com a mesma chave. Sem ela, `./gradlew assembleRelease -PsideBySide` cria uma segunda app ("Ilhas da Yuna 2") que fica ao lado da antiga. Em cada versão nova, sobe `versionCode` em `android/app/build.gradle`.

## Vozes, imagens e som

- Yuna: ElevenLabs. Avô Tito e amigos: Piper com as vozes Miro e Dii (OpenVoiceOS, CC BY-NC-ND 4.0, só uso não comercial). Polly: Kokoro (Apache-2.0).
- `scripts/gen-voice-free.py` grava as falas novas sem internet nem créditos; `scripts/pack-voice.py` junta-as.
- `scripts/artifact-page.mjs` (depois do build) prepara a versão para o claude.ai. `scripts/simplify-chars.mjs` alivia os modelos da Yuna e da Tanha.
- Imagens (fal.ai), música (Lyria) e efeitos: scripts `gen-*`, com a chave em `.env` (nunca no git).
