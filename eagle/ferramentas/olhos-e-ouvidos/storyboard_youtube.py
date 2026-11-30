#!/usr/bin/env python3
"""
Eagle — modo "direto do link" (sem descarregar o vídeo)
=======================================================
Usa as pré-visualizações oficiais do YouTube (o storyboard que aparece quando
se passa o rato na barra do vídeo) para montar folhas de contacto com tempos.
Funciona mesmo onde o download do vídeo não é possível (ex.: cloud).

Uso:
  python storyboard_youtube.py <video_id ou url> [--html pagina.html] [--saida pasta]

--html: página do vídeo já obtida por outra via (ex.: Firecrawl rawHtml),
        para quando o pedido direto ao youtube.com é bloqueado.
"""
import argparse
import io
import math
import re
import sys
from pathlib import Path

import requests
from PIL import Image, ImageDraw, ImageFont


def video_id(s: str) -> str:
    m = re.search(r"(?:v=|youtu\.be/|shorts/)([\w-]{11})", s)
    return m.group(1) if m else s


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--html")
    ap.add_argument("--saida", default="analises")
    a = ap.parse_args()
    vid = video_id(a.video)

    html = Path(a.html).read_text(encoding="utf-8", errors="ignore") if a.html else requests.get(
        f"https://www.youtube.com/watch?v={vid}", headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "en"}, timeout=30
    ).text
    m = re.search(r'"playerStoryboardSpecRenderer":\{"spec":"([^"]+)"', html)
    if not m:
        sys.exit("Storyboard não encontrado na página (página de consentimento? use --html).")
    spec = m.group(1).replace("\\u0026", "&").split("|")
    base = spec[0]
    nivel = len(spec) - 2  # o último nível é o de maior resolução
    w, h, total, cols, rows, intervalo, nome, sigh = spec[-1].split("#")
    w, h, total, cols, rows, intervalo = map(int, (w, h, total, cols, rows, intervalo))
    dur = int(re.search(r'"lengthSeconds":"(\d+)"', html).group(1))
    passo = intervalo / 1000 if intervalo else dur / total

    frames = []
    for n in range(math.ceil(total / (cols * rows))):
        url = base.replace("$L", str(nivel)).replace("$N", nome.replace("$M", str(n)))
        url += ("&" if "?" in url else "?") + "sigh=" + sigh
        r = requests.get(url, timeout=30)
        r.raise_for_status()
        im = Image.open(io.BytesIO(r.content)).convert("RGB")
        for y in range(rows):
            for x in range(cols):
                if len(frames) < total:
                    frames.append(im.crop((x * w, y * h, (x + 1) * w, (y + 1) * h)))

    pasta = Path(a.saida) / vid / "folhas"
    pasta.mkdir(parents=True, exist_ok=True)
    try:
        fonte = ImageFont.truetype("DejaVuSans-Bold.ttf", 22)
    except OSError:
        fonte = ImageFont.load_default()
    W, H = 480, int(480 * h / w)
    for s in range(0, len(frames), 16):
        g = frames[s:s + 16]
        folha = Image.new("RGB", (4 * W, math.ceil(len(g) / 4) * H))
        for j, fr in enumerate(g):
            t = int((s + j) * passo)
            img = fr.resize((W, H))
            d = ImageDraw.Draw(img)
            d.rectangle([0, 0, 90, 28], fill=(0, 0, 0))
            d.text((5, 2), f"{t // 60:02d}:{t % 60:02d}", fill=(255, 220, 0), font=fonte)
            folha.paste(img, ((j % 4) * W, (j // 4) * H))
        folha.save(pasta / f"folha{s // 16 + 1:02d}.jpg", quality=85)
    print(f"✅ {len(frames)} frames (1 a cada {passo:.1f}s) → {pasta}")


if __name__ == "__main__":
    main()
