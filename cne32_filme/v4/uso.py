import json,glob,sys,collections
U=collections.defaultdict(set)
for f in glob.glob(sys.argv[1]+'/uso_*.json'):
    for k,v in json.load(open(f)).items():U[k]|=set(v)
R={k:v for k,v in U.items() if len(v)>1};print(len(U),'imagens/vídeos usados; repetidos:',R or 'NENHUM')
json.dump(sorted(U),open('usadas.json','w'))
