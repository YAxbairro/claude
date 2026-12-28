import numpy as np,soundfile as sf,pyloudnorm as pl,librosa
S=48000;N=int(182.76*S);M=pl.Meter(S);m,_=sf.read('bg.wav');old,_=sf.read('../snd/mus10.wav');fx,_=sf.read('../snd/fx10.wav');vo,_=sf.read('../voz/n7/n.wav');v=np.zeros((N,2));vo=(vo if vo.ndim>1 else np.c_[vo,vo]);k=min(len(vo),N-S);v[S:S+k]=vo[:k]
Lv,Lo=M.integrated_loudness(v),M.integrated_loudness(old);alvo=Lv-13.0;print('voz %.1f LUFS, música antiga %.1f, nova %.1f'%(Lv,Lo,alvo))
m=m*10**((alvo-M.integrated_loudness(m))/20);sf.write('mus12.wav',m,S,subtype='PCM_24');s=m+fx[:N];sf.write('sv12.wav',s,S,subtype='PCM_24');print('pico música %.2f filme %.2f'%(abs(m).max(),abs(s).max()))
# ataque da 7.ª entrada da parte forte no original
y,sr=sf.read('m.wav');x=y.mean(1).astype(np.float32);D=librosa.amplitude_to_db(np.abs(librosa.stft(x,n_fft=2048,hop_length=240)),ref=np.max);F=lambda t:D[:,int(t*200)-40:int(t*200)+60]
B=60/116*8;t=.8+(12.5+6)*B;print('ataque original nesse ponto %.1f'%(F(t)[:,40:60].mean()-F(t)[:,10:30].mean()))
