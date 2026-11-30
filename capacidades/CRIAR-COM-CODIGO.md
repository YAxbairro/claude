# Criar qualquer vídeo só com código

> Atualizado a 30/11/2026. As regras deste mapa são três:
> - só código;
> - tudo grátis;
> - só o Opus dentro do Claude Code, com a subscrição Claude.
>
> Nada de fal, Higgsfield, Kling, Veo ou outros geradores de vídeo pagos.
> Cada repositório foi clonado e lido antes de entrar nesta lista. "Testado" quer dizer que correu nesta máquina.

## Como funciona
O Claude escreve o código. Um **motor** transforma esse código em imagens, e o **FFmpeg** junta as imagens num MP4.
- As **skills** ensinam ao Claude as regras de cada motor.
- Os **assets grátis** (modelos, texturas, animações) poupam tempo.
- O **Olhos e Ouvidos** mede a referência (cortes, batidas, cores) para conseguirmos recriá-la.

Um dado útil: num teste público com 6 pedidos, o Claude sem skills já acertou 5 de 6 (agentskillshub, 18/11/2026). As skills dão consistência e atalhos. O que faz a diferença é o ciclo de **renderizar → ver → corrigir**.

## 1. Os motores (o que faz as imagens)

| Motor | Para quê | Custo | Estado |
|---|---|---|---|
| **Blender 5.3** (via Python, `bpy`) | 3D completo: modelação, personagens com esqueleto, expressões, **física** (corpos rígidos, tecido, fluidos, fumo, partículas), luz de cinema (Cycles), estilo cartoon (NPR) | Grátis (GPL; os vídeos que fazes são teus) | ✅ Testado na cloud: instalou em 12 s com `pip install bpy` |
| **three.js** | 3D estilizado e rápido, renderizado no browser | Grátis (MIT) | ✅ Testado (emblema e boneco) |
| **HyperFrames** (HeyGen, open source) | Motion graphics em HTML + GSAP → MP4 | Grátis (Apache-2.0) | Por testar |
| **GSAP** | Animação 2D, tipografia, SVG | Grátis, incluindo todos os plugins | Por testar |
| **Remotion** | Vídeo em React: legendas, templates, vídeos com dados | ⚠️ Grátis para pessoas e empresas **até 3 pessoas**. Acima disso é licença paga | Por testar |
| **Manim** | Vídeos explicativos e gráficos matemáticos | Grátis (MIT) | Por testar |
| **Lottie** | Animações leves para sites e apps | Grátis | Por testar |
| **FFmpeg** | Montar, cortar, juntar som, legendas, formatos | Grátis | ✅ Já instalado |

## 2. As skills (o que ensina o Claude)

| ⭐ | Skill | O que acrescenta | Veredito |
|---|---|---|---|
| ⭐ | **blender-skills** (`EL4CTEO/blender-skills`, 28 skills) | Personagens com esqueleto, expressões faciais (shape keys), roupa, cabelo, simulação, geometry nodes, estilo toon, iluminação, render, até edição de vídeo no Blender | ✅ Seguro (MIT, só texto, sem hooks) |
| ⭐ | **reanimate** (`NiazMorshed2007/reanimate`) | **Recria qualquer animação de referência** (vídeo, GIF, site) frame a frame, compara com o original e repete até bater certo. É exatamente o objetivo "recriar todo tipo de vídeo". | ✅ Seguro (MIT) |
| ⭐ | **img2threejs** | Pega numa **foto de um objeto ou personagem** e reconstrói-o em 3D só com código, pronto a animar | ✅ Seguro (Apache-2.0, sem chaves pagas) |
| ⭐ | **lemo-opuscar** (`lemomo-ai/lemo-opuscar`) | **99 estilos de filme** feitos pelo Opus só em código, cada um com demo | ✅ Os filmes que fizeres são teus, incluindo para clientes. ⚠️ Não se pode revender nem redistribuir os textos dos estilos |
| ⭐ | **motion-3d-por-referencia** | Motion 3D em three.js a partir de uma referência, com 18 estilos | ✅ Já testado |
| | **remotion-dev/skills** (oficial, 14 skills) | Remotion bem feito: animação, legendas, áudio, render | ✅ Seguro |
| | **gsap-skills** (oficial da GreenSock, 8 skills) | GSAP sem erros | ✅ Seguro (MIT) |
| | **HyperFrames skills** (`npx skills add heygen-com/hyperframes`) | Motion graphics HTML → vídeo, local e grátis | ✅ Seguro (Apache-2.0). O hook do repositório é só para quem programa o HyperFrames; não vem com as skills |
| | **threejs-skills** (`cloudai-x`, 13 skills) | A API atual do three.js (r186), incluindo animação de esqueletos | ✅ Seguro (MIT) |
| | **motion-graphics-skills** (`charlie947`, 15 skills) | Motion graphics de lançamento, tudo em código | ✅ Seguro (MIT) |
| | **manim_skill** | Manim sem erros | ✅ Seguro (MIT) |
| | **lottie** (`diffusionstudio`) | Gera animações Lottie | ✅ Seguro (MIT) |

### Conector (opcional)
- **blender-mcp** (`ahujasid`): o Claude mexe no Blender aberto no teu PC e tu vês as mudanças em direto.
  - ⚠️ A **telemetria vem ligada**: desligar com `DISABLE_TELEMETRY=true`.
  - ⚠️ Tem integrações pagas (Hyper3D, Meshy, fal): **não ligar**.
  - A integração com o Poly Haven é grátis.
  - Licença GPL-3.
  - Não é obrigatório: o Claude Code consegue correr o Blender sozinho, sem janela (`blender -b -P script.py`).

### Descartados
- **openmotion**: muito grande (432 skills) e várias partes usam fal, OpenAI, Gemini ou Meshy, que são pagos.
- **iart-ai/motion-skills**: o repositório está quase vazio.
- **blender-mcp-pro**: precisa de licença paga.
- **CGE**, **impeccable**: ver `INSTALAR.md`.

## 3. Assets grátis (para não fazer tudo do zero)

| Fonte | O quê | Licença |
|---|---|---|
| **Quaternius** (quaternius.com) | ⭐ Personagens 3D **já com esqueleto e animações** (andar, correr, acenar), cidades, natureza | CC0, uso livre |
| **Kenney** (kenney.nl) | Milhares de modelos 3D/2D, cidades, veículos, UI, sons | CC0 |
| **Poly Haven** (polyhaven.com) | HDRIs (luz real), texturas e modelos fotorrealistas | CC0 |
| **ambientCG** | Texturas PBR (pedra, madeira, tecido…) | CC0 |
| **Mixamo** (Adobe) | Centenas de animações de corpo para pôr em personagens | Grátis com conta Adobe; podem usar-se em trabalhos comerciais |
| **Google Fonts** | Tipografia | OFL, grátis |

## 4. Som e voz grátis (local, sem API)

| Ferramenta | O quê | Nota |
|---|---|---|
| **Rhubarb Lip Sync** | Lê a voz e gera o movimento da boca da personagem (lip sync) automaticamente | MIT. Funciona com o Blender |
| **Piper TTS** | Voz sintética local, com vozes de português de Portugal | MIT. Não fala crioulo |
| **Kokoro TTS** | Voz sintética local de boa qualidade | Apache-2.0. Tem PT-BR |
| **Música em código** (Python/SoX ou Tone.js) | Trilhas e efeitos sintetizados | Grátis. Para música "a sério", usar faixas CC0 ou gravações próprias |

## 5. O que o código NÃO faz (honestidade)
- **Pessoas reais fotorrealistas e filmagem real.** Isto precisa de câmara ou de IA generativa. Com código, o realismo chega a produtos, objetos, arquitetura e personagens estilizadas (cartoon, brinquedo, Pixar-like simples).
- **Tempo.** Na cloud não há placa gráfica, por isso o render é lento. No PC com placa gráfica é muito mais rápido.
- **Escala.** Um videoclipe de 3 min com várias personagens faz-se cena a cena, ao longo de dias.
- **A subscrição.** Os renders não gastam mensagens, mas escrever e corrigir o código gasta. Em projetos longos, os limites de uso do plano contam.

## 6. Instalação no PC (quando decidires)
```
# plugins com marketplace (dentro do Claude Code)
/plugin marketplace add greensock/gsap-skills
/plugin install gsap-skills@gsap-skills
/plugin marketplace add EL4CTEO/blender-skills
/plugin install blender-agent-skills@blender-agent-skills
/plugin marketplace add lemomo-ai/lemo-opuscar
/plugin install lemo-opuscar@lemolab

# skills sem marketplace (no terminal)
npx skills add remotion-dev/skills
npx skills add heygen-com/hyperframes
npx skills add cloudai-x/threejs-skills
npx skills add NiazMorshed2007/reanimate -g
git clone https://github.com/img2threejs/img2threejs.git ~/.claude/skills/img2threejs

# motores
pip install bpy          # ou instalar o Blender normal (blender.org)
pip install manim
```

Os nomes dos plugins foram confirmados nos ficheiros `marketplace.json` de cada repositório. No fim, confirmar a instalação com `/plugin`.
