// Catalogue of every narrated clip. Keys map to /assets/voice/<key>.mp3.
// The generator script records exactly this list; the game plays it and falls
// back to the browser's speech synthesis if a clip is missing.
import { ITEMS, NUMBER_WORDS } from './items.ts';
import { ISLANDS } from './islands.ts';
import { MECH_SAY } from './mechanics.ts';
import { PLACES } from './world.ts';
import { SYLLABLES, OPPOSITES, FEELINGS, EN_BIG, EN_COLORS, EN_NUM, EN_PETS, EN_PLURAL, EN_SHAPES, EN_SPELL, EN_WHERE, EN_YESNO, a_an } from './language.ts';

export const PRAISE = ['Muito bem!', 'Boa, Yuna!', 'Fantástico!', 'Isso mesmo!', 'És uma campeã!', 'Uau, que esperta!',
  'Excelente!', 'Conseguiste!', 'Incrível!', 'Que orgulho!', 'Perfeito!', 'Bravo!'];
export const ENCOURAGE = ['Quase! Tenta outra vez.', 'Hum, essa não é. Vamos tentar de novo?', 'Não faz mal, tu consegues!',
  'Olha com atenção e tenta outra vez.', 'Ups! Experimenta outra.', 'Estás quase lá!'];

export const UI_LINES: Record<string, string> = {
  welcome: 'Olá! Eu sou a Yuna, e esta é a minha gata, a Gata Tanha. Vamos explorar as ilhas?',
  welcomeBack: 'Olá outra vez! Que bom ver-te. Para onde vamos hoje?',
  chooseIsland: 'Escolhe uma ilha para visitar!',
  locked: 'Esta ilha ainda está a dormir. Primeiro, joga na ilha anterior!',
  choosePhase: 'Escolhe uma aventura: descobrir, praticar ou aventurar!',
  sail: 'Vamos navegar!',
  phaseDone: 'Fase completa! Ganhaste estrelas!',
  newIsland: 'Uma nova ilha acordou! Vamos lá?',
  howMany: 'Quantos são?',
  closeEyes: 'Fecha os olhos...',
  whatMissing: 'O que desapareceu?',
  watch: 'Olha com atenção!',
  yourTurn: 'Agora é a tua vez!',
  help: 'Vou ajudar-te um bocadinho.',
  sticker: 'Ganhaste um autocolante novo para o teu álbum!',
  album: 'Este é o teu álbum de descobertas.',
  meow: 'Miau!',
  lastOne: 'Só falta um!',
  great5: 'Já vamos a meio! Continua assim!',
};

export const PRAISE_TITO = ['Muito bem, minha neta!', 'Que cabecinha tão esperta!', 'É isso mesmo!', 'Fantástico! O avô está orgulhoso.'];
export const PRAISE_EN = ['Well done!', 'Great job!', 'Yes! That\'s right!', 'Awesome!', 'You did it!', 'Perfect!', 'Very good, Yuna!', 'Fantastic!'];
export const ENCOURAGE_EN = ['Oops! Try again!', 'Not that one. Listen again!', 'Almost! Try one more time!', 'You can do it!'];

/** Avô Tito (Portuguese guide) — lines of the world and the new exercises. */
export const TITO_LINES: Record<string, string> = {
  hello: 'Olá, Yuna! Eu sou o Avô Tito. As nuvens traquinas esconderam os nossos amigos em trinta e cinco ilhas. Vamos salvá-los?',
  back: 'Que bom que voltaste, Yuna! Os teus amigos estavam à tua espera.',
  walk: 'Toca no chão, e a Yuna vai até lá.',
  follow: 'Segue as patinhas brilhantes. Elas mostram o caminho!',
  boat: 'O teu barco está no cais. Salta lá para dentro!',
  sail: 'Vamos navegar! Mexe o comando para virar o barco.',
  land: 'Chegámos! Vamos explorar a ilha.',
  mission0: 'Tenho um desafio para ti! Vamos a isso?',
  mission3: 'Esta é a aventura da ilha! Queres jogar?',
  friendLocked: 'O nosso amigo está preso na bolha! Faz três missões para o salvar.',
  friendReady: 'Já conseguimos rebentar a bolha! Vamos salvar o nosso amigo!',
  friendFree: 'Hurra! Salvaste um amigo! Ele vai morar na tua ilha.',
  allDone: 'Uau! Completaste esta ilha inteira. Vamos navegar para a próxima?',
  huntNum: 'Caça aos números! Apanha os números pela ordem certa.',
  huntWord: 'Caça às letras! Apanha as letras para escrever a palavra...',
  huntWin: 'Apanhaste tudo! Que rápida!',
  coins: 'Apanha as moedas! Com elas podes comprar roupas na tua casa.',
  gift: 'Tens uma prenda à tua espera!',
  shop: 'Bem-vinda à loja! O que queres vestir hoje?',
  noCoins: 'Ainda não tens moedas que cheguem. Vamos ganhar mais!',
  bought: 'Que linda que estás!',
  home: 'Esta é a tua ilha. Todos os amigos que salvares vêm morar aqui.',
  pause: 'Já brincámos muito! Que tal fazer uma pausa, beber água e esticar as pernas?',
  gifted: 'Guardámos tudo o que já ganhaste. Toma, estas moedas são tuas!',
  end: 'Conseguiste! Salvaste todos os amigos. És a maior exploradora de todos os mares!',
  'done.0': 'Missão completa! Estás cada vez mais crescida.',
  'done.1': 'Boa! Mais uma missão feita!',
  'done.2': 'Fantástico! Ganhaste estrelas e moedas.',
};
/** Polly only speaks English. */
export const POLLY_LINES: Record<string, string> = {
  hello: 'Hello, Yuna! I\'m Polly! Let\'s speak English!', ready: 'Are you ready? Let\'s play!', hunt: 'Treasure hunt! Listen, and run to the right picture!', win: 'Hooray! You found them all!', yes: 'Yes!', no: 'No!',
};
export const POLLY_HUNT = ['gato', 'cao', 'vaca', 'porco', 'pato', 'cavalo', 'coelho', 'peixe', 'elefante', 'maca', 'banana', 'morango', 'pao', 'bolo', 'leite', 'carro', 'autocarro', 'comboio', 'aviao', 'barco', 'sol', 'lua', 'estrela', 'flor', 'arvore', 'livro', 'bola', 'chapeu', 'cadeira', 'cama'];

/** Which voice records a line. */
export const voiceOf = (key: string): 'yuna' | 'tito' | 'polly' | 'friend' => {
  const p = key.split('.')[0];
  if (p === 'f') return 'friend';
  if (p === 't' || p === 'tp') return 'tito';
  if (p === 'en' || p[0] === 'p' && p.length === 2) return 'polly';
  if (p === 'i') return TITO_MECHS.has(key.split('.')[1]) ? 'tito' : 'yuna';
  if (['isl', 's', 'r', 'g'].includes(p)) return Number(key.split('.')[1]) >= 20 ? 'tito' : 'yuna';
  if (p === 'num' && Number(key.split('.')[1]) > 10) return 'tito';
  return 'yuna';
};
const TITO_MECHS = new Set<string>(['addup', 'takeaway', 'numline', 'coins', 'clock', 'syllables', 'rhyme', 'spell', 'fill', 'read', 'opposites', 'feelings', 'order', 'coding']);

export function allLines(): Record<string, string> {
  const L: Record<string, string> = {};
  for (const [k, v] of Object.entries(UI_LINES)) L['ui.' + k] = v;
  PRAISE.forEach((t, i) => (L['p.' + i] = t));
  ENCOURAGE.forEach((t, i) => (L['e.' + i] = t));
  for (const [m, list] of Object.entries(MECH_SAY)) list.forEach((t, i) => (L[`i.${m}.${i}`] = t));
  for (let n = 1; n <= 10; n++) L['num.' + n] = NUMBER_WORDS[n].replace(/^./, (c) => c.toUpperCase()) + '!';
  for (const it of Object.values(ITEMS)) {
    if (/^n1[1-9]$|^n20$/.test(it.id)) continue; // spoken as 't.num.N'
    L['n.' + it.id] = it.name;
    L['c.' + it.id] = it.clue;
    if (it.en) L['en.' + it.id] = it.en.replace(/^./, (c) => c.toUpperCase()) + '!';
  }
  for (const isl of ISLANDS) {
    L['isl.' + isl.id] = isl.name;
    L['s.' + isl.id] = isl.story;
    L['r.' + isl.id] = `Parabéns! Completaste a ${isl.name} e ganhaste ${isl.reward}!`;
    for (const g of isl.groups) L[`g.${isl.id}.${g.id}`] = g.label.replace(/^./, (c) => c.toUpperCase());
  }
  // ── Avô Tito
  for (const [k, v] of Object.entries(TITO_LINES)) L['t.' + k] = v;
  PRAISE_TITO.forEach((t, i) => (L['tp.' + i] = t));
  for (let n = 1; n <= 20; n++) L['t.num.' + n] = NUMBER_WORDS[n].replace(/^./, (c) => c.toUpperCase()) + '!';
  for (let hh = 1; hh <= 12; hh++) { const w = hh === 1 ? 'uma hora' : hh === 2 ? 'duas horas' : NUMBER_WORDS[hh] + ' horas'; L['t.h.' + hh] = (hh === 1 ? 'É ' : 'São ') + w + '!'; if (hh < 12) L['t.hh.' + hh] = (hh === 1 ? 'É uma' : 'São ' + (hh === 2 ? 'duas' : NUMBER_WORDS[hh])) + ' e meia!'; }
  for (const id of new Set([...Object.keys(SYLLABLES), 'estrela', 'papagaio'])) if (ITEMS[id]) L['t.' + id] = ITEMS[id].word.replace(/^./, (c) => c.toUpperCase()) + '.';
  for (const o of OPPOSITES) { L[`t.o.${o.id}.a`] = cap(o.a) + '.'; L[`t.o.${o.id}.b`] = cap(o.b) + '.'; }
  for (const f of FEELINGS) { L['t.f.' + f.id] = cap(f.pt) + '.'; L['t.fc.' + f.id] = f.clue; }
  // ── Polly
  for (const [k, v] of Object.entries(POLLY_LINES)) L['pl.' + k] = v;
  PRAISE_EN.forEach((t, i) => (L['pp.' + i] = t));
  ENCOURAGE_EN.forEach((t, i) => (L['pr.' + i] = t));
  for (const it of Object.values(ITEMS)) if (it.en) L['pf.' + it.id] = `Find the ${it.en}!`;
  for (const id of EN_YESNO) { const w = ITEMS[id].en!; L['pq.' + id] = `Is this ${/^(bread|milk)$/.test(w) ? w : a_an(w)}?`; L['pt.' + id] = `It's ${/^(bread|milk)$/.test(w) ? w : /^(sun|moon)$/.test(w) ? 'the ' + w : a_an(w)}!`; }
  for (const c of Object.keys(EN_COLORS)) for (const s of Object.keys(EN_SHAPES)) L[`pc.${c}.${s}`] = `Touch the ${EN_COLORS[c]} ${EN_SHAPES[s]}!`;
  for (const [id, w] of Object.entries(EN_PLURAL)) L['ph.' + id] = `How many ${w}?`;
  for (let n = 1; n <= 20; n++) L['pn.' + n] = cap(EN_NUM[n]) + '!';
  for (const w of EN_WHERE) for (const a of EN_PETS) L[`pw.${w.id}.${a}`] = `The ${ITEMS[a].en} is ${w.text} the ${w.id === 'under' ? 'table' : 'box'}.`;
  for (const id of EN_BIG) for (const s of ['big', 'small']) L[`pb.${s}.${id}`] = `Touch the ${s} ${ITEMS[id].en}!`;
  for (const f of FEELINGS) L['pe.' + f.id] = `Who is ${f.en}?`;
  for (const [w] of EN_SPELL.flat()) L['ps.' + w] = `Let's spell: ${w}!`;
  for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') L['pa.' + c] = c + '.';
  // ── Rescued friends say thank you
  PLACES.forEach((p, i) => { const the = p.friend.what; L['f.' + i] = `Obrigado, Yuna! Eu sou ${the.startsWith('a ') ? 'a' : 'o'} ${p.friend.name}, ${the}!`.replace('Obrigado', the.startsWith('a ') ? 'Obrigada' : 'Obrigado'); });
  return L;
}
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
