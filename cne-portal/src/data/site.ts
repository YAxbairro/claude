/**
 * Configuração institucional do portal.
 * Todos os campos marcados como `null` aguardam conteúdo oficial da CNE.
 */
export const site = {
  nome: "Comissão Nacional de Eleições",
  sigla: "CNE",
  pais: "Cabo Verde",

  /**
   * Logótipo oficial. Quando o ficheiro for fornecido, coloque-o em /public
   * e indique aqui o caminho, por exemplo: { src: "/logotipo-cne.svg", largura: 160, altura: 48 }.
   */
  logotipo: null as null | { src: string; largura: number; altura: number },

  /**
   * Endereço do serviço oficial de consulta eleitoral (local de voto por eleitor).
   * A configurar pela CNE. Enquanto for `null`, o portal apresenta um espaço reservado.
   */
  servicoConsultaEleitoral: null as null | { url: string; nome: string },

  /** Contactos oficiais — a inserir pela CNE. Não preencher com dados inventados. */
  contactos: {
    morada: null as string | null,
    telefone: null as string | null,
    email: null as string | null,
    horario: null as string | null,
  },

  /** Ligações institucionais — endereços a confirmar pela CNE. */
  ligacoesInstitucionais: [
    { rotulo: "Presidência da República", href: null as string | null },
    { rotulo: "Assembleia Nacional", href: null as string | null },
    { rotulo: "Tribunal Constitucional", href: null as string | null },
    { rotulo: "Governo de Cabo Verde", href: null as string | null },
  ],
};

export const navegacaoPrincipal = [
  { rotulo: "Eleições", href: "/eleicoes/" },
  { rotulo: "Resultados", href: "/resultados/" },
  { rotulo: "Legislação e Documentos", href: "/documentos/" },
  { rotulo: "Notícias", href: "/noticias/" },
  { rotulo: "Sobre a CNE", href: "/sobre/" },
  { rotulo: "Contactos", href: "/contactos/" },
];
