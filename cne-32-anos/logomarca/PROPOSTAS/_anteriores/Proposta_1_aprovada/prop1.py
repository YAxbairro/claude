src=open('sim.py').read().split("VS=(-10,0,820,700)")[0]
exec(src)
import re
kw=dict(ey=372,k=55,P1x=318,Lp=0.25*56,depth=20,slit=7)
def T2(col):return txt(xl(400)+26,410,col)
VB=(-10,0,1210,700);VS=(-10,0,820,700)
out={'simbolo':svg(build(**kw),VS),
     'simbolo_negativo':svg(build(fg='#FFFFFF',bgc=BL,**kw),VS,BL),
     'horizontal':svg(build(**kw)+T2(DK),VB),
     'horizontal_negativo':svg(build(fg='#FFFFFF',bgc=BL,**kw)+T2('#FFFFFF'),VB,BL)}
import os;D='/home/user/claude/cne-32-anos/logomarca/PROPOSTAS/Proposta_1_aprovada/';os.makedirs(D,exist_ok=True)
for k,s in out.items():
  open(D+f'CNE32_P1_{k}.svg','w').write(s)
  open(D+f'CNE32_P1_{k}_transparente.svg','w').write(re.sub(r'<rect x="-3000"[^>]*/>','',s,count=1))
