# Corta a voz da Sandra em frases (nos silêncios reais) e recoloca-as com respiração entre elas
import numpy as np,subprocess,json
SR=48000
a=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i','som/voz-sandra.mp3','-ac','1','-ar',str(SR),'-f','f32le','-']),np.float32).copy()
def cut_near(t,win=.18):
    i0,i1=int((t-win)*SR),int((t+win)*SR);seg=a[max(0,i0):i1];w=int(.02*SR)
    e=np.convolve(seg**2,np.ones(w)/w,'same');return (max(0,i0)+int(np.argmin(e)))/SR
# (início nominal, fim nominal, novo início)  — fins/inícios afinados para o mínimo de energia mais próximo
F=[(0.0,1.9,1.2),(2.1,4.2,5.2),(4.3,6.1,8.0),(6.25,8.75,10.3),(8.8,12.2,13.5),(12.25,15.2,17.6),(15.55,18.45,21.8),(18.55,22.6,25.2),(22.75,25.6,29.8),(25.62,27.08,33.3),(27.08,30.25,34.9),(30.26,34.5,38.5),(34.52,37.9,43.3),(37.95,39.62,47.9)]
out=np.zeros(int(54*SR),np.float32);M=[]
for (s,e,n) in F:
    s2=cut_near(s) if s>0 else 0.0;e2=min(cut_near(e),len(a)/SR)
    seg=a[int(s2*SR):int(e2*SR)].copy();f=int(.012*SR);seg[:f]*=np.linspace(0,1,f);seg[-f:]*=np.linspace(1,0,f)
    i=int(n*SR);out[i:i+len(seg)]+=seg;M.append([round(s2,3),round(e2,3),n,round(n-s2,3)])
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','som/voz-montada.wav'],input=out.tobytes(),check=True)
json.dump(M,open('som/voz-mapa.json','w'))
W=json.load(open('som/palavras.json'))
def newt(t):
    for s,e,n,sh in M:
        if s-.05<=t<=e+.05:return round(t+sh,2)
    return None
print(' '.join(f'{w[2]}@{newt(w[0])}' for w in W))
