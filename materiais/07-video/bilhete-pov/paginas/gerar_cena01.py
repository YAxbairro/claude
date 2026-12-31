import base64, io, re, json, html
from PIL import Image
def img64(p,w=900):
    im=Image.open(p).convert('RGB'); im.thumbnail((w,w)); b=io.BytesIO(); im.save(b,'JPEG',quality=82); return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
md=open('CENA-01.md').read()
blocos=re.findall(r'### (.+?)\n(?:.*?\n)?```\n(.*?)```',md,re.S)
P={t.strip():c.strip() for t,c in blocos}
def find(prefix): return next(v for k,v in P.items() if k.startswith(prefix))
A=img64('cenas/ref-1A-impressora.jpg'); B=img64('cenas/ref-1A-balcao.jpg')
K=[('K0','Dentro da impressora, quase escuro','gerar',None,find('K0')),
   ('K1','Ranhura da impressora, texto em baixo','aprovada',A,None),
   ('K2','No balcão, ela pega no bilhete','aprovada',B,None),
   ('K3','Deitado no balcão, o carimbo a descer','gerar',None,find('K3')),
   ('K4','No bolso do Ivo, a olhar em frente','gerar',None,find('K4')),
   ('Ivo','Ficha do viajante','gerar',None,find('Ficha Ivo'))]
# planos: (nome, de, para, batidas[(t0,t1,texto)], olho[(t0,t1,'pitch'/'yaw',de,para)])
PL=[('1.1 · Acordar e ver o teto','K0','K1',
     [(0,1.2,'Escuro; a linha de luz alarga de 1 % para 6 %'),(1.2,2.4,'O olho abre (pálpebras desfocadas), meio pestanejo aos 1,8 s'),(2.4,4,'Olha para cima: o teto da impressora, rolos a girar'),(4,5.2,'Olha em frente: a ranhura abre e entra a luz'),(5.2,8,'O papel avança 4 vezes, 1 cm de cada vez')],
     [(2.4,4,'pitch',0,70),(4,5.2,'pitch',70,-10)]),
    ('1.2 · Sair da impressora','K1','K2',
     [(0,1.6,'Olha para baixo: vê o próprio texto impresso, e volta'),(1.6,4.6,'8 avanços de 1,5 cm, com um solavanco cada'),(4.6,6,'Atravessa a ranhura: a moldura de metal sai pelas bordas'),(6,7.2,'Pousa no balcão; a funcionária inclina-se e sorri'),(7.2,8,'A mão dela entra e pega no bilhete')],
     [(0,1,'pitch',-10,-40),(1,1.6,'pitch',-40,-10)]),
    ('1.3 · O olho segue-a até ao carimbo','K2','K3',
     [(0,1.2,'Ela levanta o bilhete; o olho vira-se para o rosto dela'),(1.2,2.4,'Ela pousa-o deitado no balcão: o olho fica a olhar para cima'),(2.4,3.6,'Ela vai buscar o carimbo: o olho segue a mão para a direita'),(3.6,4.6,'O carimbo vem por cima do bilhete; o olho segue-o'),(4.6,8,'O carimbo paira a 10 cm do olho, pronto a descer')],
     [(0,1.2,'yaw',0,25),(1.2,2.4,'pitch',0,80),(2.4,3.6,'yaw',0,-35),(3.6,4.6,'yaw',-35,0)]),
    ('1.4 · Carimbo, passaporte e bolso','K3','K4',
     [(0,0.4,'PUM: o carimbo desce, ecrã preto, tremor e clarão'),(0.4,1.6,'O carimbo sobe; ela sorri'),(1.6,3.2,'Entra no passaporte: páginas só nas bordas, o olho fica livre'),(3.2,4.2,'O passaporte fecha a meio; o olho continua destapado'),(4.2,5.4,'Ela entrega-o: o Ivo pega nele, a sorrir'),(5.4,7.2,'O Ivo leva-o ao peito e mete-o no bolso'),(7.2,8,'Repouso no bolso: olhar em frente, paralelo ao chão; ela acena')],
     [(4.2,5.4,'yaw',0,-20),(5.4,7.2,'pitch',0,0)]),
]
def kcard(k):
    n,d,est,src,pr=k
    vis=f'<img src="{src}">' if src else f'<div class="ph"><b>{n}</b><span>por gerar</span></div>'
    copy=f'<details><summary>Comando da imagem</summary><pre>{html.escape(pr)}</pre><button onclick="cp(this)">Copiar</button></details>' if pr else ''
    tag='<em class="ok">✓ aprovada</em>' if est=='aprovada' else '<em class="ge">a gerar</em>'
    return f'<div class="k"><div class="kv">{vis}</div><div class="kt"><b>{n}</b> {tag}<p>{d}</p>{copy}</div></div>'
KM={k[0]:k for k in K}
def thumb(n):
    k=KM[n]; return f'<img src="{k[3]}">' if k[3] else f'<div class="ph sm"><b>{n}</b><span>por gerar</span></div>'
def plano(p):
    nome,a,b,bat,olho=p
    rows=''.join(f'<div class="bt"><div class="bar" style="left:{t0/8*100}%;width:{(t1-t0)/8*100}%"></div><span class="tm">{t0:g}–{t1:g} s</span><span class="tx">{html.escape(x)}</span></div>' for t0,t1,x in bat)
    eye=''.join(f'<li><b>{t0:g}–{t1:g} s</b> {ax} {de:+d}° → {pa:+d}°</li>' for t0,t1,ax,de,pa in olho if de!=pa)
    return f'''<section class="pl"><h3>{nome}</h3><div class="ab"><div>{thumb(a)}<small>início · {a}</small></div><i>→</i><div>{thumb(b)}<small>fim · {b}</small></div></div>
<div class="tl"><div class="sc">{''.join(f'<span style="left:{i/8*100}%">{i}s</span>' for i in range(9))}</div>{rows}</div><ul class="ol">{eye}</ul></section>'''
page=f'''<!DOCTYPE html><html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>O bilhete · Cena 1</title>
<style>:root{{--n:#012776;--l:#ECFA4D;--c:#FCF5E2;--b:#1E56C8;--s:#6E98E8}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--c);color:#0b1533;font:15px/1.5 Inter,system-ui,sans-serif}}
header{{background:var(--n);color:var(--c);padding:28px 32px}}header h1{{margin:0;font:400 40px/1 Anton,Impact,sans-serif;letter-spacing:.02em}}header h1 em{{color:var(--l);font-style:normal}}header p{{margin:8px 0 0;opacity:.85;max-width:820px}}
main{{max-width:1180px;margin:0 auto;padding:24px 20px 60px}}h2{{font:400 24px Anton,Impact,sans-serif;color:var(--n);margin:26px 0 12px;text-transform:uppercase}}
.rg{{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}}.rg span{{background:rgba(255,255,255,.12);padding:6px 10px;border-radius:8px;font-size:13px}}
.ks{{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:14px}}
.k{{background:#fffdf7;border:1px solid #e7dfc9;border-radius:14px;overflow:hidden}}.kv img{{width:100%;display:block;aspect-ratio:16/9;object-fit:cover}}
.ph{{aspect-ratio:16/9;background:repeating-linear-gradient(45deg,#e9e1cb 0 10px,#f3ecd9 10px 20px);display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--n)}}.ph b{{font:400 34px Anton,Impact}}.ph span{{font-size:13px}}.ph.sm b{{font-size:24px}}
.kt{{padding:12px 14px}}.kt p{{margin:4px 0 0}}em.ok{{background:#e6f4ea;color:#0f5a2a;font-style:normal;font-size:12px;font-weight:700;padding:2px 8px;border-radius:99px}}em.ge{{background:#fdf1d6;color:#7a4b00;font-style:normal;font-size:12px;font-weight:700;padding:2px 8px;border-radius:99px}}
details{{margin-top:8px}}summary{{cursor:pointer;font-weight:700;color:var(--b)}}pre{{white-space:pre-wrap;background:#0b1533;color:#e8ecf7;padding:12px;border-radius:10px;font-size:12px;line-height:1.45}}button{{background:var(--l);border:0;color:var(--n);font-weight:800;padding:9px 14px;border-radius:8px;cursor:pointer;min-height:40px}}
.pl{{background:#fffdf7;border:1px solid #e7dfc9;border-radius:14px;padding:16px;margin-bottom:14px}}.pl h3{{margin:0 0 10px;color:var(--n);font-size:18px}}
.ab{{display:flex;align-items:center;gap:10px}}.ab>div{{flex:1}}.ab img{{width:100%;border-radius:10px;display:block;aspect-ratio:16/9;object-fit:cover}}.ab small{{display:block;color:#5b6478;margin-top:4px}}.ab i{{font-style:normal;font:400 28px Anton;color:var(--b)}}
.tl{{margin-top:14px;position:relative}}.sc{{position:relative;height:18px;border-bottom:1px solid #e7dfc9;margin-left:0}}.sc span{{position:absolute;transform:translateX(-50%);font-size:11px;color:#5b6478}}
.bt{{position:relative;padding:22px 0 6px;border-bottom:1px dashed #eee5cf}}.bar{{position:absolute;top:6px;height:10px;background:var(--n);border-radius:0 4px 4px 0}}.tm{{font-weight:700;color:var(--b);margin-right:8px;font-size:13px}}
.ol{{margin:10px 0 0;padding-left:18px;color:#2b3550}}.ol b{{color:var(--n)}}
.ap{{background:var(--n);color:var(--c);border-radius:14px;padding:18px 20px;margin-top:20px}}.ap b{{color:var(--l)}}
@media(max-width:700px){{.ab{{flex-direction:column}}.ab i{{transform:rotate(90deg)}}}}</style></head><body>
<header><h1>O BILHETE · <em>CENA 1</em></h1><p>Da impressora ao bolso. A câmara é o olho do bilhete: nunca aparece à frente, olha para cima, para baixo e para os lados. 4 planos de 8 s = 32 s. Estilo E (fotorrealista).</p>
<div class="rg"><span>Voo VR 601 · PRAIA (RAI)</span><span>Objetiva 24 mm · f/2.8</span><span>pitch + cima / − baixo</span><span>yaw + esquerda / − direita</span><span>olhar máx. 160°/s</span></div></header>
<main><h2>1 · Imagens-chave</h2><div class="ks">{''.join(kcard(k) for k in K)}</div>
<h2>2 · Os 4 planos</h2>{''.join(plano(p) for p in PL)}
<div class="ap"><b>Para aprovar:</b> vê as imagens e os 4 planos e diz "aprovo" ou o que queres mudar. Depois de aprovares, faço o vídeo 3D da cena e a seguir os comandos de vídeo.</div></main>
<script>function cp(b){{const t=b.previousElementSibling.textContent;navigator.clipboard.writeText(t).then(()=>{{b.textContent='Copiado ✓';setTimeout(()=>b.textContent='Copiar',1500)}}).catch(()=>{{}})}}</script></body></html>'''
open('paginas/cena-01.html','w').write(page); print('ok',len(page))
