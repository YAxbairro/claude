# som do filme v8, sem voz: pistas de música e efeitos no tempo da voz original
# som do filme v5: música "Discovery" (Scott Buckley, CC BY 4.0) + narração + toques de papel e lápis; sem sons de passagem
import json,sys
sys.path.insert(0,'.')
from warp import u_of,OFF
src=open('mix.py').read();h=src[:src.index('# ── música')].replace('D=231.76','D=182.76');exec(h)
a=src.index('# ── efeitos');b=src.index("st={'s01'");exec(src[a:b])
i=src.index('WH=lambda');j=src.index('for s,k in ty.items()');exec(src[i:j])
from scipy.ndimage import maximum_filter1d,gaussian_filter1d
def env(x,ms):k=int(ms*48)|1;c=np.cumsum(np.pad(x.astype(np.float64)**2,(k//2+1,k//2)));return np.sqrt(np.maximum(1e-12,(c[k:]-c[:-k])/k))[:len(x)]
m=ld('../n/mu/Discovery.mp3')
def join(A,b_start,cf):
    n=int(cf*SR);ref=A[-n:].mean(1);b=int(b_start*SR);s=int(.03*SR);seg=m[b-s:b+n+s].mean(1);k=correlate(seg,ref,'valid',method='fft').argmax()-s;b+=k;print('união desvio ms %.1f corr %.2f'%(k/48,np.corrcoef(m[b:b+n].mean(1),ref)[0,1]))
    w=np.linspace(0,np.pi/2,n)[:,None];return np.vstack([A[:-n],A[-n:]*np.cos(w)+m[b:b+n]*np.sin(w)]),b+n
A,nx=join(m[:int((127.74+1.6)*SR)],127.74+47.99,1.6)
A=np.vstack([A,m[nx:]]);A=A[:N]
t=np.arange(N)/SR;A=A*np.clip(t/.8,0,1)[:,None]*np.clip((D-.1-t)/3.6,0,1)[:,None]**1.2
le=gaussian_filter1d(20*np.log10(env(A.mean(1),3000)[::480]+1e-6),150);g=np.interp(t,np.arange(len(le))*.01,(-19-le)*.62);g=np.where(t>177.3,np.minimum(g,np.interp(177.3,t,g)),g);A=A*(10**(np.clip(g,-7,9)/20))[:,None]
rn=np.random.RandomState(5)
put_=put
def put(k,at,*a,**kw):put_(k,float(u_of(at)),*a,**kw)
P_=lambda at,db=-29,pan=None:TP(at,db,rn.uniform(-.4,.4) if pan is None else pan,rn.uniform(.8,1.05),1800)
for a_,d in((9.0,.9),(13.2,.9),(13.6,1.6),(19.3,1.2),(22.9,1.5),(30.0,.7),(49.6,.8),(50.0,.7),(57.3,.8),(76.8,.5),(81.7,.4),(82.1,.7),(101.2,1.4),(106.5,1.6),(111.2,1.3),(161.4,2.0),(163.6,1.8),(187.5,1.2),(194.6,.5)):PEN(a_,-34,0,d)
# folhas que pousam
for a_ in(.45,.65,.85,1.05):P_(a_,-31)
for a_ in(3.92,4.52,5.12,5.77,6.27,6.77,7.27,8.32,12.02,12.52,16.72,25.62,26.22,29.12,61.12,62.52,63.92,65.57,66.17,66.77,73.12,73.82,75.37,76.12,97.42,97.72,98.42,99.07,102.12,102.92,103.72,106.52,107.32,108.62,112.22,112.92,113.62,114.22,115.37,115.82,116.32,133.22,136.62,133.92,139.22,139.72,141.42,141.97,142.52,145.62,146.17,146.72,147.32,149.42,152.22,151.95,155.42,156.07,158.32,159.02,161.97,163.17,164.42,165.62,166.62,167.22,169.92,170.47,171.02,173.72,174.52):P_(a_)
for i_ in range(4):P_(9.85+i_*.12+.2,-24,-.2+.15*i_)
for i_ in range(5):P_(31.85+i_*.16+.25,-29,-.5+.25*i_)
for i_ in range(24):TP(34.9+i_*.135+.2,-29+(i_==23)*4,-.4+.035*i_,.9+.01*i_,2000)
for a_ in(39.9,43.4,46.0,48.8):PG(a_,-29,0,1.0)
for a_ in(40.2,43.35,46.1,49.3):TP(a_,-23,0,.8);LOW(a_,-27)
for i_ in range(10):TP(51.55+i_*.35+.05,-28,-.3+.07*i_,1.0+.02*i_,2400)
put(1195,50.6,-32,.2,hi=3600,dur=6.4,fi=1.2,fo=1.8)
for i_ in range(4):
    a_=57.9+i_*.72;TP(a_+.2,-26,-.5+.33*i_,.72)
    for n in range(0,9,2):TP(a_+.15+n*.075+.25,-31,-.5+.33*i_,.8+.025*n,1600)
TP(61.35,-20,0,.62);LOW(61.37,-19)
for i_ in range(16):P_(70.6+i_*.045+.2,-34)
put(1530,78.35,-28,-.4,lo=250,hi=6000)
for i_ in range(0,31,2):P_(83.6+i_*.05,-33)
for a_ in(86.3,87.5,88.7,89.7):PG(a_,-29)
PG(92.1,-25,0,.85);PG(94.8,-23)
for a_ in(121.0,121.42,121.84,122.26,123.02,124.7,126.38,128.06,129.74,131.42):P_(a_)
PG(133.0,-30)
for a_ in(150.6,151.25,151.85):TP(a_,-29,.4,.95)
for i_ in range(7):TP(173.1+i_*.2+.25,-29,0,.8+.04*i_)
for a_ in(175.95,176.5,177.05):TP(a_,-29,0,.95)
for x_ in range(0,27,2):P_(177.5+x_*.065+.3,-33)
PG(181.2,-31);TP(184.7,-23,0,.7);LOW(184.9,-19)
P_(180.45,-27,0)
ir=rng.randn(int(.9*SR),2)*np.exp(-np.arange(int(.9*SR))/SR*7)[:,None];ir=flt(ir,300,5000);ir/=np.sqrt((ir**2).sum(0));L=1<<int(np.ceil(np.log2(N+len(ir))));wet=np.stack([np.fft.irfft(np.fft.rfft(fx[:,k],L)*np.fft.rfft(ir[:,k],L))[:N] for k in(0,1)],1);fx=(fx+wet*.2)*2.5
_,v=wavfile.read('../voz/n7/n.wav');v=v/32768;vo=np.zeros(N);o=int(OFF*SR);v=v[:N-o];vo[o:o+len(v)]=v
W=[]
for f,a_,z in(('p000',0,44.0),('p044',44.0,88.0),('p088',88.0,131.0),('p131',131.0,999)):W+=[w for w in json.load(open(f'../voz/n7/{f}.json')) if a_<=w[0]<z]
act=np.zeros(N)
for a_,z,*_ in W:act[int((a_+OFF)*SR):int((z+OFF)*SR)]=1
dk=gaussian_filter1d(maximum_filter1d(act[::480],size=60),22);dk=np.interp(np.arange(N),np.arange(len(dk))*480,dk)
rm=lambda x:20*np.log10(np.sqrt((x[act>0]**2).mean()))
mus=A*10**((rm(vo)-12.6-rm(A.mean(1)))/20);mus*=(10**((1-dk)*4.5/20))[:,None];fx=fx*10**((rm(vo)+20.8)/20)
print('voz %.1f música %.1f efeitos %.1f dB'%(rm(vo),rm(mus.mean(1)),rm(fx.mean(1))),'pico sem voz %.2f'%np.abs(mus+fx).max())
i16=lambda x:(np.clip(x,-1,1)*8388607).astype(np.int32)*256
wavfile.write('mus8.wav',SR,i16(mus));wavfile.write('fx8.wav',SR,i16(fx));wavfile.write('sv8.wav',SR,i16(mus+fx))
print('música/10 s',' '.join('%.0f'%(20*np.log10(np.sqrt((mus[int(k*SR):int(min(D,k+10)*SR)]**2).mean())+1e-9)) for k in range(0,183,10)))
