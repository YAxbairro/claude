import sys, json, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = '/tmp/claude-0/s/644607179527/scratchpad/v3/'
V = R + 'dl/v2.mp4'; IMG = R + 'build/img/'; FPS = 25; W, H = 1920, 1080
BLUE = (24, 72, 150)

def font(sz):
    f = ImageFont.truetype(R + 'ins/raleway.ttf', sz)
    try: f.set_variation_by_axes([800])
    except Exception: pass
    return f

TR = {n: {int(k): np.vstack([np.array(v), [0, 0, 1]]) for k, v in json.load(open(R + f'ins/tr_{n}.json')).items()} for n in 'ABCDE'}

def make_print(name, w, cap=None, crop=None):
    im = Image.open(IMG + name).convert('RGB')
    if crop: im = im.crop(crop)
    b = max(10, int(w * 0.026)); bb = int(w * 0.10) if cap else b
    h = int(w * im.height / im.width)
    im = im.resize((w, h), Image.LANCZOS)
    pw, ph = w + 2 * b, h + b + bb
    pad = 60
    card = Image.new('RGBA', (pw + 2 * pad, ph + 2 * pad), (0, 0, 0, 0))
    sh = Image.new('L', card.size, 0); ImageDraw.Draw(sh).rectangle([pad + 6, pad + 14, pad + pw + 6, pad + ph + 14], fill=120)
    sh = sh.filter(ImageFilter.GaussianBlur(18))
    card.paste(Image.new('RGBA', card.size, (10, 20, 40, 255)), (0, 0), sh)
    ImageDraw.Draw(card).rectangle([pad, pad, pad + pw - 1, pad + ph - 1], fill=(252, 250, 246, 255))
    card.paste(im, (pad + b, pad + b))
    if cap:
        f = font(int(bb * 0.50)); d = ImageDraw.Draw(card)
        d.text((pad + b + 2, pad + b + h + bb * 0.5), cap, font=f, fill=BLUE + (255,), anchor='lm')
    return np.array(card).astype(np.float32) / 255.0

def ease_out_back(x):
    c1 = 1.5; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2

def clamp(x): return max(0.0, min(1.0, x))

def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# ---------- elements ----------
# print: (track, img, width, (cx,cy) in anchor coords, rot, t_in, t_out, caption, ref_time for coords)
PRINTS = [
    # A: 1990/91 archive
    ('A', 'a_punhos.jpg', 580, (1470, 760), -4, 35.75, 41.05, '1991 · arquivo'),
    ('A', 'voz.jpg', 780, (1420, 330), 2.5, 37.55, 41.05, 'Voz di Povo · 15 de janeiro de 1991'),
    ('A', 'a_sessao.jpg', 580, (1500, 640), 3, 39.85, 41.05, 'Assembleia Nacional · 1991'),
    # B: principles
    ('B', 'dig.jpg', 600, (1560, 500), 3, 65.6, 67.75, 'mobilidade reduzida'),
    ('B', 'lib.jpg', 600, (1585, 525), -2.5, 67.2, 68.95, 'liberdade de expressão'),
    ('B', 'igu.jpg', 600, (1555, 545), 2, 68.4, 70.3, 'um voto, igual para todos'),
    ('B', 'plu.jpg', 600, (1590, 515), -3, 69.75, 71.1, 'diálogo com associações'),
    # D: eleições
    ('D', 'urna.jpg', 640, (1330, 470), 3, 98.35, 106.0, 'mesa de voto'),
    ('D', 'ink.jpg', 600, (1560, 690), -2.5, 102.95, 106.0, 'votou'),
    # D: sufrágio (coords given in frame-112 space)
    ('D', 's1.jpg', 600, (440, 700), -3, 107.3, 112.4, 'voto acessível', 111.0),
    ('D', 'cab.jpg', 580, (460, 760), 3, 110.6, 112.4, 'voto secreto', 111.0),
]
# tiles: (track, img, rect x0,y0,x1,y1 in anchor coords, radius, t_in, t_out)
TILES = [
    ('C', 'pr.jpg', (20, 290, 416, 870), 12, 85.9, 96.0),
    ('C', 'an.jpg', (496, 290, 892, 870), 12, 87.6, 96.0),
    ('C', 'gov.jpg', (974, 290, 1370, 870), 12, 89.4, 96.0),
    ('C', 'trib.jpg', (1452, 290, 1848, 870), 12, 90.8, 96.0),
    ('E', 'p1.jpg', (56, 204, 474, 850), 14, 116.9, 124.45),
    ('E', 'p2.jpg', (528, 204, 946, 850), 14, 118.5, 124.45),
    ('E', 'p3.jpg', (998, 204, 1416, 850), 14, 120.3, 124.45),
    ('E', 'p4.jpg', (1468, 204, 1886, 850), 14, 122.0, 124.45),
]

def rot_about(cx, cy, deg, s):
    a = np.deg2rad(deg); c, si = np.cos(a) * s, np.sin(a) * s
    return np.array([[c, -si, cx - c * cx + si * cy], [si, c, cy - si * cx - c * cy], [0, 0, 1]])

P = []
for e in PRINTS:
    tr, img, w, (cx, cy), rot, ti, to, cap = e[:8]
    if len(e) > 8:  # coords given in another frame of the same track: map back to anchor
        M = TR[tr][round(e[8] * FPS)]
        q = np.linalg.inv(M) @ np.array([cx, cy, 1.0]); cx, cy = q[0], q[1]
    arr = make_print(img, w, cap)
    P.append(dict(tr=tr, arr=arr, cx=cx, cy=cy, rot=rot, ti=ti, to=to))

def tile_tex(img, x0, y0, x1, y1):
    im = Image.open(IMG + img).convert('L'); w, h = x1 - x0, y1 - y0
    s = max(w / im.width, h / im.height) * 1.08
    im = im.resize((int(im.width * s) + 1, int(im.height * s) + 1), Image.LANCZOS)
    l, t = (im.width - w) // 2, (im.height - h) // 2
    a = np.array(im.crop((l, t, l + w, t + h))).astype(np.float32) / 255
    a = (a - a.mean()) / (a.std() + 1e-6) * 0.30 + 0.5  # normalise contrast
    return np.clip(a, 0, 1)

T = []
for tr, img, (x0, y0, x1, y1), rad, ti, to in TILES:
    tex = np.zeros((H, W), np.float32); tex[y0:y1, x0:x1] = tile_tex(img, x0, y0, x1, y1)
    m = np.zeros((H, W), np.uint8)
    cv2.rectangle(m, (x0 + rad, y0), (x1 - rad, y1), 255, -1); cv2.rectangle(m, (x0, y0 + rad), (x1, y1 - rad), 255, -1)
    for px, py in [(x0 + rad, y0 + rad), (x1 - rad, y0 + rad), (x0 + rad, y1 - rad), (x1 - rad, y1 - rad)]:
        cv2.circle(m, (px, py), rad, 255, -1)
    m = cv2.GaussianBlur(m, (5, 5), 0).astype(np.float32) / 255
    T.append(dict(tr=tr, tex=tex, m=m, rect=(x0, y0, x1, y1), ti=ti, to=to))

def over(frame, rgba):
    a = rgba[..., 3:4]; frame[:] = frame * (1 - a) + rgba[..., :3] * a

def do_frame(fi, fr):
    t = fi / FPS
    for e in T:
        if not (e['ti'] <= t <= e['to'] + 0.35) or fi not in TR[e['tr']]: continue
        al = sstep(e['ti'], e['ti'] + 0.45, t) * (1 - sstep(e['to'], e['to'] + 0.3, t))
        if al <= 0: continue
        M = TR[e['tr']][fi][:2]
        m = cv2.warpAffine(e['m'], M, (W, H)); tex = cv2.warpAffine(e['tex'], M, (W, H))
        ys, xs = np.where(m > 0.01)
        if len(ys) == 0: continue
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        sub = fr[y0:y1, x0:x1]; mm = m[y0:y1, x0:x1, None]; tx = tex[y0:y1, x0:x1, None]
        inside = sub[mm[..., 0] > 0.9]
        c = np.median(inside, axis=0)  # current tile colour
        dist = np.linalg.norm(sub - c, axis=2, keepdims=True)
        keep = sstep(0.05, 0.14, dist)  # icon / label / red frames stay on top
        dark = c * 0.20; light = c + (1 - c) * 0.62
        duo = dark + (light - dark) * tx
        gy = np.linspace(0, 1, y1 - y0, dtype=np.float32)[:, None, None]
        grad = 1 - 0.6 * sstep(0.62, 0.80, gy)
        a = mm * al * 0.88 * grad * (1 - keep)
        sub[:] = sub * (1 - a) + duo * a
    for e in P:
        if not (e['ti'] <= t <= e['to'] + 0.35) or fi not in TR[e['tr']]: continue
        u = clamp((t - e['ti']) / 0.55); o = clamp((t - e['to']) / 0.3)
        al = clamp((t - e['ti']) / 0.18) * (1 - o)
        if al <= 0: continue
        s = 1.18 - 0.18 * ease_out_back(u) + 0.04 * o
        rot = e['rot'] + 5 * (1 - ease_out_back(u))
        arr = e['arr']; ah, aw = arr.shape[:2]
        A0 = np.array([[1, 0, e['cx'] - aw / 2], [0, 1, e['cy'] - ah / 2], [0, 0, 1]])
        A = TR[e['tr']][fi] @ rot_about(e['cx'], e['cy'], rot, s) @ A0
        wa = cv2.warpAffine(arr, A[:2], (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
        wa[..., 3] *= al
        ys, xs = np.where(wa[..., 3] > 0.002)
        if len(ys) == 0: continue
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        over(fr[y0:y1, x0:x1], wa[y0:y1, x0:x1])
    return fr

def active(fi):
    t = fi / FPS
    return any(e['ti'] <= t <= e['to'] + 0.35 for e in P + T)

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'still':
        for ts in sys.argv[2:]:
            fi = round(float(ts) * FPS)
            raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', f'{fi / FPS:.4f}', '-i', V, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
            fr = np.frombuffer(raw, np.uint8).reshape(H, W, 3).astype(np.float32) / 255
            fr = do_frame(fi, fr)
            Image.fromarray((fr * 255 + 0.5).astype(np.uint8)).save(R + f'ins/st_{ts}.jpg', quality=90)
    else:
        out = sys.argv[2]
        rd = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', V, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
        wr = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                               '-i', V, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p',
                               '-c:a', 'copy', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
        fi = 0
        while True:
            b = rd.stdout.read(W * H * 3)
            if len(b) < W * H * 3: break
            if active(fi):
                fr = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32) / 255
                fr = do_frame(fi, fr)
                b = (np.clip(fr, 0, 1) * 255 + 0.5).astype(np.uint8).tobytes()
            wr.stdin.write(b); fi += 1
            if fi % 250 == 0: print(fi, flush=True)
        wr.stdin.close(); wr.wait(); print('done', fi)
