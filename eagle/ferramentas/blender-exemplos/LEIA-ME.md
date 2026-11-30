# Blender só com código (30/11/2026)

`eagle-fisica.py`:
- as letras E-A-G-L-E e 14 blocos caem com **física real** (rigid body) e assentam;
- render Cycles com foco raso e luz de área.

Como correr:
1. `pip install bpy==5.3.0` (ou instalar o Blender normal);
2. `python eagle-fisica.py -- pasta/frames/` (com o Blender normal: `blender -b -P eagle-fisica.py -- pasta/frames/`);
3. `ffmpeg -framerate 24 -i pasta/frames/%04d.png -pix_fmt yuv420p eagle-fisica.mp4`.

Na cloud, em CPU, 96 frames a 960×540 com 24 amostras demoraram cerca de 25 min. Num PC com placa gráfica é bem mais rápido.
