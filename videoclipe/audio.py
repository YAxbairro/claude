"""Batida feita só com matemática: bombo, tarola, ferrinho, baixo, gaita, ondas e buzina. 96 BPM, 32 tempos."""
import sys, wave
import numpy as np
SR = 44100; SPB = 60 / 96; DUR = 32 * SPB; N = int(DUR * SR); rng = np.random.default_rng(7)
L = np.zeros(N + SR * 2); Rr = np.zeros(N + SR * 2); SEND = np.zeros(N + SR * 2)
KICK, SNARE = [0, .75, 2, 2.75], [1, 3]   # igual a src/core.js
midi = lambda n: 440 * 2 ** ((n - 69) / 12)
def t_(d): return np.arange(int(d * SR)) / SR
def put(x, beat, g=1, pan=0, send=0):
    i = int(beat * SPB * SR); 
    if i < 0: x = x[-i:]; i = 0
    x = x[:len(L) - i] * g; L[i:i+len(x)] += x * np.sqrt((1 - pan) / 2) * 1.414; Rr[i:i+len(x)] += x * np.sqrt((1 + pan) / 2) * 1.414; SEND[i:i+len(x)] += x * send
def filt(x, lo=None, hi=None):  # filtro por FFT com bordas suaves
    X = np.fft.rfft(x, len(x) + 4096); f = np.fft.rfftfreq(len(x) + 4096, 1 / SR) + 1e-6
    if lo: X *= 1 / (1 + (lo / f) ** 4)
    if hi: X *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X)[:len(x)]
def noise(d): return rng.standard_normal(int(d * SR))
def kick():
    t = t_(.42); f = 47 + 125 * np.exp(-t * 34); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5); x[:200] += noise(1)[:200] * np.linspace(.5, 0, 200); return np.tanh(x * 2.2)
def snare():
    t = t_(.3); return np.tanh((np.sin(2 * np.pi * 190 * t) * np.exp(-t * 26) * .8 + filt(noise(.3), 1300, 9000) * np.exp(-t * 17) * .9) * 1.6)
def clap():
    t = t_(.3); e = sum(np.where(t > d, np.exp(-(t - d) * k), 0) for d, k in [(0, 160), (.011, 160), (.023, 24)]); return filt(noise(.3), 900, 5200) * e
def ferro(l=.09, open_=False):  # raspar de metal
    t = t_(l); x = filt(noise(l), 4200, 13000) + .35 * np.sin(2 * np.pi * 5230 * t) + .25 * np.sin(2 * np.pi * 7810 * t); return x * np.minimum(1, t * 180) * np.exp(-t * (22 if open_ else 55)) * (.65 + .35 * np.sign(np.sin(2 * np.pi * 95 * t)))
def bass(n, d):
    t = t_(d); f = midi(n); x = np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t); return np.tanh(x * 1.5) * np.minimum(1, t * 220) * np.minimum(1, (d - t) * 45) * np.exp(-t * 1.3)
def gaita(n, d, v=1):  # duas palhetas ligeiramente desafinadas
    t = t_(d + .05); f = midi(n); x = 0
    for det, a in [(1.0, 1), (1.0062, .85), (2.003, .35)]:
        ph = 2 * np.pi * f * det * t + .06 * np.sin(2 * np.pi * 5.4 * t)
        x = x + a * sum(np.sin(k * ph) / k ** 1.05 * (1.25 if k in (3, 5) else 1) for k in range(1, 13) if k * f * det < 12000)
    e = np.minimum(1, t * 55) * np.clip((d + .05 - t) * 28, 0, 1) * (.82 + .18 * np.exp(-t * 7)); return x * e * .3 * v
# Lá menor: Am F C G
CH = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]
RIFF = [[(0, 76, .5), (.5, 74, .25), (.75, 72, .25), (1, 74, .5), (1.5, 72, .25), (1.75, 69, .75), (2.75, 72, .25), (3, 74, .5), (3.5, 76, .5)],
        [(0, 77, .5), (.5, 76, .25), (.75, 74, .25), (1, 72, .5), (1.5, 69, .25), (1.75, 72, .75), (2.75, 69, .25), (3, 72, .5), (3.5, 74, .5)],
        [(0, 76, .5), (.5, 79, .25), (.75, 76, .25), (1, 72, .5), (1.5, 76, .25), (1.75, 74, .75), (2.75, 72, .25), (3, 74, .5), (3.5, 76, .5)],
        [(0, 74, .5), (.5, 71, .25), (.75, 74, .25), (1, 79, .5), (1.5, 77, .25), (1.75, 74, .5), (2.5, 71, .25), (2.75, 74, .25), (3, 76, .25), (3.25, 74, .25), (3.5, 71, .5)]]
K, S, C = kick(), snare(), clap()
for bar in range(8):
    b0 = bar * 4; root, tri = CH[bar % 4]; full = bar >= 2
    for b, n, d in RIFF[bar % 4]:
        if bar == 0 and b < 1: continue
        put(gaita(n, d * SPB * .92, .95 if full else 1.1), b0 + b, .30, .18, .35)
    for q in range(8):  # acompanhamento no contratempo
        if q % 2 and bar: 
            for n in tri: put(gaita(n, .13), b0 + q / 2, .10, -.35, .2)
    for q in range(16):
        if bar >= 1: put(ferro(.09, q % 4 == 2), b0 + q / 4 + (.02 if q % 2 else 0), [.17, .08, .24, .1][q % 4], .4, .05)
    if bar >= 1:
        if bar == 1:
            for k in (3, 3.5): put(K, b0 + k, .8)
        else:
            for k in KICK: put(K, b0 + k, .95)
            for s in SNARE: put(S, b0 + s, .5, 0, .16); put(C, b0 + s, .5, -.1, .3)
            for b, o, d in [(0, 0, .6), (.75, 0, .5), (1.5, 12, .35), (2, 0, .6), (2.75, 7, .5), (3.5, 12, .4)]: put(bass(root - 12 + o, d * SPB), b0 + b, .5)
    elif bar == 0:
        for k in (0, 2): put(K, b0 + k, .45)
for q in range(8): put(S, 23 + q / 8, .12 + q * .05, (q % 2 - .5) * .5, .2)   # rufo para a noite
for b in (7.5, 7.78):                                                       # buzina do Hiace
    t = t_(.14 if b < 7.7 else .26); x = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (415, 523)) * np.minimum(1, t * 150) * np.clip((t[-1] - t) * 90, 0, 1); put(filt(x, 300, 3200), b, .2, -.2, .25)
t = t_(1.6); boom = np.sin(2 * np.pi * np.cumsum(38 + 40 * np.exp(-t * 6)) / SR) * np.exp(-t * 2.6)
for b in (8, 24): put(boom, b, .7); put(filt(noise(2.2), 3500, 15000) * np.exp(-t_(2.2) * 2.4), b, .2, .2, .3)
r = noise(1.25); put(filt(r, 800, 9000) * np.linspace(0, 1, len(r)) ** 3, 22, .16, 0, .2)
for i in range(6):                                                          # fogo de artifício
    x = noise(.9); put(filt(x, 60, 1800) * np.exp(-t_(.9) * 7), 28.3 + i * .62, .3, rng.uniform(-.7, .7), .5)
w = filt(noise(DUR), 180, 2600); tt = np.arange(len(w)) / SR; w *= (.35 + .65 * (.5 + .5 * np.sin(2 * np.pi * tt / 3.7)) ** 2)  # ondas
put(w * (.075 * np.exp(-tt / 2.4) + .012), 0, 1, -.1)
# Reverberação curta por convolução
ir = lambda s: np.random.default_rng(s).standard_normal(int(1.3 * SR)) * np.exp(-t_(1.3) * 5.2)
def conv(a, h): n = len(a) + len(h); return np.fft.irfft(np.fft.rfft(a, n) * np.fft.rfft(h, n), n)[:len(a)]
sd = filt(SEND, 250, 7000); L += conv(sd, ir(1)) * .022; Rr += conv(sd, ir(2)) * .022
x = np.stack([L, Rr], 1)[:N]
x = np.tanh(x * 1.15); x /= np.abs(x).max() / .93; f = int(.35 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]
with wave.open(sys.argv[1] if len(sys.argv) > 1 else 'batida.wav', 'wb') as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype('<i2').tobytes())
r = np.sqrt((x ** 2).reshape(-1, int(SPB * SR), 2).mean((1, 2))) if N % int(SPB * SR) == 0 else None; print('ok', x.shape, None if r is None else np.round(r, 2))
