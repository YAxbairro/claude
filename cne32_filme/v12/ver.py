import numpy as np,soundfile as sf,json,librosa,pyloudnorm as pl
J=json.load(open('j.json'))['J'][:-2]
def st(f):
    y,sr=sf.read(f);M=pl.Meter(sr);D=len(y)/sr;return y,sr,[M.integrated_loudness(y[int(t*sr):int((t+4)*sr)]) for t in np.arange(0,D-4,2)]
for f in('m.wav','bg.wav'):
    y,sr,L=st(f);L=np.array(L);print(f,'LUFS 4 s: min %.1f máx %.1f p5 %.1f p95 %.1f'%(L.min(),L.max(),*np.percentile(L,(5,95))));print(' '.join('%.0f'%v for v in L))
m=y.mean(1).astype(np.float32);S=librosa.amplitude_to_db(np.abs(librosa.stft(m,n_fft=2048,hop_length=240)),ref=np.max);F=lambda t:S[:,int(t*200)-40:int(t*200)+60]
rm=lambda a,b:20*np.log10(np.sqrt((y[int(a*sr):int(b*sr)]**2).mean())+1e-9);G=[.8+4.13793*i for i in range(1,43)]
def med(t):return rm(t-.1,t-.03)-rm(t-.6,t-.1),max(0,F(t)[:, 40:60].mean()-F(t)[:,10:30].mean()),abs(rm(t,t+2)-rm(t-2.2,t-.2))
nj=[t for t in G if min(abs(t-j) for j in J)>.1];Q=np.array([med(t) for t in nj]);print('tempos fortes sem corte (p5..p95): buraco %.1f..%.1f | ataque %.1f..%.1f | salto de volume até %.1f'%(*np.percentile(Q[:,0],(3,97)),*np.percentile(Q[:,1],(3,97)),Q[:,2].max()))
for j in J:print('junção %.2f: buraco %.1f ataque %.1f salto %.1f dB'%(j,*med(j)))
t,b=librosa.beat.beat_track(y=m,sr=sr,units='time',tightness=300);b=b[(b>1)&(b<177)];print('batida p1/50/99',np.percentile(np.diff(b),(1,50,99)).round(3))
w=[rm(t,t+.5) for t in np.arange(1,178,.25)];i=int(np.argmin(w));print('meio segundo mais fraco %.1f dB em %.2f s; mediana %.1f; mais forte %.1f'%(w[i],1+i*.25,np.median(w),max(w)))
