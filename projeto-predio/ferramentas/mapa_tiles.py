#!/usr/bin/env python3
"""Junta mosaicos de mapa (satélite Esri ou Carto) numa imagem e devolve a função lat/lon -> píxel.
Uso: python3 mapa_tiles.py <fonte: sat|dark|light> <lat> <lon> <zoom> <largura> <altura> <saida.png>
"""
import io, json, math, sys, urllib.request
from PIL import Image

FONTES = {
    "sat": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    "dark": "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    "light": "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
}

def px(lat, lon, z, ts):
    n = 2 ** z
    return ((lon + 180) / 360 * n * ts, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n * ts)

def main():
    fonte, lat, lon, z, W, H, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6]), sys.argv[7]
    ts = 512 if "@2x" in FONTES[fonte] else 256
    cx, cy = px(lat, lon, z, ts)
    x0, y0 = cx - W / 2, cy - H / 2
    img = Image.new("RGB", (W, H))
    for tx in range(int(x0 // ts), int((x0 + W) // ts) + 1):
        for ty in range(int(y0 // ts), int((y0 + H) // ts) + 1):
            url = FONTES[fonte].format(z=z, x=tx, y=ty)
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (map-render)"})
            t = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=60).read())).convert("RGB")
            img.paste(t, (int(tx * ts - x0), int(ty * ts - y0)))
    img.save(out)
    json.dump({"z": z, "ts": ts, "x0": x0, "y0": y0, "W": W, "H": H}, open(out + ".json", "w"))
    print(out)

if __name__ == "__main__":
    main()
