# Alinha cada foto real da obra com a imagem final do mesmo ângulo e recorta as duas em 9:16 (com folga para zoom).
# Uso: python3 ferramentas/video_pares.py   (sem IA, sem custos)
import cv2,numpy as np,glob,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');O=R+'/campanha/videos/obra-casa/img/'
W,H=2880,1920
# par: foto, final, centro x do recorte (0-1), matrículas a desfocar na foto original (x,y,w,h em 2048 px)
P=[('DSC05264','02',.5475,[(1322,904,34,22)]),('DSC05272','03',.512,[]),('DSC05273','08',.455,[]),('DSC05294','06',.482,[])]
for a,b,cx,pl in P:
    A=cv2.imread(f'{R}/assets/fotos-obra/{a}.jpg');B=cv2.imread(glob.glob(f'{R}/prompts-gemini/finais/REIS-{b}*')[0])
    for x,y,w,h in pl: A[y:y+h,x:x+w]=cv2.GaussianBlur(A[y:y+h,x:x+w],(0,0),7)
    A=cv2.resize(A,(W,H),interpolation=cv2.INTER_LANCZOS4);B=cv2.resize(B,(W,H),interpolation=cv2.INTER_LANCZOS4)
    s=cv2.SIFT_create(8000);k1,d1=s.detectAndCompute(cv2.cvtColor(A,6),None);k2,d2=s.detectAndCompute(cv2.cvtColor(B,6),None)
    m=[x for x,y in cv2.BFMatcher().knnMatch(d1,d2,k=2) if x.distance<.75*y.distance]
    M,i=cv2.estimateAffinePartial2D(np.float32([k1[x.queryIdx].pt for x in m]),np.float32([k2[x.trainIdx].pt for x in m]),ransacReprojThreshold=4)
    print(b,int(i.sum()),np.round(M,3).tolist())
    A=cv2.warpAffine(A,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    x0=int(cx*W-540)
    for n,I in (('antes',A),('depois',B)): cv2.imwrite(f'{O}{b}-{n}.jpg',I[:,x0:x0+1080],[1,93])

# Par principal (02): a imagem final fica com o céu da foto real, para a transição não mexer no céu; e uma versão com as lojas apagadas.
A=cv2.imread(O+'02-antes.jpg').astype(np.float32);B=cv2.imread(O+'02-depois.jpg').astype(np.float32)
m=np.zeros((1920,1080),np.uint8)
for p in ([(80,1200),(80,870),(93,780),(100,660),(122,626),(797,522),(832,556),(980,735),(980,1200)],[(80,1200),(82,820),(100,665),(785,568),(825,550),(980,745),(985,1200)]):
    cv2.fillPoly(m,[np.array(p)],255)
m=cv2.GaussianBlur(cv2.dilate(m,np.ones((9,9))),(0,0),4)/255.
y=np.arange(1920)[:,None]; ceu=(1-m)*np.clip((930-y)/70,0,1)
# o céu junto ao prédio leva o tom do céu da foto real (sem halo)
j=np.zeros((1920,1080),np.uint8);cv2.fillPoly(j,[np.array([(88,1096),(94,993),(94,873),(102,873),(102,782),(104,664),(126,660),(126,633),(797,528),(829,563),(974,738),(974,752),(974,1032),(986,1130),(986,1300),(88,1300)])],255)
fora=cv2.GaussianBlur(cv2.dilate(j,np.ones((3,3))),(0,0),1.2)/255.;fora=((1-fora)*np.clip((1000-y)/100,0,1))[...,None]
anel=(ceu>.97)&(y>560)&(y<860)
B=B*(1-fora)+np.clip(B*(A[anel].mean(0)/B[anel].mean(0)),0,255)*fora
C=B*(1-ceu[...,None])+A*ceu[...,None]
C=np.clip(C,0,255).astype(np.uint8);cv2.imwrite(O+'02-depois.jpg',C,[1,94])
C=C.astype(np.float32);z=np.zeros((1920,1080),np.uint8)
for p in ([(214,1118),(304,1118),(303,1246),(213,1246)],[(341,1116),(491,1116),(492,1246),(340,1246)],[(536,1112),(650,1112),(648,1250),(536,1250)],[(708,1108),(786,1108),(786,1252),(708,1252)],[(808,1108),(935,1130),(935,1240),(808,1252)]):
    cv2.fillPoly(z,[np.array(p)],255)
g=C.mean(2,keepdims=True);esc=(g*.75+C*.25)*np.array([.36,.31,.29])
z=cv2.GaussianBlur(z,(0,0),1.5)[...,None]/255.
quente=np.clip((C[...,2:3]-C[...,0:1]-12)/40,0,1);quente=cv2.GaussianBlur(quente,(0,0),2)[...,None]
z=z*np.maximum(quente,.75)
cv2.imwrite(O+'02-lojas-apagadas.jpg',(C*(1-z)+esc*z).astype(np.uint8),[1,94])
