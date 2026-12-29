# banner 32 anos para o site da CNE: 3:2, com margens de segurança
import re,json
s=open('fotos.svg').read()
from build import B,RD,text,T
defs=s[s.index('<defs>'):s.index('</defs>')+7]
body=s[s.index('</defs>')+7:]
wm=body[body.index('<g fill="none" stroke="#e9eaef"'):body.index('stroke="url(#fd)" stroke-width="10.6" fill="none"/>')+len('stroke="url(#fd)" stroke-width="10.6" fill="none"/>')]
logo=body[body.index(wm)+len(wm):];logo=logo[:logo.index('<defs>')]
num=body[body.index(wm)+len(wm)+len(logo):];num=num[:num.index('</g>',num.index('stroke-width="9"/>'))+4]
g=lambda x,y,k,c,i='':f'<g id="{i}" transform="translate({x} {y}) scale({k})">{c}</g>'
P=lambda d,f:f'<path fill="{f}" fill-rule="evenodd" d="{d}"/>'
como,_=text('source-sans-3-latin-500-normal.woff2','como órgão permanente e independente',589,391.6,18.3,658.3,'n',1.025)
dem,_=text('gantari-latin-700-normal.woff2','A democracia constrói-se com a participação de todos.',0,0,25,955,'A')
txt=''.join(P(T[k],B) for k in('data','anos','dos'))+f'<rect x="592.6" y="191" width="121.4" height="8" fill="{RD}"/>'+P(como,B)
C='C 380 838 880 668 1520 652'
o=f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1500 1000" width="1500" height="1000">{defs}<rect width="1500" height="1000" fill="#fff"/>
{g(182,-10,.76,wm,'wm')}{g(17,-3,1.33,logo,'logo')}{g(53,62,1.03,num,'num')}{g(53,62,1.03,txt,'txt')}
<path fill="{RD}" d="M-20 858 {C} L1520 660 C 880 678 380 844 -20 862Z"/><path fill="{B}" d="M-20 861 C 380 843 880 676 1520 659.500 L1520 1020 L-20 1020Z"/>
{g(462,830,.94,P(dem,'#fff'),'dem')}{g(-703,74,1.5,P(T['par'],'#fff'),'par')}</svg>'''
open('site.svg','w').write(o)
