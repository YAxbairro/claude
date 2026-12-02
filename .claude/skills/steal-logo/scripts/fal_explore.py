"""Exploracao de conceitos com IA (fal). AVISAR O UTILIZADOR ANTES DE CORRER.
Gera N imagens por direcao, em paralelo, a partir de uma imagem base (logo existente) e/ou referencias de estilo.
python3 fal_explore.py --prompts direcoes.txt --out pasta [--base base.png] [--refs r1.png r2.png] [--n 2] [--suffix "..."] [--model fal-ai/nano-banana-pro/edit]
direcoes.txt: uma por linha, 'id|descricao da direcao'.
Sem --base nem --refs usa o modelo de texto (--t2i, por omissao fal-ai/nano-banana-pro).
Chave: FAL_KEY no ambiente; em ambientes com proxy que injeta a chave, qualquer valor serve."""
import argparse, base64, json, os, subprocess, concurrent.futures as cf, mimetypes
ap=argparse.ArgumentParser()
ap.add_argument('--prompts',required=True); ap.add_argument('--out',required=True)
ap.add_argument('--base'); ap.add_argument('--refs',nargs='*',default=[])
ap.add_argument('--n',type=int,default=2); ap.add_argument('--suffix',default=' Minimalist flat vector logo mark, refined curves, clean sharp cuts, professional, centered, plain background, no text, no gradients, no shadows, no mockup.')
ap.add_argument('--model',default='fal-ai/nano-banana-pro/edit'); ap.add_argument('--t2i',default='fal-ai/nano-banana-pro')
a=ap.parse_args(); os.makedirs(a.out,exist_ok=True)
def uri(p): return f'data:{mimetypes.guess_type(p)[0] or "image/png"};base64,'+base64.b64encode(open(p,'rb').read()).decode()
imgs=([uri(a.base)] if a.base else [])+[uri(r) for r in a.refs]
note=''
if a.base and a.refs: note=' The FIRST image is the base logo to transform; the other images are STYLE references only (copy their level of minimalism, cuts and curves, never their subject or composition).'
elif a.refs: note=' The images are STYLE references only: copy their level of minimalism, cuts and curves, never their subject or composition.'
key=os.environ.get('FAL_KEY','dummy')
P=[l.split('|',1) for l in open(a.prompts,encoding='utf8').read().strip().splitlines() if '|' in l]
def run(x):
    i,p=x; prompt=p.strip()+note+a.suffix
    model=a.model if imgs else a.t2i
    body={'prompt':prompt,'num_images':a.n}
    if imgs: body['image_urls']=imgs
    r=subprocess.run(['curl','-s','-X','POST',f'https://fal.run/{model}','-H','Content-Type: application/json','-H',f'Authorization: Key {key}','--data-binary','@-'],input=json.dumps(body).encode(),capture_output=True)
    try:
        res=json.loads(r.stdout); out=[]
        for k,im in enumerate(res['images']):
            f=os.path.join(a.out,f'{i.strip()}-{k}.png'); subprocess.run(['curl','-s','-o',f,im['url']]); out.append(f)
        return i,out
    except Exception: return i,'ERRO '+r.stdout[:300].decode(errors='ignore')
with cf.ThreadPoolExecutor(10) as ex:
    for i,res in ex.map(run,P): print(i,res)
