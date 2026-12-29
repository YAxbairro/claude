"""Adds the guides' clips (scripts/gen-voice-free.py) to the narration sprites.

The original narrator sprites are kept as they are; this only (re)writes the
new ones (tito-*, polly-*, friends) and src/data/voice-index.json.
usage: python3 scripts/pack-voice.py <dir with the .wav clips>
"""
import json, os, subprocess, sys, wave, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT, IDX = sys.argv[1], os.path.join(ROOT, 'public/assets/voice'), os.path.join(ROOT, 'src/data/voice-index.json')
RATE, GAP, MAX = 32000, 0.18, 55
idx = json.load(open(IDX))
NEW = ('tito', 'polly', 'friends')
keep = [i for i, s in enumerate(idx['sprites']) if not s.startswith(NEW)]
remap = {o: n for n, o in enumerate(keep)}
clips = {k: [[remap[c[0]], c[1], c[2]] for c in v if c[0] in remap] for k, v in idx['clips'].items()}
names = [idx['sprites'][i] for i in keep]
for s in idx['sprites']:
    if s.startswith(NEW) and os.path.exists(f'{OUT}/{s}.mp3'): os.remove(f'{OUT}/{s}.mp3')
rows = json.loads(subprocess.check_output(['node', '--no-warnings', '--experimental-strip-types', '-e', """
const { allLines, voiceOf } = await import('./src/data/lines.ts');
console.log(JSON.stringify(Object.keys(allLines()).map((k) => [k, voiceOf(k)])));"""], cwd=ROOT))
valid = {k for k, _ in rows}
clips = {k: v for k, v in clips.items() if k in valid and v}
def bucket(k, who):  # things played together live together, so little is loaded at a time
    p = k.split('.')
    if who == 'friend': return 'friends'
    if who == 'polly': return {'en': 'polly-words', 'pf': 'polly-find', 'pq': 'polly-ask', 'pt': 'polly-ask', 'pc': 'polly-colours', 'pa': 'polly-abc', 'ps': 'polly-abc'}.get(p[0], 'polly-core' if p[0] in ('pl', 'pp', 'pr', 'pn') else 'polly-phrases')
    if p[0] in ('isl', 's', 'r', 'g'): return 'tito-isles-' + str((int(p[1]) - 20) // 3)
    if p[0] in ('i', 'tp') or p[1] in ('num', 'done') or k[2:] in ('mission0', 'mission3', 'friendLocked', 'friendReady', 'huntNum', 'huntWord', 'huntWin'): return 'tito-core'
    if p[1] in ('h', 'hh', 'o', 'f', 'fc'): return 'tito-things'
    return 'tito-world' if ' ' in open(f'{SRC}/{k}.wav.txt').read().split('|')[1] and len(open(f'{SRC}/{k}.wav.txt').read()) > 34 else 'tito-words'
groups = {}
for k, who in rows:
    if who != 'yuna': groups.setdefault(bucket(k, who), []).append(k); clips.pop(k, None)
tmp = tempfile.mkdtemp(); sil = b'\0\0' * int(RATE * GAP); total = 0
for g, ks in groups.items():
    parts, cur, acc = [], [], 0
    pcm = {k: wave.open(f'{SRC}/{k}.wav').readframes(10 ** 9) for k in ks}
    for k in ks:
        d = len(pcm[k]) / 2 / RATE + GAP
        if cur and acc + d > MAX: parts.append(cur); cur, acc = [], 0
        cur.append(k); acc += d
    parts.append(cur)
    for n, part in enumerate(parts):
        name = f'{g}-{n}' if len(parts) > 1 else g; si = len(names); names.append(name); buf = bytearray(sil)
        for k in part: clips[k] = [[si, round(len(buf) / 2 / RATE, 3), round(len(pcm[k]) / 2 / RATE, 3)]]; buf += pcm[k] + sil
        w = wave.open(f'{tmp}/a.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(bytes(buf)); w.close(); total += len(buf) / 2 / RATE
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{tmp}/a.wav', '-ac', '1', '-ar', str(RATE), '-b:a', '48k', f'{OUT}/{name}.mp3'], check=True)
json.dump({'sprites': names, 'clips': clips}, open(IDX, 'w'), separators=(',', ':'))
print(len(names), 'sprites,', round(total), 's of new speech; still missing:', [k for k in valid if k not in clips][:20])
