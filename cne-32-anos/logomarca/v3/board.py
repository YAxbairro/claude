from PIL import Image,ImageDraw,ImageFont
import json
L=json.load(open('labels.json'));R='/tmp/claude-0/-home-user-claude/2daf4f77-fccf-585f-8f21-c2a443327d33/images/'
cw,ch=720,480;g=28;lh=56;top=170;m=50
Wd=m*2+6*cw+5*g;Hd=top+5*(ch+lh+g)+m
B=Image.new('RGB',(Wd,Hd),'#F4F6F9');d=ImageDraw.Draw(B)
F='/tmp/claude-0/s/405783198065/scratchpad/fonts/'
f1=ImageFont.truetype(F+'Montserrat-700.ttf',56);f2=ImageFont.truetype(F+'Montserrat-500.ttf',30);f3=ImageFont.truetype(F+'Montserrat-600.ttf',28)
d.text((m,50),'CNE 32 anos · logomarca v3 — 5 referências × 5 ideias diferentes',font=f1,fill='#154C8F')
d.text((m,122),'À esquerda a tua referência; A = fiel à referência, B–E = ideias novas, só azul e vermelho CNE. Escolhe pelo código (ex.: 2A).',font=f2,fill='#5A6270')
for r in range(1,6):
  y=top+(r-1)*(ch+lh+g)
  ref=Image.open(R+f'{r}.png').convert('RGB');ref.thumbnail((cw,ch))
  cell=Image.new('RGB',(cw,ch),'#fff');cell.paste(ref,((cw-ref.width)//2,(ch-ref.height)//2))
  B.paste(cell,(m,y));d.rectangle([m,y,m+cw-1,y+ch-1],outline='#C9D0DA',width=2)
  d.text((m,y+ch+12),f'Referência {r}',font=f3,fill='#8A93A1')
  for i,k in enumerate('ABCDE'):
    c=f'{r}{k}';x=m+(i+1)*(cw+g)
    im=Image.open(f'out3/{c}.png').convert('RGB').resize((cw,ch),Image.LANCZOS);B.paste(im,(x,y))
    d.rectangle([x,y,x+cw-1,y+ch-1],outline='#DDE2E9',width=1)
    d.text((x,y+ch+12),f'{c} · {L[c]}',font=f3,fill='#154C8F')
B.save('Prancha.png');B.crop((0,top+4*(ch+lh+g),Wd,Hd)).resize((Wd//3,(Hd-top-4*(ch+lh+g))//3)).save('prev5.png')
