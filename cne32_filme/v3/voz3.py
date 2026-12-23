# narração contínua: encurta os silêncios, guarda o tempo de cada palavra no filme
import subprocess,numpy as np,json
from scipy.signal import butter,sosfilt
from scipy.ndimage import gaussian_filter1d
from scipy.io import wavfile
SR=48000
def ld(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64)
def env(x,ms):k=int(ms*48)|1;c=np.cumsum(np.pad(x**2,(k//2+1,k//2)));return np.sqrt(np.maximum(1e-12,(c[k:]-c[:-k])/k))[:len(x)]
START=1.0;GAP={1:.55,2:.75,3:.6}
out=[];W=[];T=START
for b in(1,2,3,4):
    x=ld(f'../voz/b{b}.mp3');x=sosfilt(butter(2,75,'hp',fs=SR,output='sos'),x);e=env(x,400);x*=10**(-19/20)/np.sqrt((x[e>.02]**2).mean())
    d=20*np.log10(env(x,18)+1e-7);x*=10**(gaussian_filter1d(np.minimum(0,(-20-d)*.5),SR*.012)/20)*10**(3.5/20)
    h=sosfilt(butter(2,[5200,10500],'bp',fs=SR,output='sos'),x);eh=20*np.log10(env(h,8)+1e-7);x-=h*(1-10**(gaussian_filter1d(np.minimum(0,(-31-eh)*.6),SR*.004)/20))
    q=env(x,20)[::480]<.006;runs=[];i=0
    while i<len(q):
        if q[i]:
            j=i
            while j<len(q) and q[j]:j+=1
            runs.append((i/100,j/100));i=j
        else:i+=1
    keep=[];p=0.
    for a,z in runs:
        g=z-a;last=z>=len(q)/100-.02
        if a<.02:p=max(0,z-.03);continue
        if last:keep.append((p,a+.06));p=None;break
        n=g if g<.26 else .26+.16*(g-.26)
        if g>n:cut=g-n;m=a+n*.5;keep.append((p,m));p=m+cut
    if p is not None:keep.append((p,len(x)/SR))
    y=np.zeros(0);mp=[]
    for a,z in keep:
        s=x[int(a*SR):int(z*SR)].copy();n=int(.006*SR);s[:n]*=np.linspace(0,1,n);s[-n:]*=np.linspace(1,0,n);mp.append((a,z,len(y)/SR));y=np.concatenate([y,s])
    def f(t):
        for a,z,o in mp:
            if t<a:return o
            if t<=z:return o+t-a
        return mp[-1][2]+mp[-1][1]-mp[-1][0]
    for a,z,w in json.load(open(f'../voz/w{b}.json')):W.append([round(T+f(a),2),round(T+f(z),2),w.strip(),b])
    print(b,'%.2f -> %.2f s, começa %.2f'%(len(x)/SR,len(y)/SR,T));out.append((T,y));T+=len(y)/SR+GAP.get(b,0)
print('fim da voz %.2f'%T);N=int((T+6)*SR);v=np.zeros(N)
for t,y in out:i=int(t*SR);v[i:i+len(y)]+=y
wavfile.write('voz3.wav',SR,v.astype(np.float32));json.dump(W,open('w3.json','w'))
s='';p=0
for a,z,w,b in W:s+=('\n' if a-p>.2 else '')+f'{a:.2f} {w}  ';p=z
print(s)
