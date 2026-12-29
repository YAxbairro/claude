// Language material for the new exercises (European Portuguese + English).

/** Words split in syllables, for clapping. */
export const SYLLABLES: Record<string, string> = {
  maca: 'ma-çã', banana: 'ba-na-na', uvas: 'u-vas', 'laranja-fruta': 'la-ran-ja', melancia: 'me-lan-ci-a', ananas: 'a-na-nás', manga: 'man-ga', papaia: 'pa-pai-a', morango: 'mo-ran-go', pera: 'pe-ra', coco: 'co-co', cenoura: 'ce-nou-ra', tomate: 'to-ma-te', milho: 'mi-lho', abobora: 'a-bó-bo-ra',
  gato: 'ga-to', cao: 'cão', vaca: 'va-ca', porco: 'por-co', galinha: 'ga-li-nha', ovelha: 'o-ve-lha', cavalo: 'ca-va-lo', pato: 'pa-to', cabra: 'ca-bra', coelho: 'co-e-lho', burro: 'bur-ro', pintainho: 'pin-tai-nho', elefante: 'e-le-fan-te',
  mao: 'mão', pe: 'pé', olho: 'o-lho', orelha: 'o-re-lha', nariz: 'na-riz', boca: 'bo-ca', dente: 'den-te', bola: 'bo-la', cama: 'ca-ma', colher: 'co-lher', panela: 'pa-ne-la', prato: 'pra-to', sabao: 'sa-bão', cadeira: 'ca-dei-ra', sofa: 'so-fá', toalha: 'to-a-lha', chavena: 'chá-ve-na',
  concha: 'con-cha', balde: 'bal-de', caranguejo: 'ca-ran-gue-jo', gaivota: 'gai-vo-ta', peixe: 'pei-xe', polvo: 'pol-vo', golfinho: 'gol-fi-nho', baleia: 'ba-lei-a', tartaruga: 'tar-ta-ru-ga', tubarao: 'tu-ba-rão', perola: 'pé-ro-la',
  carro: 'car-ro', autocarro: 'au-to-car-ro', comboio: 'com-boi-o', bicicleta: 'bi-ci-cle-ta', aviao: 'a-vi-ão', helicoptero: 'he-li-cóp-te-ro', mota: 'mo-ta', trator: 'tra-tor', foguetao: 'fo-gue-tão',
  pao: 'pão', ovo: 'o-vo', arroz: 'ar-roz', agua: 'á-gua', leite: 'lei-te', queijo: 'quei-jo', sopa: 'so-pa', cachupa: 'ca-chu-pa', bolo: 'bo-lo', sumo: 'su-mo', piano: 'pi-a-no', guitarra: 'gui-tar-ra', tambor: 'tam-bor', sino: 'si-no', trompete: 'trom-pe-te', flauta: 'flau-ta',
  sol: 'sol', nuvem: 'nu-vem', flor: 'flor', arvore: 'ár-vo-re', borboleta: 'bor-bo-le-ta', abelha: 'a-be-lha', joaninha: 'jo-a-ni-nha', caracol: 'ca-ra-col', girassol: 'gi-ras-sol', regador: 're-ga-dor', lua: 'lu-a', passaro: 'pás-sa-ro', capacete: 'ca-pa-ce-te', semaforo: 'se-má-fo-ro', chapeu: 'cha-péu',
  lapis: 'lá-pis', borracha: 'bor-ra-cha', caderno: 'ca-der-no', tesoura: 'te-sou-ra', mochila: 'mo-chi-la', livro: 'li-vro', pincel: 'pin-cel', ilha: 'i-lha', globo: 'glo-bo', estrela: 'es-tre-la', presente: 'pre-sen-te', coroa: 'co-ro-a', castelo: 'cas-te-lo',
};

/** Words to build letter by letter, easiest first. */
export const SPELL: string[][] = [
  ['sol', 'lua', 'ovo'],
  ['gato', 'pato', 'bola', 'vaca', 'bolo', 'sopa', 'coco', 'pera', 'sino', 'mota', 'ilha', 'cama', 'boca', 'sumo'],
  ['carro', 'peixe', 'livro', 'porco', 'burro', 'milho', 'manga', 'leite', 'prato', 'cabra', 'polvo', 'dente', 'balde'],
  ['banana', 'cavalo', 'tomate', 'panela', 'abelha', 'ovelha', 'queijo', 'girassol', 'castelo', 'estrela', 'galinha'],
];
/** Rhyming families (a target and its partner always end the same way). */
export const RHYMES: string[][] = [
  ['gato', 'pato', 'prato'], ['pao', 'mao', 'cao', 'aviao', 'sabao', 'tubarao', 'foguetao'], ['abelha', 'ovelha', 'orelha'], ['galinha', 'joaninha'],
  ['flor', 'tambor', 'trator', 'regador'], ['sol', 'caracol', 'girassol'], ['cenoura', 'tesoura'], ['pintainho', 'golfinho'], ['dente', 'presente'], ['mota', 'gaivota'],
];

/** Little stories told in order. */
export const STORIES: string[][] = [
  ['ovo', 'pintainho', 'galinha'], ['rebento', 'arvore', 'maca'], ['nuvem', 'gota', 'arco-iris'], ['vaca', 'leite', 'queijo'], ['cenoura', 'panela', 'sopa'],
  ['rebento', 'arvore', 'laranja-fruta', 'sumo'], ['regador', 'rebento', 'flor', 'abelha'], ['nuvem', 'gota', 'rebento', 'girassol'], ['vaca', 'leite', 'queijo', 'pizza'], ['galinha', 'ovo', 'panela', 'bolo'],
];

/** Pairs of opposites; `fx` tells the game how to draw each side. */
export type Opp = { id: string; a: string; b: string; en: [string, string]; A: OppArt; B: OppArt };
export type OppArt = { item: string; fx?: 'big' | 'small' | 'high' | 'low' | 'clean' | 'dirty' | 'dry' | 'wet' | 'one' | 'many' | 'front' | 'back' };
export const OPPOSITES: Opp[] = [
  { id: 'size', a: 'grande', b: 'pequeno', en: ['big', 'small'], A: { item: 'elefante', fx: 'big' }, B: { item: 'elefante', fx: 'small' } },
  { id: 'day', a: 'dia', b: 'noite', en: ['day', 'night'], A: { item: 'sol' }, B: { item: 'lua' } },
  { id: 'speed', a: 'rápido', b: 'lento', en: ['fast', 'slow'], A: { item: 'foguetao' }, B: { item: 'caracol' } },
  { id: 'height', a: 'em cima', b: 'em baixo', en: ['up', 'down'], A: { item: 'passaro', fx: 'high' }, B: { item: 'passaro', fx: 'low' } },
  { id: 'clean', a: 'limpo', b: 'sujo', en: ['clean', 'dirty'], A: { item: 'porco', fx: 'clean' }, B: { item: 'porco', fx: 'dirty' } },
  { id: 'wet', a: 'molhado', b: 'seco', en: ['wet', 'dry'], A: { item: 'cao', fx: 'wet' }, B: { item: 'cao', fx: 'dry' } },
  { id: 'many', a: 'muitos', b: 'poucos', en: ['many', 'few'], A: { item: 'baloes', fx: 'many' }, B: { item: 'baloes', fx: 'one' } },
  { id: 'temp', a: 'quente', b: 'frio', en: ['hot', 'cold'], A: { item: 'sopa' }, B: { item: 'agua' } },
];

export type Feeling = 'feliz' | 'triste' | 'zangado' | 'assustado' | 'surpreendido' | 'cansado';
export const FEELINGS: { id: Feeling; pt: string; en: string; clue: string }[] = [
  { id: 'feliz', pt: 'feliz', en: 'happy', clue: 'Recebeu um abraço da avó.' },
  { id: 'triste', pt: 'triste', en: 'sad', clue: 'Perdeu o seu ursinho.' },
  { id: 'zangado', pt: 'zangada', en: 'angry', clue: 'Alguém lhe tirou o brinquedo sem pedir.' },
  { id: 'assustado', pt: 'assustada', en: 'scared', clue: 'Ouviu um trovão muito forte.' },
  { id: 'surpreendido', pt: 'surpreendida', en: 'surprised', clue: 'Encontrou uma prenda à porta de casa.' },
  { id: 'cansado', pt: 'cansada', en: 'sleepy', clue: 'Brincou o dia todo e está na hora de dormir.' },
];

/** Words Polly spells in English. */
export const EN_SPELL: [string, string][][] = [
  [['cat', 'gato'], ['dog', 'cao'], ['sun', 'sol'], ['bus', 'autocarro'], ['cow', 'vaca'], ['pig', 'porco'], ['egg', 'ovo'], ['car', 'carro'], ['bee', 'abelha']],
  [['fish', 'peixe'], ['duck', 'pato'], ['ball', 'bola'], ['star', 'estrela'], ['moon', 'lua'], ['tree', 'arvore'], ['book', 'livro'], ['cake', 'bolo'], ['milk', 'leite'], ['boat', 'barco']],
  [['apple', 'maca'], ['horse', 'cavalo'], ['bread', 'pao'], ['train', 'comboio'], ['plane', 'aviao'], ['cloud', 'nuvem'], ['spoon', 'colher']],
];
export const EN_NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
/** Things Polly counts, with their plural. */
export const EN_PLURAL: Record<string, string> = { maca: 'apples', banana: 'bananas', gato: 'cats', cao: 'dogs', estrela: 'stars', bola: 'balls', flor: 'flowers', peixe: 'fish', pato: 'ducks', carro: 'cars', baloes: 'balloons', borboleta: 'butterflies' };
export const EN_COLORS: Record<string, string> = { vermelho: 'red', azul: 'blue', amarelo: 'yellow', verde: 'green', roxo: 'purple', laranja: 'orange', rosa: 'pink' };
export const EN_SHAPES: Record<string, string> = { circulo: 'circle', quadrado: 'square', triangulo: 'triangle', coracao: 'heart', 'estrela-forma': 'star' };
export const EN_WHERE = [{ id: 'in', text: 'in' }, { id: 'on', text: 'on' }, { id: 'under', text: 'under' }, { id: 'next', text: 'next to' }, { id: 'behind', text: 'behind' }] as const;
export const EN_PETS = ['gato', 'cao', 'pato'] as const;
export const EN_BIG = ['gato', 'cao', 'bola', 'peixe', 'maca', 'estrela', 'carro', 'arvore'] as const;
/** Items Polly asks yes/no questions about. */
export const EN_YESNO = ['gato', 'cao', 'vaca', 'porco', 'pato', 'cavalo', 'coelho', 'elefante', 'peixe', 'maca', 'banana', 'morango', 'pao', 'bolo', 'leite', 'carro', 'autocarro', 'comboio', 'aviao', 'barco', 'sol', 'lua', 'estrela', 'flor', 'arvore', 'livro', 'bola', 'cama', 'cadeira', 'chapeu'];
export const a_an = (w: string) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
