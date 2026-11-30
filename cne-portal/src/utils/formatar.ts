/**
 * Formatação determinística (igual no servidor e no navegador),
 * segundo as convenções usadas em Cabo Verde: espaço como separador de milhares
 * e vírgula decimal.
 */

const meses = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];
const mesesCurtos = ["jan.", "fev.", "mar.", "abr.", "maio", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];
const diasSemana = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

function partes(iso: string) {
  const [a, m, d] = iso.slice(0, 10).split("-").map(Number);
  return { a, m, d };
}

/** 22 de novembro de 2026 */
export function dataLonga(iso: string): string {
  const { a, m, d } = partes(iso);
  return `${d} de ${meses[m - 1]} de ${a}`;
}

/** 22 nov. 2026 */
export function dataCurta(iso: string): string {
  const { a, m, d } = partes(iso);
  return `${d} ${mesesCurtos[m - 1]} ${a}`;
}

/** domingo */
export function diaSemana(iso: string): string {
  const { a, m, d } = partes(iso);
  return diasSemana[new Date(Date.UTC(a, m - 1, d)).getUTCDay()];
}

export function nomeMes(m: number): string {
  return meses[m - 1];
}

/** Intervalo de datas: «8 a 22 de setembro de 2026». */
export function intervaloDatas(inicio: string, fim?: string): string {
  if (!fim || fim === inicio) return dataLonga(inicio);
  const i = partes(inicio);
  const f = partes(fim);
  if (i.a === f.a && i.m === f.m) return `${i.d} a ${f.d} de ${meses[f.m - 1]} de ${f.a}`;
  if (i.a === f.a) return `${i.d} de ${meses[i.m - 1]} a ${f.d} de ${meses[f.m - 1]} de ${f.a}`;
  return `${dataLonga(inicio)} a ${dataLonga(fim)}`;
}

/** 23 de novembro de 2026, às 08:30 */
export function dataHora(iso: string): string {
  const hora = iso.slice(11, 16);
  return `${dataLonga(iso)}, às ${hora}`;
}

const ESPACO = " "; // espaço inquebrável

/** 128 900 */
export function numero(n: number): string {
  const s = Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ESPACO);
  return n < 0 ? `−${s}` : s;
}

/** 45,23 % */
export function percentagem(valor: number, total: number, casas = 2): string {
  if (!total) return "—";
  return `${((valor / total) * 100).toFixed(casas).replace(".", ",")}${ESPACO}%`;
}

/** Valor numérico de percentagem (para CSV e gráficos). */
export function percentagemValor(valor: number, total: number, casas = 2): number {
  if (!total) return 0;
  return Number(((valor / total) * 100).toFixed(casas));
}

export function tamanhoFicheiro(bytes: number): string {
  if (bytes < 1024) return `${bytes}${ESPACO}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace(".", ",")}${ESPACO}KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")}${ESPACO}MB`;
}

/** Normaliza texto para pesquisa: minúsculas e sem acentos. */
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** Plural simples: «1 documento», «3 documentos». */
export function contar(n: number, singular: string, plural: string): string {
  return `${numero(n)} ${n === 1 ? singular : plural}`;
}
