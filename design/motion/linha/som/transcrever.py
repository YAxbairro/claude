from faster_whisper import WhisperModel
import json,sys
m=WhisperModel("small",device="cpu",compute_type="int8")
import subprocess,numpy as np
a=np.frombuffer(subprocess.check_output(["ffmpeg","-loglevel","error","-i","som/voz-sandra.mp3","-ac","1","-ar","16000","-f","s16le","-"]),np.int16).astype(np.float32)/32768
segs,info=m.transcribe(a,language="pt",word_timestamps=True,vad_filter=False)
W=[]
for s in segs:
    print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}")
    for w in s.words: W.append([round(w.start,2),round(w.end,2),w.word.strip()])
json.dump(W,open("som/palavras.json","w"),ensure_ascii=False)
