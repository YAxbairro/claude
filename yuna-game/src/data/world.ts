// The 3D side of every island: look, friend waiting to be rescued, props.
import type { Biome } from '../w3/terrain.ts';

export type Friend = { kind: string; name: string; what: string; en: string };
export type Place = { biome: Biome; land: string; friend: Friend; pond?: boolean; extra?: 'flowers' | 'mushrooms' | 'houses' | 'pines' | 'rocks' | 'lamps' };
const f = (kind: string, name: string, what: string, en: string): Friend => ({ kind, name, what, en });

export const PLACES: Place[] = [
  { biome: 'tropical', land: 'cores', friend: f('camaleao', 'Pinta', 'a camaleoa', 'chameleon'), extra: 'flowers' },
  { biome: 'flower', land: 'formas', friend: f('ourico', 'Bico', 'o ouriço', 'hedgehog'), pond: true },
  { biome: 'tropical', land: 'numeros', friend: f('macaco', 'Kiko', 'o macaco', 'monkey') },
  { biome: 'flower', land: 'letras', friend: f('coruja', 'Lili', 'a coruja', 'owl'), extra: 'mushrooms' },
  { biome: 'tropical', land: 'quinta', friend: f('vaca', 'Mimosa', 'a vaquinha', 'cow'), pond: true, extra: 'flowers' },
  { biome: 'jungle', land: 'pomar', friend: f('porco', 'Pompom', 'o porquinho', 'pig') },
  { biome: 'tropical', land: 'corpo', friend: f('coelho', 'Salti', 'o coelhinho', 'rabbit'), extra: 'lamps' },
  { biome: 'town', land: 'casinha', friend: f('cao', 'Bobi', 'o cãozinho', 'puppy'), extra: 'houses' },
  { biome: 'tropical', land: 'praia', friend: f('caranguejo', 'Tico', 'o caranguejo', 'crab'), extra: 'rocks' },
  { biome: 'tropical', land: 'coral', friend: f('polvo', 'Oito', 'o polvo', 'octopus'), pond: true, extra: 'rocks' },
  { biome: 'snow', land: 'viagens', friend: f('pinguim', 'Pingo', 'o pinguim', 'penguin'), extra: 'pines' },
  { biome: 'town', land: 'sabores', friend: f('rato', 'Migalha', 'o ratinho cozinheiro', 'mouse'), extra: 'houses' },
  { biome: 'autumn', land: 'musica', friend: f('passaro', 'Fá', 'o passarinho', 'bird'), extra: 'mushrooms' },
  { biome: 'flower', land: 'jardim', friend: f('abelha', 'Zuzu', 'a abelha', 'bee'), extra: 'flowers' },
  { biome: 'town', land: 'cuidado', friend: f('zebra', 'Faixa', 'a zebra', 'zebra'), extra: 'lamps' },
  { biome: 'candy', land: 'nuvens', friend: f('unicornio', 'Nuvem', 'a unicórnia', 'unicorn'), extra: 'flowers' },
  { biome: 'tropical', land: 'hello', friend: f('raposa', 'Foxy', 'a raposa', 'fox'), extra: 'lamps' },
  { biome: 'autumn', land: 'tracos', friend: f('gatinho', 'Risco', 'o gatinho', 'kitten'), pond: true },
  { biome: 'moon', land: 'estrelas', friend: f('alien', 'Zog', 'o extraterrestre', 'alien'), extra: 'rocks' },
  { biome: 'flower', land: 'amizade', friend: f('leao', 'Rei', 'o leãozinho', 'lion'), extra: 'flowers' },
  { biome: 'tropical', land: 'somas', friend: f('sapo', 'Somar', 'o sapo', 'frog'), pond: true },
  { biome: 'savana', land: 'silabas', friend: f('elefante', 'Tum-Tum', 'o elefante', 'elephant') },
  { biome: 'snow', land: 'contrarios', friend: f('panda', 'Pipoca', 'a panda', 'panda'), extra: 'pines' },
  { biome: 'flower', land: 'emocoes', friend: f('urso', 'Abraço', 'o urso', 'bear'), extra: 'lamps' },
  { biome: 'candy', land: 'rainbow', friend: f('flamingo', 'Rosie', 'a flamingo', 'flamingo'), pond: true, extra: 'flowers' },
  { biome: 'jungle', land: 'palavras', friend: f('koala', 'Lua', 'a coala', 'koala'), extra: 'mushrooms' },
  { biome: 'town', land: 'mercado', friend: f('esquilo', 'Noz', 'o esquilo', 'squirrel'), extra: 'houses' },
  { biome: 'savana', land: 'animais', friend: f('girafa', 'Gigi', 'a girafa', 'giraffe'), pond: true, extra: 'rocks' },
  { biome: 'moon', land: 'codigo', friend: f('robo', 'Bip', 'o robô', 'robot'), extra: 'lamps' },
  { biome: 'autumn', land: 'relogio', friend: f('galo', 'Tic-Tac', 'o galo', 'rooster'), extra: 'pines' },
  { biome: 'town', land: 'cidade', friend: f('corgi', 'Queenie', 'a corgi', 'dog'), extra: 'lamps' },
  { biome: 'jungle', land: 'dino', friend: f('dino', 'Rex', 'o dinossauro', 'dinosaur'), pond: true, extra: 'rocks' },
  { biome: 'autumn', land: 'detetives', friend: f('guaxinim', 'Sherlock', 'o guaxinim', 'raccoon'), extra: 'pines' },
  { biome: 'lava', land: 'vulcao', friend: f('dragao', 'Faísca', 'o dragão', 'dragon'), extra: 'rocks' },
  { biome: 'tropical', land: 'tesouro', friend: f('foca', 'Bia', 'a foca pirata', 'seal'), pond: true, extra: 'rocks' },
];
export const HOME: Place = { biome: 'flower', land: 'casa', friend: f('avo', 'Avô Tito', 'a tartaruga', 'turtle'), extra: 'flowers', pond: true };

export type Wear = { id: string; slot: 'hat' | 'back' | 'dress' | 'sail'; name: string; price: number; color?: string };
export const SHOP: Wear[] = [
  { id: 'flor', slot: 'hat', name: 'Flor', price: 10 }, { id: 'laco', slot: 'hat', name: 'Laço', price: 15 }, { id: 'festa', slot: 'hat', name: 'Chapéu de festa', price: 20 },
  { id: 'gatinho', slot: 'hat', name: 'Orelhas de gato', price: 30 }, { id: 'pirata', slot: 'hat', name: 'Pirata', price: 45 }, { id: 'coroa', slot: 'hat', name: 'Coroa', price: 70 }, { id: 'unicornio', slot: 'hat', name: 'Unicórnio', price: 90 },
  { id: 'mochila', slot: 'back', name: 'Capa', price: 35 }, { id: 'asas', slot: 'back', name: 'Asas de fada', price: 80 }, { id: 'balao', slot: 'back', name: 'Balão', price: 25 },
  { id: 'rosa', slot: 'dress', name: 'Jardineira rosa', price: 20, color: '#ff5fa0' }, { id: 'azul', slot: 'dress', name: 'Jardineira azul', price: 20, color: '#2f86e8' }, { id: 'verde', slot: 'dress', name: 'Jardineira verde', price: 20, color: '#35ad4f' }, { id: 'vermelho', slot: 'dress', name: 'Jardineira vermelha', price: 20, color: '#e8343e' }, { id: 'dourado', slot: 'dress', name: 'Jardineira dourada', price: 120, color: '#f2ab14' },
  { id: 'vrosa', slot: 'sail', name: 'Vela rosa', price: 25, color: '#ff8fbd' }, { id: 'varco', slot: 'sail', name: 'Vela arco-íris', price: 60, color: 'rainbow' }, { id: 'vazul', slot: 'sail', name: 'Vela azul', price: 25, color: '#6fb8ff' },
];
