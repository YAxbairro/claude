# Silencio: o som vira matéria

20 imagens 3D feitas só com código (Python + Blender/Cycles, sem modelos nem fotos de fora).
10 planos para o videoclipe (9:16) e 10 peças para Instagram (4:5).

- `lab.py`: o estúdio (materiais, chão, chuva, neblina, luz, câmara, revelação final)
- `props.py`: os objetos (cadeira, microfone, Hiace, bola, colunas, pano…)
- `cenas.py`: as 20 cenas
- `blueprint/`: a página com o conceito e as imagens (JPG); os originais PNG ficam em `imagens/`, fora do git

```bash
pip install bpy==5.3.1 pillow      # Python 3.13
python cenas.py 1 2 3              # imagens finais em imagens/
Q=.12 AM=1 python cenas.py 1       # rascunho em segundos
AM=1 python cenas.py 1             # qualidade máxima, mais lento
```

Sem placa gráfica, cada imagem leva alguns minutos num processador de 4 núcleos.
Os textos 3D usam a fonte Inter Black; o caminho está em `FONT`, em `lab.py`.
A onda da voz (`voz()` em `props.py`) é sintética, até haver uma gravação real.
