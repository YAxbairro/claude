# Locução grátis (Microsoft Edge neural pt-PT), frase a frase, encaixada nos tempos do vídeo
import asyncio,ssl,os,sys,subprocess,json
import edge_tts,edge_tts.network as net,edge_tts.communicate as com
ctx=ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt');net.SSL_CTX=ctx;com.SSL_CTX=ctx
PX=os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
LINHAS=[(1.0,"Tudo começa num ponto."),(6.0,"De Boston a Lisboa."),(9.3,"De Paris a Roterdão."),(11.5,"De São Tomé, ao resto do mundo."),
(14.0,"Onde quer que estejas, levas Cabo Verde contigo."),(19.6,"E todos os caminhos, voltam a casa."),(24.6,"Conecta Diáspora, dois mil e vinte e sete."),
(28.6,"Segunda-feira, quatro de janeiro, das catorze às dezoito horas."),(35.3,"Na Câmara Municipal da Praia, no Salão do Munícipe."),
(39.4,"Dois painéis."),(40.8,"Da ideia à conquista, com quem já fez o caminho."),(43.8,"E do projeto ao investimento, com as instituições que o tornam possível."),
(50.6,"A inscrição é gratuita. Garante o teu lugar."),(56.4,"Embarca connosco.")]
voice,tag,rate,pitch=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4]
d=f'voz/{tag}';os.makedirs(d,exist_ok=True)
async def one(i,txt):
    await edge_tts.Communicate(txt,voice,rate=rate,pitch=pitch,proxy=PX).save(f'{d}/{i:02d}.mp3')
async def main():
    for i,(t,x) in enumerate(LINHAS): await one(i,x)
asyncio.run(main())
dur=lambda f:float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
# evitar sobreposições: cada frase começa no seu tempo ou 0,25 s depois da anterior
t_prev=0;starts=[]
for i,(t,x) in enumerate(LINHAS):
    st=max(t,t_prev+0.25);starts.append(st);t_prev=st+dur(f'{d}/{i:02d}.mp3')
print(json.dumps([[round(s,2),round(dur(f"{d}/{i:02d}.mp3"),2),LINHAS[i][1]] for i,s in enumerate(starts)],ensure_ascii=False,indent=0))
inp=[];fl=[]
for i,s in enumerate(starts):
    inp+=['-i',f'{d}/{i:02d}.mp3'];ms=int(s*1000);fl.append(f'[{i}:a]aresample=48000,adelay={ms}|{ms}[a{i}]')
fl.append(''.join(f'[a{i}]' for i in range(len(starts)))+f'amix=inputs={len(starts)}:normalize=0,apad=whole_dur=60,atrim=0:60,acompressor=threshold=-18dB:ratio=3:attack=5:release=120,loudnorm=I=-16:TP=-1.5[out]')
subprocess.check_call(['ffmpeg','-y','-loglevel','error']+inp+['-filter_complex',';'.join(fl),'-map','[out]','-ac','2','-c:a','pcm_s16le',f'voz/voz-{tag}.wav'])
subprocess.check_call(['ffmpeg','-y','-loglevel','error','-i','linha-vertical.mp4','-i',f'voz/voz-{tag}.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest',f'linha-vertical-voz-{tag}.mp4'])
print('ok',tag)
