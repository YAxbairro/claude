# som do filme v3: música "Discovery" (Scott Buckley, CC BY 4.0) + voz contínua + efeitos discretos
import re,json
src=open('mix.py').read();h=src[:src.index('# ── música')].replace('D=231.76','D=172.0');exec(h)
a=src.index('# ── efeitos');b=src.index("st={'s01'");exec(src[a:b])
i=src.index('WH=lambda');j=src.index('for s,k in ty.items()');exec(src[i:j])
from scipy.ndimage import maximum_filter1d,gaussian_filter1d
def env(x,ms):k=int(ms*48)|1;c=np.cumsum(np.pad(x.astype(np.float64)**2,(k//2+1,k//2)));return np.sqrt(np.maximum(1e-12,(c[k:]-c[:-k])/k))[:len(x)]
m=ld('../n/mu/Discovery.mp3')
def join(A,b_start,cf):
    n=int(cf*SR);ref=A[-n:].mean(1);b=int(b_start*SR)-n//2;s=int(.06*SR);seg=m[b-s:b+n+s].mean(1);k=correlate(seg,ref,'valid',method='fft').argmax()-s;b+=k;print('união desvio ms %.1f corr %.2f'%(k/48,np.corrcoef(m[b:b+n].mean(1),ref)[0,1]))
    w=np.linspace(0,np.pi/2,n)[:,None];return A[:-n],A[-n:]*np.cos(w)+m[b:b+n]*np.sin(w),b+n
# repete 10,8 s para o violoncelo cair em "Celebrar estes 32 anos"; salta 60 s para o final cair no fim da voz
A=m[:int((54.17+.5)*SR)];h_,o,nx=join(A,43.4,1.0);A=np.vstack([h_,o]);p=len(A)/SR;A=np.vstack([A,m[nx:int((137.7+.5)*SR)]]);print('salto no filme em %.2f'%(len(A)/SR-.5))
h_,o,nx=join(A,197.71,1.0);A=np.vstack([h_,o,m[nx:]]);A=A[:N] if len(A)>=N else np.vstack([A,np.zeros((N-len(A),2),np.float32)])
t=np.arange(N)/SR;A=A*np.clip((D-.1-t)/2.2,0,1)[:,None]**1.2
# nivela a dinâmica longa da música para continuar presente sob a voz
le=gaussian_filter1d(20*np.log10(env(A.mean(1),3000)[::480]+1e-6),150);g=np.interp(t,np.arange(len(le))*.01,(-19-le)*.62);A=A*(10**(np.clip(g,-7,9)/20))[:,None]
# ── efeitos presos à imagem
for at,db,r in((2.75,-24,1.5),(6.6,-23,1.4),(9.7,-24,1.5),(14.0,-24,1.4),(16.2,-22,1.2),(26.4,-23,1.4),(29.3,-24,1.5),(32.8,-22,1.3),(35.1,-25,1.6),(36.8,-25,1.6),(38.9,-25,1.6),(41.0,-22,1.2),(44.5,-20,1.0),(46.5,-23,1.4),(54.5,-24,1.5),(57.3,-23,1.3),(59.2,-25,1.6),(60.85,-25,1.6),(64.7,-19,1.4),(70.8,-21,1.3),(71.95,-25,1.7),(72.8,-25,1.7),(73.7,-25,1.7),(75.75,-21,1.2),(80.2,-24,1.5),(81.75,-25,1.6),(83.0,-23,1.4),(87.15,-23,1.4),(91.95,-18,1.4),(100.4,-22,1.2),(110.5,-20,1.0),(114.1,-23,1.4),(120.35,-23,1.4),(122.55,-25,1.6),(125.0,-25,1.6),(127.6,-25,1.6),(130.4,-19,1.4),(132.8,-25,1.6),(134.55,-24,1.5),(140.3,-24,1.5),(142.9,-23,1.3),(145.5,-24,1.5),(150.6,-18,1.4),(156.2,-20,1.2)):WH(at,db,rate=r)
for a,d in((.05,1.2),(1.0,1.0),(2.0,.7),(6.6,1.1),(7.6,.9),(10.4,.8),(11.4,1.0),(13.7,.5),(24.95,.7),(40.15,.6),(46.7,.7),(47.2,.6),(61.15,.4),(62.4,.45),(65.1,.9),(66.0,.9),(67.75,.3),(67.95,.6),(83.0,1.1),(87.1,1.1),(88.7,.6),(92.3,1.0),(118.5,1.0),(134.3,.6),(159.5,1.2),(165.0,.5)):PEN(a,-32,0,d)
rn=np.random.RandomState(5)
P_=lambda at,db=-26,pan=None:TP(at,db,rn.uniform(-.5,.5) if pan is None else pan,rn.uniform(.8,1.1),2000)
for x in range(27):P_(3.05+((x*7)%27)*.075+.35,-31)
for x in range(4):P_(8.3+x*.11+.15,-20,-.3+.2*x)
LOW(8.75,-18);PG(9.85,-24);P_(12.0);PG(14.1,-26)
put(163,16.35,-30,lo=500,hi=4000,rate=2.2,peak=True) 
for a in(17.75,19.6,21.7,23.2,24.3):put(2384,a-.15,-24,0,lo=300,hi=5000,rate=1.5);WH(a,-24,rate=2.0);P_(a+.2,-24,0)
# projetor de película: tique suave a 12 por segundo
tick=np.zeros((int(10.3*SR),2))
for k in range(int(10.3*12)):
    q=int((k/12+rn.uniform(-.002,.002))*SR);q=max(0,q);w=rn.randn(500,2)*np.exp(-np.arange(500)/70)[:,None];tick[q:q+500]+=w[:len(tick)-q]*(1 if k%2 else .6)
put(tick,16.4,-34,lo=700,hi=4200,fi=.5,fo=.5)
for i in range(5):P_(26.35+i*.09+.3,-27,-.5+.25*i)
for i in range(24):TP(29.42+i*.125+.18,-26+(i==23)*4,-.1,.9+.012*i,2200)
LOW(32.45,-19)
for a,n in((32.75,8),(35.2,7),(36.75,9)):
    for i in range(n):TP(a+.05+i*.085+.2,-28,-.5,.85+.035*i,2000)
for a in(33.6,35.55,37.4):TP(a,-20,-.2,.78);LOW(a,-23)
for a in(39.85,40.15):P_(a,-23)
for i in range(10):TP(41.35+i*.3+.05,-25,-.3+.07*i,1.05+.03*i,2600)
put(1195,41.0,-30,.2,hi=3800,dur=5.2,fi=1.0,fo=1.5)
for a in(41.5,41.95,42.65,43.0,43.65,43.9):P_(a,-28)
for i in range(4):
    a=47.35+i*.66;TP(a+.2,-24,-.5+.33*i,.72)
    for n in range(9):TP(a+.1+n*.055+.2,-28,-.5+.33*i,.8+.025*n,1700)
    TP(a+.85,-22,-.5+.33*i,.7);LOW(a+.87,-27)
TP(53.2,-15,0,.62);LOW(53.22,-14)
for a in(49.75,50.75,51.95,55.0,55.9,56.75):P_(a,-27)
for i in range(16):P_(57.45+i*.035+.2,-31);put(2384,58.1+i*.085,-35,rn.uniform(-.4,.4),lo=500,hi=6000)
for a in(59.6,60.05,61.3,63.6):P_(a,-27)
put(1530,63.05,-26,-.4,lo=250,hi=6500)
for i in range(0,35,2):put(2384,68.75+i*.036+.1,-31,rn.uniform(-.5,.5),lo=400,hi=6000,rate=rn.uniform(.9,1.2))
PG(75.95,-22,0,.85);PG(77.7,-20);PG(79.15,-20,0,1.08)
for a in(80.4,80.75,81.15,82.0,82.25,82.6):P_(a,-28)
for i in range(3):TP(83.75+i*.7-.2,-22,-.4+.4*i,.75+.06*i)
PG(88.3,-27);PG(88.85,-27)
for x in range(0,60,2):P_(92.75+x*.032+.2,-33)
for x in(95.0,98.3):
    for n in range(12):put(2384,x+n*.09,-35,rn.uniform(-.4,.4),lo=400,hi=6000)
for x in(100.7,101.0,101.9,103.3,104.6,106,107.5,109):PG(x,-31,.3,1.1,2380)
for i in range(14):P_(110.45+i*.075+.25,-29)
for i in range(4):P_(114.1+i*.25+.25,-26,-.5+.33*i);PG(118.15+i*.13,-28,-.5+.33*i)
for a in(120.7,121.6,122.1,123,123.7,124.1,125.5,126.5,126.9,128.1,129.0,130.7,131.5,132.4,133.1,134.0,140.5,141.05,141.6,143.1,143.9,144.7,145.3,146.1,146.5):P_(a,-28)
for i,a in enumerate((136,137,138.15,139.2)):TP(a-.3,-21,-.5+.33*i,.72+.04*i);LOW(a-.3,-26)
for i in range(7):TP(145.65+i*.13+.2,-26,0,.8+.04*i)
for a in(147.1,147.6,148.1,148.6,149.1,149.55):TP(a+.62,-26,0,.95)
for x in range(27):P_(150.55+x*.034+.35,-31)
for a in(153.3,155.15):
    for n in range(0,27,2):put(2384,a+n*.03,-34,rn.uniform(-.4,.4),lo=400,hi=6000)
TP(156.95,-18,0,.7);LOW(157.1,-15);PG(157.1,-27)
for a in(159.9,162.4,164.9,167.2):
    for n in range(14):put(2384,a+n*.085,-36,rn.uniform(-.5,.1),lo=400,hi=6000)
ir=rng.randn(int(.9*SR),2)*np.exp(-np.arange(int(.9*SR))/SR*7)[:,None];ir=flt(ir,300,5000);ir/=np.sqrt((ir**2).sum(0));L=1<<int(np.ceil(np.log2(N+len(ir))));wet=np.stack([np.fft.irfft(np.fft.rfft(fx[:,k],L)*np.fft.rfft(ir[:,k],L))[:N] for k in(0,1)],1);fx=(fx+wet*.18)*1.55
_,v=wavfile.read('voz3.wav');vo=np.zeros(N);v=v[:N];vo[:len(v)]=v
act=np.zeros(N)
for a,z,w,_b in json.load(open('w3.json')):act[int(a*SR):int(z*SR)]=1
dk=gaussian_filter1d(maximum_filter1d(act[::480],size=50),18);dk=np.interp(np.arange(N),np.arange(len(dk))*480,dk)
rm=lambda x:20*np.log10(np.sqrt((x[act>0]**2).mean()))
mus=A*10**((rm(vo)-12.2-rm(A.mean(1)))/20);mus*=(10**((1-dk)*5.5/20))[:,None]
X=mus+fx+vo[:,None]*.97
print('voz %.1f música %.1f efeitos %.1f dB'%(rm(vo),rm(mus.mean(1)),rm(fx.mean(1))),'pico %.2f'%np.abs(X).max())
wavfile.write('mix3_raw.wav',SR,X.astype(np.float32))
le=lambda x,a,b:20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9)
print('música/10 s',' '.join('%.0f'%le(mus.mean(1),k,min(D,k+10)) for k in range(0,171,10)))
