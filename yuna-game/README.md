# Ilhas da Yuna · v3.0

Jogo educativo em português (com muito inglês) para crianças a partir dos 4 anos. Um mundo 3D com 35 ilhas onde a Yuna e a gata Tanha andam. Em cada ilha há quatro fases, por ordem, e um amigo para salvar.

## Correr

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # conteúdo, vozes, variedade, dificuldade e gravações antigas
npm run build    # gera dist/ (site estático)
```

- `?test=mecanica:ilha:nivel` abre um mini-jogo diretamente (ex.: `?test=puzzle:7:2`); `&fast=1` salta as falas.
- `node --experimental-strip-types tests/e2e/play-all.mjs 390x844 5 1/4` joga os 48 mini-jogos sozinho; com `1/1 island:0` joga a ilha 1 inteira (com o `npm run dev` ligado). Avisa se algo fica fora do ecrã.

## Como se joga

- Há sempre uma só coisa a fazer a seguir, e é a que brilha: o disco amarelo dentro da ilha (com pegadas de luz até lá), a ilha amarela no mapa.
- Fases de cada ilha: 1 Explorar (o tema da ilha), 2 English com a Polly, 3 desafio do Avô Tito, 4 salvar o amigo. Depois a Yuna entra no barco e segue para a ilha seguinte.
- Tocar no chão faz a Yuna andar até lá; arrastar o dedo leva-a pela mão. As bolhas dizem uma palavra em português e em inglês. O botão grande "▶ Fase" leva-a sempre ao sítio certo.
- Na área dos adultos pode-se desligar o 3D (voltam as ilhas desenhadas) ou pôr gráficos leves.
- A dificuldade sobe da ilha 1 à 35 (níveis 0 a 5), com o ponto de partida escolhido na área dos adultos, e adapta-se a cada tipo de exercício (`src/games/session.ts`).

## Estrutura

- `src/screens/` — `title`, `island3d` (a ilha 3D), `trail` (mapa e ilhas desenhadas), `play` (uma fase), `parents` (área dos adultos).
- `src/games/` — 48 mini-jogos. `src/data/` — itens, ilhas, amigos, falas, sílabas, histórias.
- `src/core/` — som, progresso (guardado só no aparelho), desenho dos itens.
- `src/w3/` — o mundo 3D: `world` (ilha, caminho, câmara, barco), `actor` (Yuna e Tanha), `terrain` (chão, mar, relva), `scenes` (o que há em cada ilha), `models` (carregar modelos).
- `scripts/blender/` — os modelos, feitos em código no Blender (`bpy`); `pack.sh` comprime-os para `public/assets/3d` e `scripts/pack-index.mjs` atualiza o índice.

## App Android (APK)

O jogo vai todo dentro da app (funciona sem internet).

```bash
npm run app:apk        # → android/app/build/outputs/apk/release/app-release.apk
```

Precisa de Java 21 e do Android SDK (`android/local.properties` com `sdk.dir=...`). A chave que assina (`android/yuna-release.jks` + `android/keystore.properties`) não está no git: guarda a cópia. Uma atualização só instala por cima se for assinada com a mesma chave. Sem ela, `./gradlew assembleRelease -PsideBySide` cria uma segunda app ("Ilhas da Yuna 2") que fica ao lado da antiga. Em cada versão nova, sobe `versionCode` em `android/app/build.gradle`.

## Vozes, imagens e som

- Yuna: ElevenLabs. Avô Tito e amigos: Piper com as vozes Miro e Dii (OpenVoiceOS, CC BY-NC-ND 4.0, só uso não comercial). Polly: Kokoro (Apache-2.0).
- `scripts/gen-voice-free.py` grava as falas novas sem internet nem créditos; `scripts/pack-voice.py` junta-as.
- `scripts/artifact-page.mjs` (depois do build) prepara a versão para o claude.ai.
- `scripts/compose-islands.py` pinta as ilhas que não têm ilustração própria a partir da praia e dos objetos.
- Imagens (fal.ai), música (Lyria) e efeitos: scripts `gen-*`, com a chave em `.env` (nunca no git).
