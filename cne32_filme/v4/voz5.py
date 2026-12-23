# narração v4 (voz "Sandra", uma só gravação, velocidade original) + pequenas respirações na lista das eleições
import subprocess,numpy as np,json,difflib,re
from scipy.signal import butter,sosfilt
from scipy.ndimage import gaussian_filter1d
from scipy.io import wavfile
SR=48000;START=1.0
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','../voz/s/sandra.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64)
def env(x,ms):k=int(ms*48)|1;c=np.cumsum(np.pad(x**2,(k//2+1,k//2)));return np.sqrt(np.maximum(1e-12,(c[k:]-c[:-k])/k))[:len(x)]
x=sosfilt(butter(2,70,'hp',fs=SR,output='sos'),x);e=env(x,400);x*=10**(-19/20)/np.sqrt((x[e>.02]**2).mean())
d=20*np.log10(env(x,18)+1e-7);x*=10**(gaussian_filter1d(np.minimum(0,(-20-d)*.4),SR*.012)/20)*10**(3/20)
W=[]
for f,a,z in(('p0',0,49.5),('p49',49.5,99.6),('p99',99.6,148.3),('p147',148.3,999)):W+=[w for w in json.load(open(f'../voz/s/{f}.json')) if a<=w[0]<z]
# texto certo da narração nos tempos ouvidos
ref=[w[2] for w in json.load(open('w3.json'))];n=lambda s:re.sub(r'\W','',s.lower());A=[n(w) for w in ref];B=[n(w[2]) for w in W];O=[None]*len(ref)
for o,i,j,k,l in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
    if o=='equal':
        for q in range(j-i):O[i+q]=[W[k+q][0],W[k+q][1]]
    elif j>i:
        a=W[k][0] if l>k else W[k-1][1];z=W[l-1][1] if l>k else W[k][0];print('acerto:',' '.join(ref[i:j]),'<-',' '.join(w[2] for w in W[k:l]),a)
        for q in range(j-i):O[i+q]=[a+(z-a)*q/(j-i),a+(z-a)*(q+1)/(j-i)]
q=env(x,40);INS=[]
for a,z,g in((37.4,38.2,.5),(40.5,41.1,.65),(42.4,43.0,.6),(44.8,45.5,.65),(47.2,47.8,.35)):
    i=int(a*SR);k=i+q[i:int(z*SR)].argmin();print('pausa em %.2f nível %.4f'%(k/SR,q[k]));INS.append((k/SR,g))
rm=[];p=0
for a,g in INS:i=int(a*SR);rm+=[x[p:i],np.zeros(int(g*SR))];p=i
v=np.concatenate([np.zeros(int(START*SR))]+rm+[x[p:]]);f=lambda t:round(t+START+sum(g for a,g in INS if t>=a-.12),2)
w5=[[f(a),f(z),r] for(a,z),r in zip(O,ref)];json.dump(w5,open('w5.json','w'));wavfile.write('voz5.wav',SR,v.astype(np.float32))
e=env(v,20)[::SR//50];e/=e.max();json.dump([round(float(y),3) for y in e],open('../n/voz5.json','w'))
print('fim %.2f'%(len(v)/SR));print(''.join(f'{a:.2f}{r} '+('\n' if r[-1] in ',.' else '') for a,z,r in w5))
