# CNE · 32 anos: filme institucional (Papel + Cubo)

Código da animação e da banda sonora. As fotografias, os vídeos, a música e a voz não estão aqui: têm direitos próprios.

- `s5.js`: as 26 cenas, a ordem, os tempos e as transições. `lib.js`, `s1.js` e `s4.js` são a base.
- `pm.py`, `pmb.py`, `paper.py`, `cut.py`: peças de papel e recortes.
- `rf.sh`: render completo (5794 quadros, 25 por segundo). `pv.sh PASTA t1 t2 ...`: quadros soltos.
- `mix.py`: música, efeitos e voz-off. Cada frase da voz entra na sua cena e a música baixa por baixo dela.
- `tempos.json`: início de cada cena, acertado pela voz.

Música: "We Will Get It" (Mixkit, n.º 598). A licença gratuita cobre internet e redes sociais; não cobre televisão nem rádio.

## Versão 3 (pasta `v3/`)

A narração é contínua e a imagem segue as palavras (`tempos.json`), não o contrário.

- `voz3.py` encurta os silêncios e calcula o tempo de cada palavra.
- `clipes.txt` lista os excertos dos vídeos da CNE (início, duração, recorte). São usados à velocidade original.
- `fotos.py`, `rostos.py` e `mapa.js` preparam fotografias, desenhos a lápis, rostos e mapa-múndi.
- `s6.js` contém as cenas, a câmara e a linha vermelha contínua. Usa as ferramentas de `lib.js`, `s1b.js`, `s4b.js` e `s5b.js`.
- `pv6.sh` gera quadros de teste. `render.sh` gera o filme em 4 processos.
- `mix3.py` junta voz, música e efeitos.

Música: "Discovery" by Scott Buckley, released under CC-BY 4.0, www.scottbuckley.com.au. O crédito é obrigatório na publicação.
