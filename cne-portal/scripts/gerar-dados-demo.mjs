#!/usr/bin/env node
/**
 * Gera os dados DEMONSTRATIVOS do protótipo:
 *  - src/data/resultados.json        (resultados eleitorais fictícios)
 *  - src/data/locais-votacao.json    (locais de votação fictícios)
 *  - public/documentos-demo/*.pdf    (ficheiros PDF de exemplo)
 *
 * O gerador usa uma semente fixa: executar novamente produz os mesmos valores.
 * Uso: npm run gerar-dados
 */
import { writeFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");

function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20261130);
const entre = (a, b) => a + (b - a) * rnd();

/* ------------------------------------------------------------------ */
/* Resultados                                                          */
/* ------------------------------------------------------------------ */

const inscritosCirculo = {
  "santo-antao": 33400, "sao-vicente": 62100, "sao-nicolau": 10600, sal: 28300,
  "boa-vista": 12700, maio: 6900, "santiago-norte": 82500, "santiago-sul": 128900,
  fogo: 27200, brava: 5300, africa: 24100, americas: 18300, europa: 52400,
};
const estrangeiro = new Set(["africa", "americas", "europa"]);

const inscritosConcelho = {
  "ribeira-grande": 14200, paul: 5600, "porto-novo": 13600, "sao-vicente": 62100,
  "ribeira-brava": 6300, "tarrafal-sao-nicolau": 4300, sal: 28300, "boa-vista": 12700,
  maio: 6900, tarrafal: 13100, "santa-catarina": 31200, "sao-salvador-do-mundo": 6600,
  "sao-lourenco-dos-orgaos": 5400, "santa-cruz": 17300, "sao-miguel": 8900, praia: 113400,
  "ribeira-grande-de-santiago": 6400, "sao-domingos": 9100, "sao-filipe": 16200,
  mosteiros: 6500, "santa-catarina-do-fogo": 4500, brava: 5300,
};

function gerarCirculo(id, inscritosBase, pesos, opcoes) {
  const fora = estrangeiro.has(id);
  const inscritos = Math.round(inscritosBase * opcoes.fatorInscritos);
  const participacao = fora ? entre(0.18, 0.32) : entre(opcoes.partMin, opcoes.partMax);
  const votantes = Math.round(inscritos * participacao);
  const brancos = Math.round(votantes * entre(0.008, 0.02));
  const nulos = Math.round(votantes * entre(0.012, 0.026));
  const validos = votantes - brancos - nulos;

  const brutos = Object.entries(pesos).map(([cand, p]) => [cand, Math.max(0.005, p * entre(0.7, 1.3))]);
  const soma = brutos.reduce((s, [, v]) => s + v, 0);
  const votos = {};
  let atribuidos = 0;
  brutos.forEach(([cand, v], i) => {
    const n = i === brutos.length - 1 ? validos - atribuidos : Math.round((v / soma) * validos);
    votos[cand] = n;
    atribuidos += n;
  });

  const mesasTotal = Math.max(2, Math.round(inscritos / (fora ? 520 : 430)));
  let mesasApuradas = mesasTotal;
  if (opcoes.provisorio) {
    if (fora) mesasApuradas = Math.round(mesasTotal * entre(0.72, 0.92));
    else if (rnd() < 0.35) mesasApuradas = mesasTotal - Math.ceil(entre(1, 4));
  }
  return { circuloId: id, inscritos, votantes, brancos, nulos, votos, mesasApuradas, mesasTotal };
}

function gerarEleicao(cfg) {
  const base = cfg.unidade === "concelho" ? inscritosConcelho : inscritosCirculo;
  return {
    eleicaoId: cfg.eleicaoId,
    estado: cfg.estado,
    atualizadoEm: cfg.atualizadoEm,
    documentoOficialId: cfg.documentoOficialId,
    baseCalculo: "votos-validos",
    unidade: cfg.unidade,
    circulos: Object.entries(base).map(([id, n]) => gerarCirculo(id, n, cfg.pesos, cfg)),
  };
}

const resultados = [
  gerarEleicao({
    eleicaoId: "presidenciais-2026", estado: "provisorio", atualizadoEm: "2026-11-23T08:30",
    documentoOficialId: null, unidade: "circulo", provisorio: true,
    fatorInscritos: 1.04, partMin: 0.42, partMax: 0.55,
    pesos: { alfa: 0.44, beta: 0.38, gama: 0.18 },
  }),
  gerarEleicao({
    eleicaoId: "legislativas-2026", estado: "oficial", atualizadoEm: "2026-05-05T17:00",
    documentoOficialId: "doc-mapa-leg-2026", unidade: "circulo",
    fatorInscritos: 1.03, partMin: 0.55, partMax: 0.68,
    pesos: { pea: 0.41, meb: 0.39, ueg: 0.12, aed: 0.08 },
  }),
  gerarEleicao({
    eleicaoId: "autarquicas-2024", estado: "oficial", atualizadoEm: "2024-12-17T16:00",
    documentoOficialId: "doc-mapa-aut-2024", unidade: "concelho",
    fatorInscritos: 1.0, partMin: 0.5, partMax: 0.66,
    pesos: { pea: 0.4, meb: 0.38, ueg: 0.1, gce: 0.12 },
  }),
  gerarEleicao({
    eleicaoId: "presidenciais-2021", estado: "oficial", atualizadoEm: "2021-10-29T15:00",
    documentoOficialId: "doc-mapa-pres-2021", unidade: "circulo",
    fatorInscritos: 0.95, partMin: 0.45, partMax: 0.56,
    pesos: { alfa: 0.48, delta: 0.4, epsilon: 0.07, zeta: 0.05 },
  }),
  gerarEleicao({
    eleicaoId: "legislativas-2021", estado: "oficial", atualizadoEm: "2021-05-04T16:30",
    documentoOficialId: null, unidade: "circulo",
    fatorInscritos: 0.94, partMin: 0.54, partMax: 0.66,
    pesos: { pea: 0.43, meb: 0.37, ueg: 0.1, aed: 0.04, ece: 0.06 },
  }),
];

writeFileSync(join(raiz, "src/data/resultados.json"), JSON.stringify(resultados, null, 2) + "\n");

/* ------------------------------------------------------------------ */
/* Locais de votação                                                   */
/* ------------------------------------------------------------------ */

const localidades = {
  "ribeira-grande": ["Povoação", "Ponta do Sol", "Coculi", "Chã de Igreja"],
  paul: ["Pombas", "Eito", "Cabo da Ribeira"],
  "porto-novo": ["Porto Novo", "Ribeira das Patas", "Lajedos", "Tarrafal de Monte Trigo"],
  "sao-vicente": ["Mindelo", "São Pedro", "Calhau", "Salamansa"],
  "ribeira-brava": ["Ribeira Brava", "Preguiça", "Juncalinho", "Fajã de Baixo"],
  "tarrafal-sao-nicolau": ["Tarrafal", "Praia Branca", "Ribeira da Prata"],
  sal: ["Espargos", "Santa Maria", "Palmeira", "Pedra de Lume"],
  "boa-vista": ["Sal Rei", "Rabil", "Fundo das Figueiras", "João Galego"],
  maio: ["Porto Inglês", "Calheta", "Morro", "Pedro Vaz"],
  tarrafal: ["Tarrafal", "Chão Bom"],
  "santa-catarina": ["Assomada", "Ribeira da Barca", "Achada Falcão", "Boa Entrada"],
  "sao-salvador-do-mundo": ["Picos", "Achada Igreja"],
  "sao-lourenco-dos-orgaos": ["João Teves", "Levada"],
  "santa-cruz": ["Pedra Badejo", "Achada Fazenda"],
  "sao-miguel": ["Calheta de São Miguel", "Veneza"],
  praia: ["Plateau", "Achada Santo António", "Palmarejo", "Fazenda", "Várzea"],
  "ribeira-grande-de-santiago": ["Cidade Velha", "Salineiro", "Calabaceira"],
  "sao-domingos": ["Várzea da Igreja", "Rui Vaz", "Praia Baixo"],
  "sao-filipe": ["São Filipe", "Patim"],
  mosteiros: ["Mosteiros", "Relva"],
  "santa-catarina-do-fogo": ["Cova Figueira", "Chã das Caldeiras"],
  brava: ["Nova Sintra", "Furna", "Fajã d'Água"],
};

const slug = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const tiposLocal = ["Escola Básica", "Escola Secundária", "Polivalente", "Centro Comunitário"];
const locaisVotacao = [];
for (const [concelhoId, nomes] of Object.entries(localidades)) {
  let mesa = 1;
  for (const nome of nomes) {
    const n = rnd() < 0.4 ? 2 : 1;
    const locais = [];
    for (let i = 0; i < n; i++) {
      const tipo = tiposLocal[Math.floor(rnd() * tiposLocal.length)];
      const semMesas = rnd() < 0.15;
      const nMesas = 1 + Math.floor(rnd() * 4);
      const mesas = semMesas ? [] : Array.from({ length: nMesas }, () => `Mesa ${String(mesa++).padStart(3, "0")}`);
      const r = rnd();
      locais.push({
        id: `${concelhoId}-${slug(nome)}-${i + 1}`,
        nome: `${tipo} de ${nome}${n > 1 ? ` (polo ${i + 1})` : ""}`,
        morada: `${nome} (morada demonstrativa)`,
        mesas,
        acessivel: r < 0.55 ? true : r < 0.8 ? false : null,
      });
    }
    locaisVotacao.push({ id: `${concelhoId}--${slug(nome)}`, nome, concelhoId, locais });
  }
}

writeFileSync(join(raiz, "src/data/locais-votacao.json"), JSON.stringify(locaisVotacao, null, 2) + "\n");

/* ------------------------------------------------------------------ */
/* PDFs de exemplo                                                     */
/* ------------------------------------------------------------------ */

function pdf(linhas) {
  const esc = (s) => s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  let y = 780;
  const conteudo = linhas
    .map(([txt, tam]) => {
      const out = `BT /F1 ${tam} Tf 56 ${y} Td (${esc(txt)}) Tj ET`;
      y -= tam + 12;
      return out;
    })
    .join("\n");
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${Buffer.byteLength(conteudo, "latin1")} >>\nstream\n${conteudo}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
  ];
  let corpo = "%PDF-1.4\n";
  const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(Buffer.byteLength(corpo, "latin1"));
    corpo += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = Buffer.byteLength(corpo, "latin1");
  corpo += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  corpo += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  corpo += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(corpo, "latin1");
}

const pdfs = {
  "calendario-autarquicas-2028.pdf": "Calendário eleitoral — Autárquicas 2028",
  "calendario-presidenciais-2026.pdf": "Calendário eleitoral — Presidenciais 2026",
  "manual-membros-mesa-2026.pdf": "Manual dos membros das mesas de voto",
  "mapa-resultados-legislativas-2026.pdf": "Mapa de resultados — Legislativas 2026",
  "guia-do-eleitor.pdf": "Guia do eleitor",
};
const dir = join(raiz, "public/documentos-demo");
mkdirSync(dir, { recursive: true });
for (const [nome, titulo] of Object.entries(pdfs)) {
  const caminho = join(dir, nome);
  writeFileSync(
    caminho,
    pdf([
      ["PROTÓTIPO — DOCUMENTO DEMONSTRATIVO", 16],
      [titulo, 13],
      ["Este ficheiro foi gerado apenas para testar o protótipo do portal.", 11],
      ["Não é uma publicação da Comissão Nacional de Eleições.", 11],
      ["O conteúdo oficial será inserido pela CNE.", 11],
    ]),
  );
  console.log(`${nome}: ${statSync(caminho).size} bytes`);
}
console.log("Dados demonstrativos gerados.");
