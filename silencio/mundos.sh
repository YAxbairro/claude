#!/bin/sh
# as 20 imagens finais, uma de cada vez. PY = python com bpy
PY=${PY:-python}; export OUT=${OUT:-imagens/mundos}; mkdir -p "$OUT"
$PY estilos3.py cartoon jogo16
AM=1 $PY estilos2.py ps1 anime bd gravura
for n in pixar lego cyberpunk synthwave; do AM=${AM:-.4} $PY estilos2.py $n; done
for n in cubos sumo mar floresta plasticina papel maquete bordado lata deserto; do AM=${AM:-.4} $PY estilos.py $n; done
