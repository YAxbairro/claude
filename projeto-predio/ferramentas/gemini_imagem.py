#!/usr/bin/env python3
"""Gera ou edita imagens com a API do Google Gemini (Nano Banana Pro), o mesmo modelo da app Gemini.

Uso:
  python3 gemini_imagem.py --img foto.jpg [--img referencia.jpg ...] --prompt "..." --out saida.jpg [--ratio 3:2]

Chave: variável GEMINI_API_KEY (num ambiente com proxy pode ser qualquer valor).
"""
import argparse, base64, json, mimetypes, os, sys, urllib.request

MODEL = "gemini-3-pro-image"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--prompt", required=True)
    ap.add_argument("--img", action="append", default=[])
    ap.add_argument("--out", required=True)
    ap.add_argument("--ratio", default=None)
    ap.add_argument("--model", default=MODEL)
    ap.add_argument("--size", default=None, help="1K, 2K ou 4K")
    a = ap.parse_args()

    parts = []
    for p in a.img:
        mime = mimetypes.guess_type(p)[0] or "image/jpeg"
        parts.append({"inline_data": {"mime_type": mime, "data": base64.b64encode(open(p, "rb").read()).decode()}})
    parts.append({"text": a.prompt})
    cfg = {"responseModalities": ["IMAGE"]}
    ic = {}
    if a.ratio:
        ic["aspectRatio"] = a.ratio
    if a.size:
        ic["imageSize"] = a.size
    if ic:
        cfg["imageConfig"] = ic
    body = {"contents": [{"role": "user", "parts": parts}], "generationConfig": cfg}
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{a.model}:generateContent",
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": os.environ.get("GEMINI_API_KEY", "proxy")},
    )
    try:
        res = json.loads(urllib.request.urlopen(req, timeout=600).read())
    except urllib.error.HTTPError as e:
        print(e.read().decode()[:2000], file=sys.stderr)
        sys.exit(1)
    for part in res.get("candidates", [{}])[0].get("content", {}).get("parts", []):
        data = part.get("inlineData") or part.get("inline_data")
        if data:
            os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
            open(a.out, "wb").write(base64.b64decode(data["data"]))
            print(a.out)
            return
    print(json.dumps(res)[:2000], file=sys.stderr)
    sys.exit(1)


if __name__ == "__main__":
    main()
