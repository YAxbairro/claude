# Banda sonora original de "Destino: Praia" (afro-house 120 BPM + efeitos), sintetizada de raiz.
# Uso: python3 synth.py events.json saida.wav
import sys, json, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 48000; DUR = 15.0; N = int(SR * DUR)
rng = np.random.default_rng(11)
ev = json.load(open(sys.argv[1]))
BEAT = 0.5

def S(t): return int(round(t * SR))
def tt(d): return np.arange(int(d * SR)) / SR
def filt(x, f, kind='low', o=2):
    return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
def noise(d): return rng.standard_normal(int(d * SR))

class Bus:
    def __init__(s): s.L = np.zeros(N); s.R = np.zeros(N)
    def add(s, sig, t, g=1.0, pan=0.0):
        i = S(t)
        if i >= N or i + len(sig) <= 0: return
        if i < 0: sig = sig[-i:]; i = 0
        sig = sig[:N - i] * g
        a = (pan + 1) * np.pi / 4
        s.L[i:i + len(sig)] += sig * np.cos(a) * 1.414
        s.R[i:i + len(sig)] += sig * np.sin(a) * 1.414
music, verbsend, sfx, drums = Bus(), Bus(), Bus(), Bus()

# ---------------- instrumentos ----------------
def kick(muff=False):
    t = tt(.42); f = 44 + 130 * np.exp(-t * 32)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6.5)
    x += filt(noise(.42), 3000) * np.exp(-t * 260) * .35
    x = np.tanh(1.6 * x)
    return filt(x, 160) if muff else x
def clap():
    t = tt(.32); n = filt(noise(.32), [900, 3200], 'band')
    env = np.exp(-t * 20)
    for d in (0, .009, .018): env += (t >= d) * np.exp(-(t - d).clip(0) * 180) * .8
    return n * env * .6
def shaker(acc=1.0):
    t = tt(.07); return filt(noise(.07), 6500, 'high') * np.exp(-t * 55) * .17 * acc
def hat_open():
    t = tt(.2); return filt(noise(.2), 8000, 'high') * np.exp(-t * 18) * .11
def conga(f):
    t = tt(.32); fr = f * (1 + .25 * np.exp(-t * 60))
    return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 16) + filt(noise(.32), 2000) * np.exp(-t * 90) * .15) * .5
def rim():
    t = tt(.05); return filt(noise(.05), [1500, 2600], 'band') * np.exp(-t * 120) * .8 + np.sin(2 * np.pi * 1700 * t) * np.exp(-t * 90) * .3
def logdrum(f, d=.42):
    t = tt(d); fr = f * (1 + .6 * np.exp(-t * 45))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    x = (np.sin(ph) + .35 * np.sin(2 * ph) + .15 * np.sin(3 * ph)) * np.exp(-t * 5.5)
    return np.tanh(2.2 * x) * .55
def marimba(f, d=.6):
    t = tt(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + .32 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t * 22) + .1 * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t * 45)
    return x * (1 - np.exp(-t * 900)) * .35
def saw(f, t): return 2 * ((f * t) % 1) - 1
def pad(freqs, d, cut=2200, att=.25, rel=.5):
    t = tt(d); x = np.zeros(len(t))
    for f in freqs:
        for det in (-.006, 0, .007): x += saw(f * (1 + det), t + rng.random())
    x = filt(x / (len(freqs) * 3), cut)
    env = np.minimum(1, t / att) * np.minimum(1, (d - t) / rel).clip(0)
    return x * env * .5
def bell(f, d=1.6):
    t = tt(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.6) + .45 * np.sin(2 * np.pi * 2.0 * f * t) * np.exp(-t * 4.5) + .2 * np.sin(2 * np.pi * 4.07 * f * t) * np.exp(-t * 9)
    return x * (1 - np.exp(-t * 600)) * .45
def sweep(d, f0, f1, q=.7, shape='bell', g=1.0):
    """ruído com filtro passa-banda que varre de f0 a f1"""
    n = int(d * SR); x = rng.standard_normal(n); y = np.zeros(n)
    fr = f0 * (f1 / f0) ** (np.arange(n) / n)
    lo = bp = 0.0
    for i in range(n):
        F = 2 * np.sin(np.pi * min(fr[i], SR / 6) / SR)
        hi = x[i] - lo - q * bp; bp += F * hi; lo += F * bp; y[i] = bp
    u = np.arange(n) / n
    env = np.sin(np.pi * u) ** 1.5 if shape == 'bell' else (u ** 2.2 if shape == 'rise' else (1 - u) ** 2)
    return y * env * .35 * g
def boom():
    t = tt(2.2); f = 34 + 60 * np.exp(-t * 9)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.8)
    return np.tanh(1.8 * x) * .9 + filt(noise(2.2), 300) * np.exp(-t * 4) * .4
def crash(d=2.4):
    t = tt(d); return filt(noise(d), 4500, 'high') * np.exp(-t * 2.2) * .24
def flapclick(seed):
    r = np.random.default_rng(seed); t = tt(.03)
    c = filt(r.standard_normal(len(t)), [1600 + r.random() * 1600, 5200], 'band') * np.exp(-t * 420)
    c += np.sin(2 * np.pi * (380 + r.random() * 160) * t) * np.exp(-t * 260) * .5
    return c
def typeclick(seed):
    r = np.random.default_rng(seed); t = tt(.06)
    return filt(r.standard_normal(len(t)), 1800, 'high') * np.exp(-t * 300) * .8 + np.sin(2 * np.pi * 210 * t) * np.exp(-t * 120) * .5
def stampfx():
    t = tt(.5); f = 50 + 90 * np.exp(-t * 30)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) * 1.2
    x += filt(noise(.5), 2400) * np.exp(-t * 55) * .9 + filt(noise(.5), 5000, 'high') * np.exp(-t * 150) * .4
    return np.tanh(1.5 * x)
def tearfx(d=.5):
    n = int(d * SR); x = np.zeros(n); r = np.random.default_rng(5)
    for i in r.integers(0, n - 400, 260): x[i:i + 300] += r.standard_normal(300) * np.exp(-np.arange(300) / 40) * (.4 + r.random())
    x = filt(x, [1500, 7500], 'band'); u = np.arange(n) / n
    return x * (np.minimum(1, u * 8) * (1 - u) ** .6) * .7
def printer(d=.85):
    t = tt(d); motor = filt(saw(118, t) + .4 * saw(236, t), 900) * .25
    steps = (np.sin(2 * np.pi * 22 * t) > .2).astype(float); steps = filt(steps, 60)
    clicks = filt(noise(d), [1200, 4000], 'band') * steps * .25
    env = np.minimum(1, t / .03) * np.minimum(1, (d - t) / .05).clip(0)
    return (motor * (.6 + .4 * steps) + clicks) * env
def scanbuzz(d=.6):
    t = tt(d); x = filt(saw(1400, t) * (np.sin(2 * np.pi * 34 * t) > 0), [1000, 5000], 'band') * .08
    return x * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .04).clip(0)

# ---------------- harmonia (lá menor) ----------------
A3, C4, E4, G4, B4 = 220, 261.63, 329.63, 392, 493.88
F3, D3, D4, B3, G3, E3, C3 = 174.61, 146.83, 293.66, 246.94, 196, 164.81, 130.81
CH = {'Am9': [A3, C4, E4, G4, B4], 'Fmaj7': [F3, A3, C4, E4], 'Dm9': [D3, F3, A3, C4, E4], 'Cmaj7': [C3, E3, G3, B3, D4], 'G69': [G3, B3, D4, E4]}
ROOT = {'Am9': 55, 'Fmaj7': 43.65, 'Dm9': 73.42, 'Cmaj7': 65.41, 'G69': 49.0}
BARS = ['Am9', 'Fmaj7', 'Dm9', 'Am9', 'Fmaj7', 'Cmaj7', 'G69', 'Am9']  # 2 s por compasso
PENT = [440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5]

# ---------- introdução (0,8 – 5,5): pad que abre, marimba, percussão que cresce ----------
for b in range(3):
    t0 = b * 2.0; d = 2.0 if b < 2 else 3.5
    if t0 + d > 5.5: d = 5.5 - t0
    cut = 500 + 900 * b
    music.add(pad(CH[BARS[b]], d + .05, cut=cut, att=.4 if b == 0 else .05, rel=.06), max(t0, .7), .9 if b == 0 else .8)
    verbsend.add(pad(CH[BARS[b]], d, cut=cut, att=.4, rel=.06), max(t0, .7), .25)
mot = [(0, 3), (1.5, 4), (2.5, 2), (3, 3), (5, 1), (6, 2)]
for bar in (1, 2):
    for st, k in mot:
        tm = bar * 2.0 - 1.0 + st * .25
        if 1.0 < tm < 5.4:
            music.add(marimba(PENT[k]), tm, .5 + .1 * bar, pan=-.3 + .1 * k); verbsend.add(marimba(PENT[k]), tm, .3)
for i in range(int((5.5 - 1.0) / .125)):
    tm = 1.0 + i * .125; g = .35 + .65 * (tm - 1) / 4.5
    drums.add(shaker(1.0 if i % 2 else .6), tm, g * .8, pan=.35)
for b in range(int((5.5 - 3.0) / .5)): drums.add(kick(muff=True), 3.0 + b * .5, .55 + .1 * b)
for i, st in enumerate([3, 6, 10, 11, 14]):
    for bar in (2,):
        tm = 4.0 + st * .125
        if tm < 5.45: drums.add(conga(196 if i % 2 else 294), tm, .5, pan=-.4)
# rufo
tm = 4.5; step = .125
while tm < 5.45:
    drums.add(rim(), tm, .25 + .5 * (tm - 4.5)); tm += step
    if tm > 5.0: step = .0625
sfx.add(sweep(1.7, 300, 9000, q=.5, shape='rise', g=1.3), 3.8)
# sucção para o silêncio (mergulho no "O")
rev = sweep(.55, 6000, 400, q=.4, shape='rise', g=1.6); sfx.add(rev, 4.98)
sfx.add(sweep(.5, 200, 2500, q=.6, g=.8), 5.0, pan=0)

# ---------- DROP 6,0 – 14,0 ----------
for b in range(16):
    tb = 6.0 + b * BEAT
    drums.add(kick(), tb, 1.0)
    if b % 2 == 1: drums.add(clap(), tb, .7); verbsend.add(clap(), tb, .35)
    drums.add(hat_open(), tb + .25, .9, pan=.25)
    for k in range(4):
        drums.add(shaker(1.0 if k in (1, 3) else .55), tb + k * .125, .7, pan=.35)
CONGA = [(3, 196), (6, 294), (10, 196), (11, 262), (14, 294)]
for bar in range(4):
    for st, f in CONGA: drums.add(conga(f), 6.0 + bar * 2 + st * .125, .55, pan=-.45)
    for st, f in [(7, 0), (15, 0)]: drums.add(rim(), 6.0 + bar * 2 + st * .125, .35, pan=.5)
LOG = [(0, 1), (3, 1), (6, 2), (10, 1), (12, 1.5), (14, 2)]
for bar in range(4):
    ch = BARS[3 + bar]
    for st, m in LOG: music.add(logdrum(ROOT[ch] * m), 6.0 + bar * 2 + st * .125, .9)
MEL = [(0, 5), (2, 4), (3, 3), (6, 4), (8, 2), (10, 3), (11, 4), (14, 1)]
for bar in range(4):
    for st, k in MEL:
        kk = k + (1 if bar == 3 and st > 8 else 0)
        tm = 6.0 + bar * 2 + st * .125
        music.add(marimba(PENT[min(kk, 6)]), tm, .55, pan=-.25 + .08 * kk); verbsend.add(marimba(PENT[min(kk, 6)]), tm, .25)
for bar in range(4):
    ch = BARS[3 + bar]; tm = 6.0 + bar * 2
    p = pad(CH[ch], 2.0, cut=3200, att=.02, rel=.1)
    # sidechain
    duck = 1 - .55 * np.exp(-((tt(2.0) % BEAT)) * 9)
    music.add(p * duck, tm, .5); verbsend.add(p, tm, .2)
# impactos
music.add(boom(), 6.0, 1.0); drums.add(crash(), 6.0, 1.0); verbsend.add(crash(), 6.0, .4)
music.add(pad(CH['Am9'], .5, cut=5000, att=.005, rel=.4), 6.0, .7)
# fim: 14,0
music.add(boom(), 14.0, .7); drums.add(crash(2.0), 14.0, .8); drums.add(kick(), 14.0, 1.0)
fin = pad(CH['Am9'], 1.0, cut=4000, att=.005, rel=.9); music.add(fin, 14.0, .7); verbsend.add(fin, 14.0, .5)
for i, k in enumerate([0, 2, 3, 5, 6]): music.add(bell(PENT[k] * 1, 1.2), 14.0 + i * .06, .25, pan=-.4 + .2 * i); verbsend.add(bell(PENT[k]), 14.0 + i * .06, .3)

# ---------------- efeitos ----------------
sfx.add(bell(659.25, 1.4), .04, .55, pan=-.1); sfx.add(bell(523.25, 1.8), .42, .55, pan=.1)
verbsend.add(bell(659.25, 1.4), .04, .4); verbsend.add(bell(523.25, 1.8), .42, .4)
for k, (tm, v) in enumerate(ev['flap']):
    sfx.add(flapclick(k), tm + .004, .16 * v * (.7 + .6 * rng.random()), pan=rng.uniform(-.6, .6))
# linha lima / painel entra
sfx.add(sweep(.35, 800, 5000, q=.5, g=.6), .62, pan=0)
# cartão
sfx.add(sweep(.3, 3000, 400, q=.5, g=.7), 6.9)
sfx.add(printer(.84), 7.08, .8)
TYP = [('TU', 7.5, 7.6), ('CD 0401', 7.65, 7.9), ('04 JAN 2027', 7.95, 8.35), ('1A', 8.4, 8.5)]
k = 0
for s, a, b in TYP:
    for i in range(1, len(s) + 1):
        tm = a + (b - a) * i / len(s) - (b - a) / len(s) / 2; sfx.add(typeclick(100 + k), tm, .5, pan=rng.uniform(-.2, .2)); k += 1
sfx.add(scanbuzz(.62), 8.55, .9)
sfx.add(sweep(.4, 300, 3000, q=.6, g=.9), 9.12)  # zoom para a porta
for tm in (9.5, 10.3, 11.1): sfx.add(sweep(.32, 600, 6000, q=.5, g=1.2), tm - .06, pan=-.3 + .3 * (tm - 9.5)); music.add(np.zeros(1), tm)
sfx.add(sweep(.3, 4000, 300, q=.5, g=.9), 11.7)
sfx.add(stampfx(), 12.0, 1.1); drums.add(crash(1.4), 12.0, .45); music.add(boom(), 12.0, .45)
sfx.add(tearfx(.45), 12.45, .9, pan=.2); sfx.add(sweep(.5, 2500, 300, q=.5, g=.8), 12.6, pan=.6)
sfx.add(sweep(.45, 300, 2200, q=.6, g=.7), 13.25)
sfx.add(sweep(.3, 1200, 300, q=.6, g=.4), 13.62, pan=-.3); sfx.add(sweep(.3, 1200, 300, q=.6, g=.3), 14.1, pan=.3)

# ---------------- mistura ----------------
def gate_silence(x):
    g = np.ones(N); a, b = S(5.5), S(6.0); f = S(.012)
    g[a:b] = 0; g[a - f:a] = np.linspace(1, 0, f)
    return x * g
ir_t = tt(1.6); irL = filt(rng.standard_normal(len(ir_t)), 6000) * np.exp(-ir_t * 3.4); irR = filt(rng.standard_normal(len(ir_t)), 6000) * np.exp(-ir_t * 3.4)
irL /= np.sqrt((irL ** 2).sum()); irR /= np.sqrt((irR ** 2).sum())
vL = fftconvolve(verbsend.L, irL)[:N]; vR = fftconvolve(verbsend.R, irR)[:N]
mL = gate_silence(music.L + drums.L + vL * .55); mR = gate_silence(music.R + drums.R + vR * .55)
L = mL + sfx.L; R = mR + sfx.R
# saída suave no fim
fo = np.ones(N); i0 = S(14.55); fo[i0:] = np.linspace(1, 0, N - i0) ** 1.5; L *= fo; R *= fo
L = filt(filt(L, 28, 'high'), 15000); R = filt(filt(R, 28, 'high'), 15000)
# loudness aproximado e limitador suave
seg = slice(S(6.0), S(14.0)); rms = np.sqrt(((L[seg] ** 2 + R[seg] ** 2) / 2).mean())
gain = 10 ** (-11.5 / 20) / rms; L *= gain; R *= gain
L = np.tanh(L * 1.1) / 1.1 * .97; R = np.tanh(R * 1.1) / 1.1 * .97
pk = max(abs(L).max(), abs(R).max()); L /= pk / .94; R /= pk / .94
wavfile.write(sys.argv[2], SR, (np.stack([L, R], 1) * 32767).astype(np.int16))
print('ok', sys.argv[2], 'pico', round(pk, 3))
