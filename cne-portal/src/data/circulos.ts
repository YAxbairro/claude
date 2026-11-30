import type { Circulo, Concelho } from "./tipos";

/**
 * Círculos eleitorais e concelhos.
 * A distribuição de mandatos é DEMONSTRATIVA e deve ser confirmada pela CNE.
 */
export const circulos: Circulo[] = [
  { id: "santo-antao", nome: "Santo Antão", ambito: "nacional", mandatos: 7 },
  { id: "sao-vicente", nome: "São Vicente", ambito: "nacional", mandatos: 11 },
  { id: "sao-nicolau", nome: "São Nicolau", ambito: "nacional", mandatos: 2 },
  { id: "sal", nome: "Sal", ambito: "nacional", mandatos: 4 },
  { id: "boa-vista", nome: "Boa Vista", ambito: "nacional", mandatos: 2 },
  { id: "maio", nome: "Maio", ambito: "nacional", mandatos: 2 },
  { id: "santiago-norte", nome: "Santiago Norte", ambito: "nacional", mandatos: 13 },
  { id: "santiago-sul", nome: "Santiago Sul", ambito: "nacional", mandatos: 18 },
  { id: "fogo", nome: "Fogo", ambito: "nacional", mandatos: 5 },
  { id: "brava", nome: "Brava", ambito: "nacional", mandatos: 2 },
  { id: "africa", nome: "África", ambito: "estrangeiro", mandatos: 2 },
  { id: "americas", nome: "Américas", ambito: "estrangeiro", mandatos: 2 },
  { id: "europa", nome: "Europa e Resto do Mundo", ambito: "estrangeiro", mandatos: 2 },
];

export const concelhos: Concelho[] = [
  { id: "ribeira-grande", nome: "Ribeira Grande", ilha: "Santo Antão", circuloId: "santo-antao" },
  { id: "paul", nome: "Paul", ilha: "Santo Antão", circuloId: "santo-antao" },
  { id: "porto-novo", nome: "Porto Novo", ilha: "Santo Antão", circuloId: "santo-antao" },
  { id: "sao-vicente", nome: "São Vicente", ilha: "São Vicente", circuloId: "sao-vicente" },
  { id: "ribeira-brava", nome: "Ribeira Brava", ilha: "São Nicolau", circuloId: "sao-nicolau" },
  { id: "tarrafal-sao-nicolau", nome: "Tarrafal de São Nicolau", ilha: "São Nicolau", circuloId: "sao-nicolau" },
  { id: "sal", nome: "Sal", ilha: "Sal", circuloId: "sal" },
  { id: "boa-vista", nome: "Boa Vista", ilha: "Boa Vista", circuloId: "boa-vista" },
  { id: "maio", nome: "Maio", ilha: "Maio", circuloId: "maio" },
  { id: "tarrafal", nome: "Tarrafal", ilha: "Santiago", circuloId: "santiago-norte" },
  { id: "santa-catarina", nome: "Santa Catarina", ilha: "Santiago", circuloId: "santiago-norte" },
  { id: "sao-salvador-do-mundo", nome: "São Salvador do Mundo", ilha: "Santiago", circuloId: "santiago-norte" },
  { id: "sao-lourenco-dos-orgaos", nome: "São Lourenço dos Órgãos", ilha: "Santiago", circuloId: "santiago-norte" },
  { id: "santa-cruz", nome: "Santa Cruz", ilha: "Santiago", circuloId: "santiago-norte" },
  { id: "sao-miguel", nome: "São Miguel", ilha: "Santiago", circuloId: "santiago-norte" },
  { id: "praia", nome: "Praia", ilha: "Santiago", circuloId: "santiago-sul" },
  { id: "ribeira-grande-de-santiago", nome: "Ribeira Grande de Santiago", ilha: "Santiago", circuloId: "santiago-sul" },
  { id: "sao-domingos", nome: "São Domingos", ilha: "Santiago", circuloId: "santiago-sul" },
  { id: "sao-filipe", nome: "São Filipe", ilha: "Fogo", circuloId: "fogo" },
  { id: "mosteiros", nome: "Mosteiros", ilha: "Fogo", circuloId: "fogo" },
  { id: "santa-catarina-do-fogo", nome: "Santa Catarina do Fogo", ilha: "Fogo", circuloId: "fogo" },
  { id: "brava", nome: "Brava", ilha: "Brava", circuloId: "brava" },
];

/** Nome do círculo (ou concelho, nas autárquicas). */
export function nomeCirculo(id: string, unidade: "circulo" | "concelho" = "circulo"): string {
  if (unidade === "concelho") return concelhos.find((c) => c.id === id)?.nome ?? id;
  return circulos.find((c) => c.id === id)?.nome ?? id;
}
