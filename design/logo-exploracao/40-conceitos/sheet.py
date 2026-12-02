exec(open('m.py').read())
import sys,os
mode=sys.argv[1]; os.makedirs('svg',exist_ok=True)
bg='#F2F4F8' if mode=='claro' else '#000A24'; fg='#0b1530' if mode=='claro' else '#FCF5E2'; sub='#567' if mode=='claro' else '#9fb3d9'
h=f'<html><head><meta charset="utf-8"><style>body{{margin:0;padding:40px;background:{bg};font-family:Inter;color:{fg};width:1800px}}h1{{font-family:Anton;font-weight:400;font-size:56px;margin:0 0 30px}}.g{{display:grid;grid-template-columns:repeat(5,340px);gap:30px 25px}}.t>svg{{display:block;width:340px;height:340px;border-radius:18px}}.sm svg{{display:block;width:48px;height:48px;border-radius:8px}}.n{{font-family:Anton;font-size:24px;margin:10px 0 2px}}.n b{{color:#1E56C8;margin-right:8px;font-weight:400}}p{{margin:0;font-size:15px;line-height:1.3;color:{sub}}}.sm{{position:relative;margin-top:-56px;margin-left:282px;width:48px;height:48px}}</style></head><body><h1>CONECTA DIÁSPORA · 40 CONCEITOS</h1><div class="g">'
for i,(n,idea,f) in enumerate(M):
    s=svg(f,mode); open(f'svg/{i+1:02d}-{mode}.svg','w').write(s)
    h+=f'<div class="t">{s}<div class="sm">{svg(f,mode,48)}</div><div class="n"><b>{i+1:02d}</b>{n}</div><p>{idea}</p></div>'
open(f'{mode}.html','w').write(h+'</div></body></html>')
