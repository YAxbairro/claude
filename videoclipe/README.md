# NOS RUA: videoclipe feito só com código

20 segundos, vertical, 96 BPM. Imagem em Three.js, som em Python (numpy). Não usa vídeos, fotos, modelos 3D nem samples.

| Ficheiro | O que faz |
|---|---|
| `src/core.js` | Tempo, materiais, neblina, texturas matemáticas |
| `src/people.js` | Personagens com esqueleto e os passos de dança |
| `src/world.js` | Rua, casas, mar, Hiace, colunas, fogo de artifício |
| `src/main.js` | Planos, câmara, luz e cor. A lista `SHOTS` é a montagem |
| `audio.py` | Batida, baixo, gaita, ferrinho, buzina, ondas |
| `render.cjs` | Grava imagem a imagem |

## Gerar o vídeo

Precisa de Node, Playwright com Chromium, Python com numpy, ffmpeg e o tipo de letra Inter.

```bash
npm install && npm run build
python3 audio.py batida.wav
node render.cjs --w 720 --n 12 --frames 0-479 --out frames
ffmpeg -framerate 24 -i frames/%04d.jpg -i batida.wav -vf scale=1080:1920:flags=lanczos -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest nos-rua.mp4
```

`--n` é o número de amostras por imagem (desfoque e suavidade). Para testar depressa: `--w 360 --n 1`.

## Adaptar a outra música

`BPM` e `BEATS` estão em `src/core.js`. Os planos em `SHOTS` são marcados em tempos da música (`a` e `b`), por isso os cortes caem sempre na batida. `KICK` e `SNARE` dizem onde a imagem reage.
