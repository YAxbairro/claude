import numpy as np,soundfile as sf,pyloudnorm as pl,librosa,subprocess
SR=48000;M=pl.Meter(SR);y,_=sf.read('../voz/fim/o.wav');N=int(8.6*SR);O='VOZ_ORIGINAL.mp3'
subprocess.run(['ffmpeg','-v','error','-y','-i',O,'-ar','48000','-ac','2','../voz/fim/orig.wav']);v,_=sf.read('../voz/fim/orig.wav')
def cut(a,b,fi=.01,fo=.06):
    x=y[int(a*SR):int(b*SR)].copy();n=int(fi*SR);m=int(fo*SR);x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
z=np.zeros(N);A=.72;f1=cut(0,3.70);f2=cut(3.70,4.80);i=int(A*SR);z[i:i+len(f1)]+=f1;P=5.0-(3.86-3.70);i=int(P*SR);z[i:i+len(f2)]+=f2
s=np.c_[z,z];g=M.integrated_loudness(v)-M.integrated_loudness(s);s*=10**(g/20);print('voz do filme %.1f LUFS; ganho %.1f dB; pico %.2f'%(M.integrated_loudness(v),g,abs(s).max()))
sf.write('../cne32/CNE_ultimo_ecra_voz.wav',s,SR,subtype='PCM_24')
b,_=sf.read('svL.wav');k=min(len(v),len(b)-SR);b[SR:SR+k]+=v[:k];T=int(182.76*SR);b[T:T+N]+=s[:len(b)-T];pk=abs(b).max();print('pico total %.2f'%pk);b=b*min(1,.95/pk);sf.write('guiaL.wav',b,SR,subtype='PCM_24')
# parecença com a voz do filme: altura e timbre
def ft(x):
    x=librosa.resample(x.astype(np.float32),orig_sr=SR,target_sr=16000);f,vf,_=librosa.pyin(x,fmin=70,fmax=400,sr=16000);return np.nanmedian(f),librosa.feature.spectral_centroid(y=x,sr=16000)[0][librosa.feature.rms(y=x)[0]>.02].mean()
print('altura/brilho filme',ft(v[int(150*SR):int(165*SR),0]),'nova',ft(z))
mu,_=sf.read('musL.wav');print('música sob a voz %.1f dB abaixo'%(M.integrated_loudness(s)-M.integrated_loudness(mu[T:T+int(5.7*SR)])))
