const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, LevelFormat, BorderStyle, HeadingLevel, Footer, PageNumber, PageBreak } = require('docx');
const BLUE = '003087', GREY = '595959', W = 9026;
const border = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
const borders = { top: border, bottom: border, left: border, right: border };
const p = (t, o = {}) => new Paragraph({ spacing: { after: 140 }, ...o, children: Array.isArray(t) ? t : [new TextRun(t)] });
const b = t => new TextRun({ text: t, bold: true });
const ph = t => new TextRun({ text: t, highlight: 'yellow' });
const bul = r => new Paragraph({ numbering: { reference: 'bul', level: 0 }, spacing: { after: 80 }, children: typeof r === 'string' ? [new TextRun(r)] : r });
const h1 = (t, brk = true) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: brk, children: [new TextRun(t)] });
const note = t => new Paragraph({ spacing: { after: 200 }, shading: { type: ShadingType.CLEAR, fill: 'F2F2F2', color: 'auto' },
  border: { left: { style: BorderStyle.SINGLE, size: 18, color: 'ECFA4D', space: 6 } }, children: [new TextRun({ text: t, italics: true, color: GREY })] });

function table(widths, header, rows) {
  const cell = (c, w, h) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders, margins: { top: 80, bottom: 80, left: 120, right: 120 },
    shading: h ? { type: ShadingType.CLEAR, fill: BLUE, color: 'auto' } : undefined,
    children: [new Paragraph({ children: [new TextRun({ text: c, bold: h, color: h ? 'FFFFFF' : undefined })] })] });
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: widths,
    rows: [new TableRow({ tableHeader: true, children: header.map((c, i) => cell(c, widths[i], true)) }),
      ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i], false)) }))] });
}

const INTRO = 'Somos uma equipa de jovens a organizar o Conecta Diáspora, um encontro que reúne jovens cabo-verdianos residentes no país e na diáspora para partilhar experiências de regresso a Cabo Verde, discutir a criação de negócios e criar contactos para futuras colaborações. A primeira edição realiza-se a 4 de janeiro de 2027, na Cidade da Praia, com cerca de 80 participantes, aproveitando a presença de muitos jovens da diáspora no país durante as festas de fim de ano.';
const CONTRA = 'Como parceiro, a vossa entidade terá o logótipo no cartaz, nas redes sociais e nos materiais do evento, menção na sessão de abertura e receberá o balanço final do encontro.';
const FECHO = 'Seguem em anexo a proposta do evento e o cartaz. Ficamos disponíveis para uma reunião ou chamada nos próximos dias, conforme a vossa conveniência.';
const ASS = () => [
  p('Com os melhores cumprimentos,', { spacing: { before: 200, after: 60 } }),
  p([ph('[Nome de quem envia]')], { spacing: { after: 40 } }),
  p('Equipa organizadora do Conecta Diáspora 2027', { spacing: { after: 40 } }),
  p([ph('[Telefone]'), new TextRun('  ·  '), ph('[E-mail]')]),
];

function carta(titulo, quem, nota, assunto, saud, pedidoIntro, pedidos, extra) {
  return [
    h1(titulo),
    p([b('Para: '), new TextRun(quem)], { spacing: { after: 60 } }),
    p([b('Responsável pelo envio: '), ph('[nome]')]),
    note(nota),
    p([b('Assunto: '), new TextRun(assunto)], { spacing: { after: 240 } }),
    p(saud), p(INTRO), p(pedidoIntro), ...pedidos.map(bul),
    ...(extra ? [p(extra, { spacing: { before: 140, after: 140 } })] : [p('', { spacing: { after: 60 } })]),
    p(CONTRA), p(FECHO), ...ASS(),
  ];
}

const children = [
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Conecta Diáspora')] }),
  new Paragraph({ spacing: { after: 300 }, border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: BLUE, space: 8 } },
    children: [new TextRun({ text: 'Cartas de pedido de apoio · enviar até 26 de novembro', size: 26, color: BLUE })] }),
  h1('Como usar', false),
  bul([b('Preencher '), new TextRun('o que está a amarelo: nome de quem envia, telefone e e-mail.')]),
  bul([b('Anexar sempre '), new TextRun('a proposta (Conecta_Diaspora_Proposta.docx, de preferência em PDF) e o cartaz.')]),
  bul([b('Enviar por e-mail '), new TextRun('e, se possível, entregar também em mão. A Câmara costuma pedir carta impressa e assinada.')]),
  bul([b('Ligar 3 a 4 dias depois '), new TextRun('para confirmar que receberam e pedir uma reunião. Uma chamada vale mais do que o e-mail sozinho.')]),
  bul([b('Registar tudo '), new TextRun('na tabela de acompanhamento no fim deste documento.')]),
  p('', { spacing: { after: 100 } }),
  table([900, 3400, 4726], ['Carta', 'Destinatário', 'O que pedimos'], [
    ['1', 'TechPark CV', 'Auditório, som, projeção e internet'],
    ['2', 'Câmara Municipal da Praia', 'Apoio financeiro, divulgação e presença na abertura'],
    ['3', 'Pró Empresa', 'Sessão institucional, atendimento e indicação de oradores'],
    ['4', 'Pró Garante', 'Sessão institucional e atendimento'],
    ['5', 'Pró Capital', 'Sessão institucional e atendimento'],
    ['6', 'Casa do Cidadão', 'Orientação sobre a criação de empresa'],
    ['7', 'Associações da diáspora, embaixadas e consulados', 'Divulgação e indicação de oradores'],
    ['8', 'Empresas (patrocínio)', 'Lanche e água para 80 pessoas'],
  ]),

  ...carta('1. TechPark CV', 'TechPark CV — Parque Tecnológico de Cabo Verde, Praia',
    'Prioridade máxima: sem espaço não há data nem local no cartaz. Se alguém da equipa conhecer um contacto direto no TechPark, enviar por essa pessoa.',
    'Pedido de cedência de espaço — Conecta Diáspora, 4 de janeiro de 2027',
    'Exmos. Senhores,',
    'Pela ligação do TechPark CV à inovação e ao empreendedorismo, gostaríamos de realizar o encontro nas vossas instalações e de contar convosco como entidade parceira. Vimos solicitar:',
    ['A cedência do auditório (cerca de 80 lugares) no dia 4 de janeiro de 2027, das 08h00 às 17h30, incluindo montagem;',
     'A utilização do equipamento de som, microfones, projeção e acesso à internet;',
     'Se possível, um espaço adjacente para os grupos de trabalho da tarde e para o atendimento das entidades convidadas.'],
    'Caso a cedência não seja possível, agradecemos que nos indiquem as condições de aluguer e a disponibilidade em datas próximas.'),

  ...carta('2. Câmara Municipal da Praia', 'Exmo. Senhor Presidente da Câmara Municipal da Praia (com cópia ao Pelouro da Juventude)',
    'Imprimir, assinar e entregar no protocolo da Câmara, pedindo carimbo de entrada numa cópia. Enviar também por e-mail.',
    'Pedido de apoio — Conecta Diáspora, 4 de janeiro de 2027',
    'Exmo. Senhor Presidente,',
    'Sendo a Praia a cidade que acolhe o encontro, gostaríamos de contar com a Câmara Municipal como parceira institucional. Vimos solicitar:',
    ['Um apoio financeiro para a realização do evento, cujo orçamento total está estimado em 115 500 CVE (ver anexo), ou, em alternativa, a cobertura de uma rubrica específica, como o lanche dos participantes (40 000 CVE);',
     'A divulgação do encontro nos canais de comunicação do Município e junto das associações juvenis;',
     'A presença de um representante da Câmara na sessão de abertura, às 09h30;',
     'Caso o espaço previsto não se confirme, o apoio na cedência de um espaço municipal para cerca de 80 pessoas.']),

  ...carta('3. Pró Empresa', 'Pró Empresa — Instituto de Apoio e Promoção Empresarial',
    'É a entidade mais importante para o conteúdo do evento. Pedir também nomes de empreendedores jovens que a Pró Empresa apoiou: são bons oradores para o painel.',
    'Convite para participação — Conecta Diáspora, 4 de janeiro de 2027',
    'Exmos. Senhores,',
    'Muitos dos jovens que esperamos receber querem criar um negócio em Cabo Verde, mas não conhecem os apoios existentes. Gostaríamos por isso de convidar a Pró Empresa a:',
    ['Apresentar os seus programas de apoio na sessão com entidades, das 11h15 às 12h30 (cerca de 15 minutos por entidade, seguidos de perguntas);',
     'Fazer atendimento breve aos participantes, das 15h15 às 16h15;',
     'Indicar um ou dois jovens empreendedores apoiados pela Pró Empresa para partilharem o seu percurso no painel da manhã.']),

  ...carta('4. Pró Garante', 'Pró Garante — Sociedade de Garantia Mútua',
    'Pode ser enviada junto com a da Pró Capital se tiverem o mesmo contacto.',
    'Convite para participação — Conecta Diáspora, 4 de janeiro de 2027',
    'Exmos. Senhores,',
    'O acesso ao crédito é uma das principais dúvidas dos jovens que querem investir em Cabo Verde. Gostaríamos por isso de convidar a Pró Garante a:',
    ['Apresentar as garantias e condições de acesso ao crédito na sessão com entidades, das 11h15 às 12h30;',
     'Fazer atendimento breve aos participantes, das 15h15 às 16h15.']),

  ...carta('5. Pró Capital', 'Pró Capital — Sociedade de Capital de Risco',
    'Pode ser enviada junto com a da Pró Garante se tiverem o mesmo contacto.',
    'Convite para participação — Conecta Diáspora, 4 de janeiro de 2027',
    'Exmos. Senhores,',
    'Vários jovens da diáspora procuram formas de investir ou de financiar projetos em Cabo Verde. Gostaríamos por isso de convidar a Pró Capital a:',
    ['Apresentar as modalidades de investimento e de capital de risco na sessão com entidades, das 11h15 às 12h30;',
     'Fazer atendimento breve aos participantes, das 15h15 às 16h15.']),

  ...carta('6. Casa do Cidadão', 'Casa do Cidadão — Praia',
    'Entregar também em mão numa loja da Casa do Cidadão e pedir o contacto da direção.',
    'Convite para participação — Conecta Diáspora, 4 de janeiro de 2027',
    'Exmos. Senhores,',
    'Uma das perguntas mais frequentes dos jovens é por onde começar para formalizar uma empresa. Gostaríamos por isso de convidar a Casa do Cidadão a:',
    ['Explicar os passos para criar uma empresa na sessão com entidades, das 11h15 às 12h30;',
     'Fazer atendimento breve aos participantes, das 15h15 às 16h15, para esclarecer dúvidas concretas.']),

  ...carta('7. Associações da diáspora, embaixadas e consulados', '[Nome da associação / embaixada / consulado]',
    'Carta-modelo: trocar o destinatário e enviar a todas as associações e representações que conseguirmos (Portugal, EUA, França, Países Baixos, Luxemburgo…). Pode ir por e-mail, Facebook ou WhatsApp.',
    'Pedido de divulgação — Conecta Diáspora, 4 de janeiro de 2027',
    'Caros amigos,',
    'Muitos jovens da vossa comunidade estarão em Cabo Verde nesta época. Gostaríamos de contar convosco para:',
    ['Divulgar o encontro e o formulário de inscrição (gratuita) junto da vossa comunidade;',
     'Indicar-nos jovens com experiências de regresso ou de investimento em Cabo Verde que possam partilhar o seu percurso no painel;',
     'Se alguém da vossa direção estiver em Cabo Verde nessa data, será muito bem-vindo ao encontro.'],
    'Link de inscrição: [a acrescentar quando o formulário estiver pronto].'),

  ...carta('8. Empresas — patrocínio', '[Nome da empresa] — Departamento de Marketing / Comunicação',
    'Carta-modelo para bancos, operadoras de telemóvel, marcas de bebidas, etc. Enviar a 3–4 empresas ao mesmo tempo para aumentar as hipóteses.',
    'Proposta de patrocínio — Conecta Diáspora, 4 de janeiro de 2027',
    'Exmos. Senhores,',
    'O encontro junta, num só dia, jovens profissionais e empreendedores de Cabo Verde e da diáspora, um público com que a vossa marca pode criar ligação. Propomos que a vossa empresa seja patrocinadora através de:',
    ['O lanche e a água para 80 participantes (valor estimado: 40 000 CVE), em dinheiro ou em produto; ou',
     'Outro apoio à vossa escolha, como impressões, credenciais ou registo fotográfico.'],
    'Em troca, a marca terá destaque como patrocinador: logótipo no cartaz e nos materiais, presença nas publicações nas redes sociais, menção na abertura e possibilidade de colocar material promocional no espaço.'),

  h1('Acompanhamento'),
  p('Preencher à medida que as cartas são enviadas.'),
  table([2300, 1300, 1200, 1500, 2726], ['Entidade', 'Enviado por', 'Data', 'Ligação (3–4 dias)', 'Resposta / próximo passo'], [
    ['TechPark CV', '', '', '', ''], ['Câmara Municipal da Praia', '', '', '', ''], ['Pró Empresa', '', '', '', ''],
    ['Pró Garante', '', '', '', ''], ['Pró Capital', '', '', '', ''], ['Casa do Cidadão', '', '', '', ''],
    ['Associação: ', '', '', '', ''], ['Associação: ', '', '', '', ''], ['Embaixada/consulado: ', '', '', '', ''],
    ['Empresa: ', '', '', '', ''], ['Empresa: ', '', '', '', ''], ['Empresa: ', '', '', '', ''],
  ]),
];

const doc = new Document({
  styles: { default: { document: { run: { font: 'Calibri', size: 22 } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', run: { font: 'Calibri', size: 48, bold: true, color: BLUE }, paragraph: { spacing: { before: 0, after: 60 }, keepNext: true } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', run: { font: 'Calibri', size: 30, bold: true, color: BLUE }, paragraph: { spacing: { before: 0, after: 160 }, keepNext: true, outlineLevel: 0 } },
    ] },
  numbering: { config: [{ reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] }] },
  sections: [{ properties: { page: { margin: { top: 1200, bottom: 1200, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [
      new TextRun({ text: 'Conecta Diáspora · Cartas de pedido de apoio · ', color: GREY, size: 18 }), new TextRun({ children: [PageNumber.CURRENT], color: GREY, size: 18 })] })] }) },
    children }],
});
Packer.toBuffer(doc).then(buf => fs.writeFileSync(process.argv[2], buf));
