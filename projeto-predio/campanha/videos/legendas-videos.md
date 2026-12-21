# Vídeos do Edifício Reis

## 01 · Da obra à casa (18,6 s, 1080×1920)
**Ficheiro:** `REIS-video-01-da-obra-a-casa.mp4` · custo: 0 (só código, fotos reais e imagens finais já existentes)

**Descrição para publicar:**
Hoje é obra. Amanhã é casa.
A primeira imagem é uma foto real, tirada no local. O resto é como o Edifício Reis vai ficar, visto dos mesmos sítios.
Casas T3 na Cidadela, Praia. Pré-venda aberta: envie-nos mensagem.
Imagem ilustrativa.

**Refazer:** `python3 ferramentas/video_pares.py` (imagens) → `python3 ferramentas/som_obra_casa.py` (som) → `node ferramentas/render_video.js campanha/videos/obra-casa/obra-casa.html campanha/videos/REIS-video-01-da-obra-a-casa.mp4 campanha/videos/obra-casa/som.wav`

## 02 · O recibo (16,2 s, 1080×1920) · publicar a 28 de dezembro
**Ficheiro:** `REIS-video-02-o-recibo.mp4` · custo: 0 (só código)

**Descrição para publicar:**
Doze meses. Doze rendas. E no fim do ano, o que ficou?
Em 2027, pague a sua.
Casas T3 no Edifício Reis, na Cidadela, Praia. Pré-venda aberta: envie-nos mensagem.
Imagem ilustrativa.

**Refazer:** `python3 ferramentas/som_recibo.py` → `node ferramentas/render_video.js campanha/videos/recibo/recibo.html campanha/videos/REIS-video-02-o-recibo.mp4 campanha/videos/recibo/som.wav` (usa a imagem 03 de `obra-casa/img/`)

> Os `.mp4` não entram no Git (`.gitignore`): estão no Drive, pasta "REIS - vídeos" (versão leve), e refazem-se com os comandos acima.
