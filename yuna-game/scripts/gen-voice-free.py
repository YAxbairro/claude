"""Records the guides' lines with free, offline voices (no credits needed).

Avô Tito  Piper pt-PT "Miro" (slow, a little deeper)
Friends   Piper pt-PT "Dii" (girls) and "Miro" (boys), pitched up
Polly     Kokoro-82M "af_heart" (Apache-2.0)
Miro and Dii: OpenVoiceOS, CC BY-NC-ND 4.0, so this game must stay non-commercial.

usage: python gen-voice-free.py <model dir> <out dir> [--only prefix]
needs: pip install piper-tts kokoro-onnx soundfile numpy ; models miro.onnx, dii.onnx (+ .json), kokoro.onnx, voices.bin
Then run scripts/pack-voice.py to build the sprites.
"""
import json, os, subprocess, sys, hashlib
import numpy as np, soundfile as sf
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOD, OUT = sys.argv[1], sys.argv[2]
only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else ''
os.makedirs(OUT, exist_ok=True)
lines = json.loads(subprocess.check_output(['node', '--no-warnings', '--experimental-strip-types', '-e', """
const { allLines, voiceOf } = await import('./src/data/lines.ts');
console.log(JSON.stringify(Object.entries(allLines()).map(([k, t]) => [k, t, voiceOf(k)]).filter((x) => x[2] !== 'yuna')));
"""], cwd=ROOT))
RATE = 32000

def trim(a, th=0.012, pad=0.05, sr=RATE):
    idx = np.where(np.abs(a) > th)[0]
    if not len(idx): return a
    p = int(pad * sr)
    return a[max(0, idx[0] - p): idx[-1] + p * 2]
def resample(a, sr, to=RATE):
    n = int(len(a) * to / sr)
    return np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a)
def loud(a, target=0.095):
    v = a[np.abs(a) > 0.02]
    r = np.sqrt((v ** 2).mean()) if len(v) else 1
    a = a * (target / max(r, 1e-4))
    return np.tanh(a * 1.05) / 1.05
def ff(a, filt):
    p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-af', filt, '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-'], input=a.astype(np.float32).tobytes(), stdout=subprocess.PIPE, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32)

tito = polly = None
def say_pt(text, voice, slow):
    global tito
    from piper import PiperVoice, SynthesisConfig
    tito = tito or {}
    if voice not in tito: tito[voice] = PiperVoice.load(os.path.join(MOD, voice + '.onnx'))
    ch = list(tito[voice].synthesize(text, syn_config=SynthesisConfig(length_scale=slow, noise_scale=0.45, noise_w_scale=0.55)))
    return np.concatenate([c.audio_float_array for c in ch]), ch[0].sample_rate
def say_polly(text):
    global polly
    from kokoro_onnx import Kokoro
    if polly is None: polly = Kokoro(os.path.join(MOD, 'kokoro.onnx'), os.path.join(MOD, 'voices.bin'))
    return polly.create(text, voice='af_heart', speed=0.9, lang='en-us')

n = 0
for k, text, who in lines:
    if only and not k.startswith(only): continue
    f = os.path.join(OUT, k + '.wav'); tag = f + '.txt'; sig = ('' if who == 'polly' else 'v2') + who + '|' + text
    if os.path.exists(f) and os.path.exists(tag) and open(tag).read() == sig: continue
    if who == 'polly':
        a, sr = say_polly(text if not k.startswith('pa.') else {'A': 'Ay!', 'E': 'Ee!', 'I': 'Eye!', 'O': 'Oh!', 'U': 'You!', 'R': 'Are!', 'Y': 'Why!'}.get(text[0], text[0] + '!'))
        a = loud(trim(resample(np.asarray(a), sr)))
    else:
        n_f = int(k[2:]) if who == 'friend' else 0; girl = 'Obrigada' in text
        a, sr = say_pt(text, 'dii' if girl else 'miro', 1.2 if who == 'tito' else 1.18)
        a = resample(np.asarray(a), sr)
        pitch = 0.94 if who == 'tito' else (1.06 + (n_f % 4) * 0.05 if girl else 1.14 + (n_f % 4) * 0.05)
        a = ff(a, f'asetrate={int(RATE * pitch)},aresample={RATE},highpass=f=70')
        a = loud(trim(a))
    sf.write(f, a, RATE); open(tag, 'w').write(sig); n += 1
    if n % 50 == 0: print(n, flush=True)
print('done', n, 'of', len(lines))
