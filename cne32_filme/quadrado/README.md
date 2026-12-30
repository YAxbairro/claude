# Filme "32 anos" em 1080×1080 (Instagram)

Mesma montagem, textos, tempos e som do filme aprovado (4570 quadros, 25 fps, 182,8 s), com as cenas redesenhadas para o quadrado.

- `sq.js`: composição quadrada de todas as cenas, carregada depois dos scripts de `../v13`; `capq.js` gera os quadros.
- `ultimo_ecra.html`, `ultimo_ecra_cap.js`, `md.py`: último ecrã no quadrado, com desfoque de movimento.
- `med.py`: mede no filme final o desaparecer da intérprete, o fecho a negro e a cena onde o logótipo passa a branco.
- `comp.py`: junta cenas, intérprete de língua gestual, logótipo e último ecrã.
- `med_interprete.py`: mede o desaparecer da intérprete em luz linear, como o Premiere mistura (substitui a medida de `med.py`).
- `val.py`: compara a intérprete com a do filme aprovado em todos os quadros (margens, partes em falta, restos do fundo). Correr sempre antes de entregar.
- `chk.py`: procura quadros isolados com falhas.

Fotos, vídeo, voz e música não estão no repositório.
