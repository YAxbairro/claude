import cv2,numpy as np,glob,json
from scipy.io import wavfile
I='../cne32/im/'
F=dict(s10311=(.50,.31),s10313=(.54,.35),s10314=(.54,.42),s10319=(.56,.38),s10320=(.58,.42),s10323=(.58,.38),s10360=(.47,.37),s10537=(.585,.34),s10243=(.47,.27),s10222=(.42,.38),s10233=(.44,.36),assoc_5X4A6065=(.56,.38),leg26_5X4A4940=(.48,.25),igual=(.64,.33),merc_5X4A7763=(.33,.38),cermi_5X4A5824=(.49,.36))
for i,(n,(a,b)) in enumerate(F.items()):
    x=cv2.imread(glob.glob(I+n+'.*')[0]);H,W=x.shape[:2];s=int(W*.33);X=int(min(max(0,a*W-s/2),W-s));Y=int(min(max(0,b*H-s*.46),H-s));cv2.imwrite(f'fc/{i:02d}.jpg',cv2.resize(x[Y:Y+s,X:X+s],(520,520),interpolation=cv2.INTER_AREA),[1,90])
sr,v=wavfile.read('../snd/voz3.wav');n=sr//50;e=np.sqrt((v[:len(v)//n*n].reshape(-1,n)**2).mean(1));json.dump([round(float(x),3) for x in e/e.max()],open('voz.json','w'))
