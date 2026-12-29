# 20 mundos feitos com código

20 imagens, cada uma com o seu estilo, a sua cena e o seu tipo de render. Só código: sem fotografias nem geradores de imagem.

- `estilos.py`: plasticina, papel, cubos, maquete, bordado, lata, mar, deserto, sumo, floresta (Blender/Cycles)
- `estilos2.py`: pixar, lego, cyberpunk, synthwave, anime, bd, ps1, gravura (Blender e um acabamento próprio por estilo)
- `estilos3.py`: jogo16, cartoon (desenhados em 2D com Pillow e NumPy)
- `blueprint/`: a página com os 20 mundos

```bash
PY=python ./mundos.sh                    # as 20 finais, em imagens/mundos/
Q=.14 AM=1 python estilos2.py pixar      # rascunho em segundos
```

---

# Primeira série. Silencio: o som vira matéria

20 imagens 3D feitas só com código (Python + Blender/Cycles, sem modelos nem fotos de fora).
10 planos para o videoclipe (9:16) e 10 peças para Instagram (4:5).

- `lab.py`: o estúdio (materiais, chão, chuva, neblina, luz, câmara, revelação final)
- `props.py`: os objetos (cadeira, microfone, Hiace, bola, colunas, pano…)
- `cenas.py`: as 20 cenas
- os originais PNG ficam em `imagens/`, fora do git

```bash
pip install bpy==5.3.1 pillow      # Python 3.13
python cenas.py 1 2 3              # imagens finais em imagens/
Q=.12 AM=1 python cenas.py 1       # rascunho em segundos
AM=1 python cenas.py 1             # qualidade máxima, mais lento
```

Sem placa gráfica, cada imagem leva alguns minutos num processador de 4 núcleos.
Os textos 3D usam a fonte Inter Black; o caminho está em `FONT`, em `lab.py`.
A onda da voz (`voz()` em `props.py`) é sintética, até haver uma gravação real.

## A pessoa

- `pessoa.py`: corpo, expressões, esqueleto, pele, olhos e cabelo
- `retrato.py`: a mulher ao sol (vestido, brincos, casas, bandeirinhas, buganvília)
- `anima.py`: a mesma mulher em movimento, imagem a imagem

A anatomia, a cor da pele, os dentes, as pestanas e o molde das sobrancelhas vêm do MakeHuman (CC0). Descompactar numa pasta e indicá-la em `HUM`:

- `sys/`: https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip
- `fu/`: https://files.makehumancommunity.org/functional/faceunits01.zip
- `mpfb/`: extensão MPFB 2.0.18, em https://extensions.blender.org (só se usam os dados)

```bash
HUM=humano python retrato.py
HUM=humano python anima.py 0 45
```

## Pano Vivo

Um estilo próprio: o mundo inteiro é feito de 70 faixas tecidas que nunca param de correr. O mar é pano, a tartaruga nasce do pano, o rosto levanta-se do pano e canta.
Uma onda passa e, atrás dela, já está outra coisa. Não há cortes nem fusões.

```bash
HUM=humano LARG=1080 N=48 python pano.py 178      # uma imagem
HUM=humano LARG=720 N=12 python pano.py 0:315:1   # a volta de 10,5 s, que fecha sem corte
```

- Cada cena devolve três mapas (altura, cor de fundo e cor do desenho). Para juntar um mundo novo basta escrever essa função e pô-la em `CENAS`.
- Os motivos são geométricos e inventados, inspirados no pano di terra. Não copiam nenhum pano existente.
- A boca segue sílabas inventadas. Para cantar uma música real, trocam-se `va`, `vo` e `vi` em `rosto()` pelos tempos da gravação.
