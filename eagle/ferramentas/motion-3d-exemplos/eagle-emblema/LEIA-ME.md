# Teste 3D: emblema Eagle (30/11/2026)

Teste da skill **motion-3d-por-referencia**, feito do zero, sem referência.
- Formato: 9:16, 6 s, 30 fps.
- Ideia: as duas asas do "avião de papel" entram voando e encaixam, o ponto laranja cai e quica, e o emblema dá um "soco" quando entra o título.
- Estilo tirado das referências do Yax: preto acetinado sobre papel quente e um único acento laranja.

## Como reproduzir
1. Criar um projeto novo: `python3 $SKILL/scripts/novo-projeto.py eagle --formato 9:16`.
2. Substituir `src/main.js`, `src/ds.js` e `motion.json` pelos desta pasta.
3. Apagar `src/pecas/exemplo.js`.
4. `npm install && node render.mjs video`.

## Na cloud (sem placa de vídeo)
O `render.mjs` precisa de 3 opções extra no Chrome: `--no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader`. No PC não é preciso.

Tempos medidos na cloud:
- quadros de teste: ~0,6 s cada;
- vídeo de rascunho a 720p: ~3 min.

## Ficou por fazer
- O render final em 1080p, com mais desfoque de movimento.
- Música e som.
- O desenho do emblema é só um teste. Não é o logo da Eagle.
