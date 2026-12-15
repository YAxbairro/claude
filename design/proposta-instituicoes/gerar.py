# Gera as propostas institucionais (CVTI, Pró-Capital, BVC) a partir do modelo da proposta Aliança.
# Uso: python3 gerar.py && (para cada pasta) NODE_PATH=$(npm root -g) node proposta.js
import json, os
D=os.path.dirname(os.path.abspath(__file__)); DES=os.path.dirname(D)
T=open(os.path.join(DES,'proposta-alianca','proposta.js'),encoding='utf8').read()
J=lambda x: json.dumps(x,ensure_ascii=False)
INST=[
dict(slug='tradeinvest',file='Proposta_Parceria_CV_TradeInvest_Conecta_Diaspora_2027',short='CVTI',nome='Cabo Verde TradeInvest',daX='da CVTI',aX='a CVTI',
 col=('img/cvti-4.svg','image/svg+xml'),wht=('img/cvti-white.png','image/png'),chip=False,h=dict(cover=118,post=170,cracha=78,close=64),bdw=250,
 pill='À ATENÇÃO DA ADMINISTRAÇÃO · CABO VERDE TRADEINVEST',
 h1='A DIÁSPORA QUER<br>INVESTIR EM CASA.<br><em>A CVTI ABRE A PORTA.</em>',
 q='E precisa de saber por onde começar.',stamp='CVTI · PARCEIRO',
 h3='A CVTI JÁ É <em>A PORTA DE ENTRADA.</em>',
 why=[['PORTA 01','BALCÃO ÚNICO','O One Stop Shop da CVTI acompanha o investidor até à aprovação do projeto. No evento, o primeiro contacto é cara a cara.'],['PORTA 02','GUIA DA DIÁSPORA','A CVTI é um dos pontos de contacto do Guia do Investidor da Diáspora. O guia pode ser apresentado e distribuído na sala.'],['PORTA 03','AFTER CARE','Depois do certificado de registo, a CVTI continua a acompanhar. Quem começa no dia 4 não fica sozinho.']],
 note='<b>A CVTI é a agência do Governo para atrair investimento e o primeiro ponto de contacto do investidor da diáspora.</b> O Conecta junta exatamente esse investidor numa sala, no dia em que está em Cabo Verde.',
 src='Fontes: cvtradeinvest.cv; investidordadiaspora.cv; Guia do Investidor da Diáspora (OIM).',
 pr=[['01','PARCEIRO INSTITUCIONAL','A CVTI apoia institucionalmente a primeira edição e assina o evento ao lado da organização.'],['02','PAINEL “COMO INVESTIR”','Um orador da CVTI no painel «Como investir em Cabo Verde a partir da diáspora»: passos, incentivos e balcão único.'],['03','BALCÃO CVTI','Um espaço no evento para tirar dúvidas e receber intenções de investimento no próprio dia.']],
 pnote='Apoio à medida, se fizer sentido: divulgação aos vossos contactos, exemplares do Guia do Investidor da Diáspora, apoio logístico ou financeiro.',
 cp=[['VISIBILIDADE','Logo como parceiro institucional no backdrop, palco, roll-ups, crachás e ecrã, e em toda a comunicação.'],['VOZ NO PALCO','Intervenção na abertura e lugar no painel «Como investir em Cabo Verde a partir da diáspora».'],['BALCÃO CVTI','Espaço próprio para atender investidores da diáspora e explicar o balcão único e o after care.'],['CAMPANHA','Presença em todas as publicações até 4 de janeiro e conteúdo conjunto sobre os incentivos à diáspora.'],['INVESTIDORES','Contactos dos participantes com intenção de investir (com consentimento), para seguimento pela CVTI.'],['RELATÓRIO','Depois do evento: participantes, países de origem, alcance digital, fotografias e vídeo.']],
 recebe='O QUE A CVTI RECEBE',stub='Ready for your Business'),
dict(slug='procapital',file='Proposta_Parceria_Pro-Capital_Conecta_Diaspora_2027',short='PRÓ-CAPITAL',nome='Pró-Capital',daX='da Pró-Capital',aX='a Pró-Capital',
 col=('img/pc-cor.svg','image/svg+xml'),wht=('img/pc-branco.svg','image/svg+xml'),chip=False,h=dict(cover=110,post=150,cracha=74,close=62),bdw=230,
 pill='À ATENÇÃO DO CONSELHO DE ADMINISTRAÇÃO · PRÓ-CAPITAL',
 h1='A DIÁSPORA TRAZ<br>AS IDEIAS.<br><em>O CAPITAL ESTÁ CÁ.</em>',
 q='E precisa de capital para crescer.',stamp='PRÓ-CAPITAL',
 h3='A PRÓ-CAPITAL <em>JÁ APOSTA EM IDEIAS.</em>',
 why=[['PORTA 01','CAPITAL','Entra no capital de startups e PME a médio prazo: 14 empresas participadas e mais de 210 milhões de CVE investidos.'],['PORTA 02','APOIO À GESTÃO','Suporte técnico da estratégia às finanças durante todo o investimento, com a rede Pró-Empresa e Pró-Garante.'],['PORTA 03','CANDIDATURA ONLINE','Quatro etapas da candidatura ao investimento, e tudo começa online. Serve a quem está na diáspora.']],
 note='<b>Mais de 190 postos de trabalho em 7 setores, e já presente no Guia do Investidor da Diáspora.</b> No Conecta, a Pró-Capital encontra numa só sala empreendedores da diáspora e de cá com projetos prontos a crescer.',
 src='Fontes: procapital.cv; investidordadiaspora.cv.',
 pr=[['01','PARCEIRO INSTITUCIONAL','A Pró-Capital apoia institucionalmente a primeira edição e assina o evento ao lado da organização.'],['02','PAINEL “FINANCIAR A IDEIA”','Um orador da Pró-Capital no painel sobre financiamento: como funciona o capital de risco e como se candidatar.'],['03','BALCÃO PRÓ-CAPITAL','Um espaço no evento para conversar com empreendedores e explicar a candidatura online.']],
 pnote='Apoio à medida, se fizer sentido: divulgação aos vossos contactos e ao ecossistema, apoio logístico ou financeiro.',
 cp=[['VISIBILIDADE','Logo como parceiro institucional no backdrop, palco, roll-ups, crachás e ecrã, e em toda a comunicação.'],['VOZ NO PALCO','Intervenção na abertura e lugar no painel «Financiar a ideia» sobre capital de risco.'],['BALCÃO PRÓ-CAPITAL','Espaço próprio para atender empreendedores e explicar as quatro etapas da candidatura.'],['CAMPANHA','Presença em todas as publicações até 4 de janeiro e conteúdo conjunto sobre financiar projetos em Cabo Verde.'],['PROJETOS','Contactos dos empreendedores com projetos (com consentimento), para avaliação pela Pró-Capital.'],['RELATÓRIO','Depois do evento: participantes, países de origem, alcance digital, fotografias e vídeo.']],
 recebe='PRÓ-CAPITAL RECEBE',stub='Mais do que financiamento'),
dict(slug='bvc',file='Proposta_Parceria_BVC_Conecta_Diaspora_2027',short='BVC',nome='Bolsa de Valores de Cabo Verde',daX='da BVC',aX='a BVC',
 col=('img/bvc-cor.png','image/png'),wht=('img/bvc-branco.png','image/png'),chip=True,h=dict(cover=150,post=210,cracha=96,close=74),bdw=170,
 pill='À ATENÇÃO DA ADMINISTRAÇÃO · BOLSA DE VALORES DE CABO VERDE',
 h1='DA REMESSA<br>AO INVESTIMENTO:<br><em>A DIÁSPORA NA BOLSA.</em>',
 q='E pode começar por ser acionista do país.',stamp='BVC · PARCEIRO',
 h3='A BOLSA JÁ ESTÁ <em>ABERTA A TODOS.</em>',
 why=[['PORTA 01','AÇÕES COTADAS','Empresas como a Caixa e o BCA estão cotadas na BVC. Qualquer cabo-verdiano pode ser acionista do seu país.'],['PORTA 02','TÍTULOS & OBRIGAÇÕES','Títulos do Tesouro, obrigações corporate e municipais e fundos: formas de pôr as poupanças a render em casa.'],['PORTA 03','COMO COMEÇAR','A BVC já explica como começar a investir e dar uma ordem de compra. No evento, explica-se cara a cara.']],
 note='<b>Ações, obrigações e títulos ao alcance de qualquer investidor.</b> Se uma parte das remessas passasse a investimento na bolsa, a diáspora seria acionista de Cabo Verde. O Conecta junta essa diáspora numa sala, no dia em que está cá.',
 src='Fontes: bvc.cv.',
 pr=[['01','PARCEIRO INSTITUCIONAL','A BVC apoia institucionalmente a primeira edição e assina o evento ao lado da organização.'],['02','SESSÃO BVC','Uma sessão da BVC: como um cabo-verdiano na diáspora pode investir na bolsa de Cabo Verde.'],['03','BALCÃO BVC','Um espaço no evento para tirar dúvidas e explicar como abrir conta através dos intermediários financeiros.']],
 pnote='Apoio à medida, se fizer sentido: divulgação aos vossos contactos e aos operadores de bolsa, apoio logístico ou financeiro.',
 cp=[['VISIBILIDADE','Logo como parceiro institucional no backdrop, palco, roll-ups, crachás e ecrã, e em toda a comunicação.'],['VOZ NO PALCO','Intervenção na abertura e a sessão «Investir na bolsa a partir da diáspora».'],['BALCÃO BVC','Espaço próprio para explicar ações, obrigações e títulos do Tesouro, e como começar.'],['CAMPANHA','Presença em todas as publicações até 4 de janeiro e conteúdo conjunto sobre investir na bolsa de Cabo Verde.'],['INVESTIDORES','Contactos dos participantes interessados em investir (com consentimento), para seguimento pela BVC.'],['RELATÓRIO','Depois do evento: participantes, países de origem, alcance digital, fotografias e vídeo.']],
 recebe='O QUE A BVC RECEBE',stub='Da remessa ao investimento'),
dict(slug='progarante',file='Proposta_Parceria_Pro-Garante_Conecta_Diaspora_2027',short='PRÓ-GARANTE',nome='Pró-Garante',daX='da Pró-Garante',aX='a Pró-Garante',
 col=('img/pg-cor.svg','image/svg+xml'),wht=('img/pg-branco.svg','image/svg+xml'),chip=False,h=dict(cover=32,post=64,cracha=44,close=30),bdw=260,
 pill='À ATENÇÃO DO CONSELHO DE ADMINISTRAÇÃO · PRÓ-GARANTE',
 h1='A DIÁSPORA TEM<br>O PROJETO.<br><em>A GARANTIA ABRE O CRÉDITO.</em>',
 q='E precisa de crédito para começar.',stamp='PRÓ-GARANTE',
 h3='A PRÓ-GARANTE <em>JÁ ABRE O CRÉDITO.</em>',
 why=[['PORTA 01','GARANTIAS ATÉ 100%','O Protocolo de Garantias Empresariais aproxima o crédito bancário das empresas, com garantia até 100% e regras iguais em todos os bancos.'],['PORTA 02','PARA QUEM COMEÇA','Start-Up Jovem 100%, Stimula Empreenda + e a Linha Especial de Microcrédito: garantias pensadas para quem está a começar.'],['PORTA 03','PRÉ-APROVADAS','Com a Empresa Excelência, as empresas distinguidas chegam ao banco já com a garantia validada.']],
 note='<b>Em oito anos: 5 392 empresas apoiadas, 12 507 milhões de CVE de investimento e 33 546 empregos.</b> No Conecta, a Pró-Garante encontra quem tem projeto mas ainda não tem crédito, da diáspora e de cá.',
 src='Fontes: progarante.cv (dados acumulados até outubro de 2026).',
 pr=[['01','PARCEIRO INSTITUCIONAL','A Pró-Garante apoia institucionalmente a primeira edição e assina o evento ao lado da organização.'],['02','PAINEL DO CRÉDITO','Um orador da Pró-Garante no painel «Do projeto ao crédito»: como a garantia ajuda a chegar ao crédito bancário e que linhas existem.'],['03','BALCÃO PRÓ-GARANTE','Um espaço no evento para orientar empreendedores sobre as garantias e as linhas disponíveis.']],
 pnote='Apoio à medida, se fizer sentido: divulgação aos vossos contactos e aos bancos parceiros, apoio logístico ou financeiro.',
 cp=[['VISIBILIDADE','Logo como parceiro institucional no backdrop, palco, roll-ups, crachás e ecrã, e em toda a comunicação.'],['VOZ NO PALCO','Intervenção na abertura e lugar no painel «Do projeto ao crédito».'],['BALCÃO PRÓ-GARANTE','Espaço próprio para explicar as garantias e as linhas para jovens, mulheres e microcrédito.'],['CAMPANHA','Presença em todas as publicações até 4 de janeiro e conteúdo conjunto sobre como chegar ao crédito.'],['EMPREENDEDORES','Contactos dos empreendedores com projetos (com consentimento), para orientação pela Pró-Garante.'],['RELATÓRIO','Depois do evento: participantes, países de origem, alcance digital, fotografias e vídeo.']],
 recebe='PRÓ-GARANTE RECEBE',stub='Do projeto ao crédito'),
]
def line(s,prefix,new):
    L=s.split('\n'); idx=[i for i,l in enumerate(L) if l.startswith(prefix)]
    assert len(idx)==1,(prefix,idx); L[idx[0]]=new; return '\n'.join(L)
for c in INST:
    s=T; short=c['short']; h=c['h']
    s=line(s,"// Proposta de parceria ALIANÇA",f"// Proposta de parceria institucional {c['nome']} — gerada por design/proposta-instituicoes/gerar.py (modelo: proposta-alianca).")
    s=line(s,"const AL=",f"const AL=b64(R('{c['col'][0]}'),'{c['col'][1]}'), ALW=b64(R('{c['wht'][0]}'),'{c['wht'][1]}'), G='#1E56C8';")
    if c['chip']:
        s=line(s,"const alg=","const alg=(h)=>`<span style=\"display:inline-flex;background:#fff;border-radius:${Math.round(h*.16)}px;padding:${Math.round(h*.12)}px ${Math.round(h*.2)}px\"><img src=\"${AL}\" style=\"height:${h}px;display:block\"></span>`;")
    R=[
     ("<div class=\"pill\">SEGURADORA OFICIAL</div><img class=\"bai\" src=\"${AL}\">","<div class=\"pill\">PARCEIRO INSTITUCIONAL</div><img class=\"bai\" src=\"${AL}\">"),
     (".bai{display:block;margin:50px 56px 6px;height:170px}",f".bai{{display:block;margin:50px 56px 6px;height:{h['post']}px}}"),
     ("<div class=\"t\">PROTEGE O<br>","<div class=\"t\">APOIA O<br>"),
     ("<b>Seguradora oficial</b></div><div><small>DESTINO</small>","<b>Parceiro institucional</b></div><div><small>DESTINO</small>"),
     ("<p>Proteção sem complicação, de lá para cá</p>",f"<p>{c['stub']}</p>"),
     ("<small>SEGURADORA OFICIAL</small><div style=\"margin-top:12px\">${alg(76)}</div>",f"<small>PARCEIRO INSTITUCIONAL</small><div style=\"margin-top:12px\">${{alg({h['cracha']})}}</div>"),
     ("`<img src=\"${ALW}\" style=\"position:absolute;left:${x+30}px;top:${y+14}px;width:240px\">`",f"`<img src=\"${{ALW}}\" style=\"position:absolute;left:${{x+{30+(240-c['bdw'])//2}}}px;top:${{y+8}}px;width:{c['bdw']}px\">`"),
     ("PROPOSTA ALIANÇA · ${",f"PROPOSTA {short} · ${{"),
     ("<div class=\"pill\">À ATENÇÃO DA COMISSÃO EXECUTIVA · ALIANÇA SEGUROS</div>",f"<div class=\"pill\">{c['pill']}</div>"),
     ("<h1>QUEM INVESTE DE LONGE<br>QUER PROTEÇÃO<br><em>SEM COMPLICAÇÃO.</em></h1>",f"<h1>{c['h1']}</h1>"),
     ("<b>Aliança Seguros</b></div><div><small>CLASSE</small><b>Seguradora oficial</b>",f"<b>{c['nome']}</b></div><div><small>CLASSE</small><b>Parceiro institucional</b>"),
     ("<div class=\"x\">${alg(92)}</div>",f"<div class=\"x\">${{alg({h['cover']})}}</div>"),
     ("low:'ALIANÇA · SEGUROS'",f"low:'{c['stamp']}'"),
     ("E quer que isso fique protegido, mesmo à distância.",c['q']),
     ("<div class=\"lbl\">PORQUÊ A ALIANÇA</div><div class=\"h\">A ALIANÇA JÁ PROTEGE <em>QUEM VAI E VEM.</em></div>",f"<div class=\"lbl\">PORQUÊ {c['aX'].upper()}</div><div class=\"h\">{c['h3']}</div>"),
     ("<div class=\"note\"><b>Capital 100 % cabo-verdiano, nascida em 2025 para «descomplicar os seguros» e já Empresa do Ano 2026.</b> No Conecta, fala com quem mais viaja, constrói e investe. Até os símbolos combinam: dois arcos que se entrelaçam.</div>",f"<div class=\"note\">{c['note']}</div>"),
     ("'Fontes: aliancaseguros.cv (produtos; notícias 2026); Inforpress (28/03/2025).'",J(c['src'])),
     ("<div class=\"h\">ALIANÇA, <em>A SEGURADORA OFICIAL.</em></div>",f"<div class=\"h\">{short}, <em>PARCEIRO INSTITUCIONAL.</em></div>"),
     ("<span>CD 2027 · ALIANÇA</span>",f"<span>CD 2027 · {short}</span>"),
     ("Ideias: seguro do evento · assistência em viagem aos oradores · divulgar a inscrição aos clientes · prémio para sorteio · impressos.",c['pnote']),
     ("${flap('O QUE A ALIANÇA RECEBE','lime')}",f"${{flap('{c['recebe']}','lime')}}"),
     ("<div class=\"h\">A ALIANÇA EM <em>CADA PORTA DE EMBARQUE.</em></div>",f"<div class=\"h\">{c['aX'].upper()} EM <em>CADA PORTA DE EMBARQUE.</em></div>"),
     ("<div class=\"z\"><span>4 JAN 2027</span>${alg(66)}</div>",f"<div class=\"z\"><span>4 JAN 2027</span>${{alg({h['close']})}}</div>"),
     ("mockups/alianca-${k}",f"mockups/{c['slug']}-${{k}}"),
     ("Proposta_Parceria_Alianca_Seguros_Conecta_Diaspora_2027",c['file']),
     ("// 3 PORQUÊ A ALIANÇA — três portas de embarque (o que a Aliança já faz)","// 3 PORQUÊ — três portas de embarque (o que a instituição já faz)"),
     ("// 6 O QUE A ALIANÇA RECEBE","// 6 CONTRAPARTIDAS"),
    ]
    for a,b in R:
        assert s.count(a)==1,(c['slug'],s.count(a),a[:70]); s=s.replace(a,b)
    s=line(s,"const why=",f"const why={J(c['why'])};")
    s=line(s,"const pr=",f"const pr={J(c['pr'])};")
    s=line(s,"const cp=",f"const cp={J(c['cp'])};")
    s=line(s,"const tl=",f"const tl={J([['ESTA SEMANA','Reunião de 30 minutos'],['ATÉ 19 DEZ','Acordo sobre o formato da parceria'],['ATÉ 22 DEZ','Confirmação e logo '+c['daX']+' nos materiais'],['23 DEZ – 3 JAN','Campanha digital com '+c['aX']],['4 JAN 2027','Conecta Diáspora na Cidade da Praia'],['JANEIRO','Relatório final para '+c['aX']]])};")
    left=[l[:100] for l in s.split('\n') if any(k in l for k in ('Aliança','ALIANÇA','Seguradora','SEGURADORA')) and not l.startswith('// Proposta')]
    assert not left,(c['slug'],left)
    out=os.path.join(DES,'proposta-'+c['slug']); os.makedirs(out,exist_ok=True)
    open(os.path.join(out,'proposta.js'),'w',encoding='utf8').write(s)
    open(os.path.join(out,'contacto.json'),'w',encoding='utf8').write(open(os.path.join(DES,'proposta-alianca','contacto.json'),encoding='utf8').read())
    print('ok',c['slug'])
