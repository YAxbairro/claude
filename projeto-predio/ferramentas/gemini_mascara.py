#!/usr/bin/env python3
"""Máscara de segmentação de um objeto numa foto, com o Gemini (texto + máscara PNG).
Uso: python3 gemini_mascara.py foto.jpg "descrição do objeto" saida_mascara.png
"""
import base64, io, json, os, re, sys, urllib.request
from PIL import Image

img, alvo, out = sys.argv[1], sys.argv[2], sys.argv[3]
modelo = os.environ.get("MASK_MODEL", "gemini-2.5-flash")
im = Image.open(img).convert("RGB")
buf = io.BytesIO(); im.save(buf, "JPEG", quality=92)
prompt = (f"Give the segmentation mask for: {alvo}. Output a JSON list with one entry, with keys "
          "\"box_2d\" ([y0,x0,y1,x1] normalised 0-1000), \"mask\" (base64 PNG) and \"label\".")
body = {"contents": [{"parts": [{"inline_data": {"mime_type": "image/jpeg", "data": base64.b64encode(buf.getvalue()).decode()}}, {"text": prompt}]}],
        "generationConfig": {"temperature": 0.2}}
req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent",
                             data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": "proxy"})
try:
    res = json.loads(urllib.request.urlopen(req, timeout=300).read())
except urllib.error.HTTPError as e:
    print(e.read().decode()[:800], file=sys.stderr); sys.exit(1)
txt = "".join(p.get("text", "") for p in res["candidates"][0]["content"]["parts"])
txt = re.sub(r"^```(json)?|```$", "", txt.strip(), flags=re.M)
item = json.loads(txt)[0]
y0, x0, y1, x1 = item["box_2d"]
W, H = im.size
bx0, by0, bx1, by1 = int(x0 / 1000 * W), int(y0 / 1000 * H), int(x1 / 1000 * W), int(y1 / 1000 * H)
m = item["mask"].split(",", 1)[-1]
mk = Image.open(io.BytesIO(base64.b64decode(m))).convert("L").resize((bx1 - bx0, by1 - by0))
full = Image.new("L", (W, H), 0); full.paste(mk, (bx0, by0))
full.save(out); print(out, item.get("label"), (bx0, by0, bx1, by1))
