"""Paints the islands that have no illustration of their own: the sandy island
(08-praia) with its shells painted out, plus themed objects from items/."""
import numpy as np, cv2, sys, os
from PIL import Image, ImageFilter
A = 'public/assets/'
SRC = Image.open(A + 'islands/08-praia.webp').convert('RGBA')
W, H = SRC.size
def base():
    a = np.array(SRC); rgb = a[..., :3][..., ::-1].copy()
    m = np.zeros((H, W), np.uint8)
    for (cx, cy, rx, ry, ang) in BLOBS: cv2.ellipse(m, (int(cx * W), int(cy * H)), (int(rx * W), int(ry * H)), ang, 0, 360, 255, -1)
    # Sand tone from the clean front of the beach, with soft light from the left and a little grain.
    s = cv2.GaussianBlur(cv2.inpaint(rgb, m, 9, cv2.INPAINT_TELEA), (0, 0), 14).astype(np.float32)
    tone = np.array([158, 205, 238], np.float32); s = s * .35 + tone * .65
    g = np.random.default_rng(3).normal(0, 1, (H, W)).astype(np.float32); g = cv2.GaussianBlur(g, (0, 0), 1.1) * 9
    s += g[..., None]
    k = cv2.GaussianBlur(m, (0, 0), 7).astype(np.float32)[..., None] / 255
    out = np.clip(rgb * (1 - k) + s * k, 0, 255).astype(np.uint8)
    al = np.maximum(a[..., 3], (m > 0).astype(np.uint8) * 0)
    al = np.maximum(al, np.where(m > 0, 255, 0).astype(np.uint8))
    # Nothing behind the beach: cut the back edge as a soft arc, then plant bushes along it.
    yy, xx = np.mgrid[0:H, 0:W]; back = (.335 + .10 * ((xx / W - .48) / .2) ** 2) * H
    hole = (np.abs(xx / W - .48) < .235) & (yy < back) & (m > 0); al[hole] = 0
    im = Image.fromarray(np.dstack([out[..., ::-1], al]))
    bush = SRC.crop((int(.17 * W), int(.255 * H), int(.32 * W), int(.45 * H))); ba = np.array(bush); lum = ba[..., :3].astype(int)
    green = (lum[..., 1] > lum[..., 0] * .93) | (lum[..., 0] < 105) | ((lum[..., 0] - lum[..., 1]) > 60)
    k = cv2.morphologyEx((green & (ba[..., 3] > 128)).astype(np.uint8) * 255, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(k)
    k = np.where(lab == 1 + st[1:, 4].argmax(), 255, 0).astype(np.uint8); ba[..., 3] = cv2.GaussianBlur(k, (0, 0), .8); bush = Image.fromarray(ba)
    for x, y, sc, flip in [(.265, .47, .9, 1), (.70, .47, .9, 0), (.33, .44, 1, 0), (.63, .44, 1, 1), (.41, .41, .95, 1), (.55, .41, .95, 0), (.48, .42, 1.1, 0)]:
        q = bush.resize((int(bush.width * sc), int(bush.height * sc)), Image.LANCZOS); q = q.transpose(Image.FLIP_LEFT_RIGHT) if flip else q
        lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); lay.paste(q, (int(x * W - q.width / 2), int(y * H - q.height)), q); im = Image.alpha_composite(im, lay)
    return im
BLOBS = [(.47, .22, .20, .20, 0), (.30, .60, .17, .15, 0), (.67, .52, .22, .20, 0), (.47, .76, .16, .11, 15), (.48, .48, .26, .16, 0)]
# Objects: (file, x centre, y foot, height), back to front, as fractions of the image.
SCENES = {
 '06-corpo': [('baloico', .33, .50, .36), ('escorrega', .69, .55, .30), ('bola', .47, .78, .20)],
 '12-musica': [('piano', .50, .50, .44), ('tambor', .33, .74, .22), ('guitarra', .72, .74, .34)],
 '14-cuidado': [('semaforo', .34, .60, .46), ('terra', .62, .54, .32), ('regador', .56, .80, .20)],
 '15-nuvens': [('arco-iris', .48, .44, .34), ('nuvem', .31, .70, .18), ('sol', .68, .70, .27)],
 '20-somas': [('maca', .33, .56, .28), ('maca', .52, .50, .28), ('morango', .70, .60, .26), ('banana', .46, .79, .20)],
 '21-silabas': [('tambor', .50, .52, .36), ('maracas', .31, .74, .20), ('xilofone', .64, .76, .18)],
 '22-contrarios': [('elefante', .43, .62, .50), ('joaninha', .71, .74, .13)],
 '23-emocoes': [('peluche', .48, .58, .42), ('gota', .29, .72, .20), ('sol', .70, .74, .22)],
 '24-rainbow': [('arco-iris', .48, .48, .40), ('paleta', .36, .76, .19), ('pincel', .67, .77, .27)],
 '25-palavras': [('caderno', .36, .58, .38), ('globo', .65, .56, .32), ('mochila', .52, .80, .24)],
 '26-mercado': [('ananas', .37, .52, .42), ('milho', .62, .52, .34), ('melancia', .46, .78, .18), ('uvas', .73, .74, .22)],
 '27-animais': [('elefante', .38, .58, .44), ('cavalo', .68, .60, .32), ('tartaruga', .50, .80, .18)],
 '28-codigo': [('satelite', .37, .50, .32), ('extraterrestre', .65, .60, .38), ('helicoptero', .43, .79, .21)],
 '29-relogio': [('sino', .48, .52, .40), ('sol', .30, .74, .22), ('lua', .69, .74, .22)],
 '30-cidade': [('castelo', .52, .46, .40), ('autocarro', .36, .73, .25), ('semaforo', .72, .72, .32)],
 '31-dino': [('../friends/dino', .46, .62, .50), ('ovo', .71, .70, .22), ('ovo', .28, .74, .16)],
 '32-detetives': [('telescopio', .40, .60, .46), ('candeeiro', .69, .58, .30), ('oculos', .53, .79, .14)],
 '33-vulcao': [('../friends/dragao', .50, .62, .52), ('cometa', .72, .76, .20), ('abobora', .28, .74, .16)],
 '34-tesouro': [('castelo-areia', .40, .56, .40), ('coroa', .68, .58, .24), ('presente', .42, .80, .20), ('perola', .67, .79, .17)],
}
def main():
    b = base(); b.save('/tmp/base.png') if '--debug' in sys.argv else None
    for n, (name, objs) in enumerate(SCENES.items()):
        im = b.transpose(Image.FLIP_LEFT_RIGHT) if n % 2 else b.copy()
        if n % 2: objs = [(f, min(.72, 1 - x + (.04 if x > .5 else 0)), y, hh) for f, x, y, hh in objs]
        for f, x, y, hh in objs:
            o = Image.open(f'{A}items/{f}.webp').convert('RGBA'); o = o.crop(o.getbbox()); k = hh * H / o.height
            if o.width * k > .46 * W: k = .46 * W / o.width
            o = o.resize((round(o.width * k), round(o.height * k)), Image.LANCZOS)
            X, Y = round(x * W - o.width / 2), round(y * H - o.height)
            sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); e = np.zeros((H, W), np.uint8)
            cv2.ellipse(e, (round(x * W) + 8, round(y * H) - 5), (round(o.width * .46), max(8, round(o.width * .12))), 0, 0, 360, 120, -1)
            e = np.array(Image.fromarray(e).filter(ImageFilter.GaussianBlur(9))); e = np.minimum(e, np.array(im)[..., 3])
            sh = Image.fromarray(np.dstack([np.full((H, W), 70, np.uint8), np.full((H, W), 45, np.uint8), np.full((H, W), 20, np.uint8), e]))
            im = Image.alpha_composite(im, sh); lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); lay.paste(o, (X, Y), o); im = Image.alpha_composite(im, lay)
        im.save(f'{A}islands/{name}.webp', quality=90)
main()
