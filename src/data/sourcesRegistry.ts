// =========================================================================
// REGISTRO OFICIAL DE FONTES E BASE DE CONHECIMENTO DO KODA
// Conforme 07-BASE-DE-CONHECIMENTO.md (§2 e §4)
// Todo o conteúdo do Koda é original e da Coditec, baseado em fontes oficiais.
// =========================================================================

export interface OfficialSource {
  id: string;
  title: string;
  organization: string;
  url: string;
  license: string;
  tier: 'A' | 'B' | 'C'; // A = Norma/Lei/Oficial; B = Referencial Educacional; C = Apoio
  scope: 'letramento-digital' | 'programacao-do-zero' | 'geral';
  description: string;
}

export const OFFICIAL_SOURCES: OfficialSource[] = [
  // -----------------------------------------------------------------------
  // REFERENCIAIS CURRICULARES (EIXOS PEDAGÓGICOS GERAIS)
  // -----------------------------------------------------------------------
  {
    id: 'bncc-computacao',
    title: 'Normas sobre Computação na Educação Básica (BNCC Computação)',
    organization: 'Conselho Nacional de Educação (Parecer CNE/CEB 2/2022 + Resolução CNE/CEB 1/2022)',
    url: 'http://portal.mec.gov.br/cne',
    license: 'Domínio Público / Documento Oficial',
    tier: 'A',
    scope: 'geral',
    description: 'Define os 3 eixos centrais do Koda: Pensamento Computacional, Mundo Digital e Cultura Digital.',
  },
  {
    id: 'sbc-diretrizes',
    title: 'Diretrizes de Ensino de Computação na Educação Básica',
    organization: 'Sociedade Brasileira de Computação (SBC)',
    url: 'https://www.sbc.org.br/educacao/diretrizes',
    license: 'Uso Educacional',
    tier: 'B',
    scope: 'geral',
    description: 'Calibração pedagógica das habilidades e profundidade conceitual por faixa etária.',
  },
  {
    id: 'digcomp-2-2',
    title: 'DigComp 2.2: The Digital Competence Framework for Citizens',
    organization: 'Comissão Europeia',
    url: 'https://joint-research-centre.ec.europa.eu/digcomp_en',
    license: 'Open Access / CC BY 4.0',
    tier: 'B',
    scope: 'letramento-digital',
    description: 'Referencial internacional de competências digitais: informação, comunicação, segurança e resolução de problemas.',
  },

  // -----------------------------------------------------------------------
  // TRILHA 1: LETRAMENTO DIGITAL (MUNDO DIGITAL & CULTURA DIGITAL)
  // -----------------------------------------------------------------------
  {
    id: 'cert-cartilha',
    title: 'Cartilha de Segurança para Internet',
    organization: 'CERT.br / NIC.br / CGI.br',
    url: 'https://cartilha.cert.br/',
    license: 'CC BY-NC-ND 4.0 (Consulta factual com redação 100% original)',
    tier: 'A',
    scope: 'letramento-digital',
    description: 'Fonte oficial sobre golpes digitais, senhas fortes, proteção no WhatsApp e higiene digital.',
  },
  {
    id: 'bcb-seguranca-pix',
    title: 'Diretrizes de Segurança do Pix e Prevenção a Fraudes',
    organization: 'Banco Central do Brasil (BCB)',
    url: 'https://www.bcb.gov.br/estabilidadefinanceira/pix',
    license: 'Domínio Público / Oficial',
    tier: 'A',
    scope: 'letramento-digital',
    description: 'Instruções oficiais sobre funcionamento das chaves Pix, mecanismos especiais de devolução e golpes de engenharia social.',
  },
  {
    id: 'lgpd-anpd',
    title: 'Lei Geral de Proteção de Dados (Lei 13.709/2018) e Guias Orientativos',
    organization: 'Autoridade Nacional de Proteção de Dados (ANPD)',
    url: 'https://www.gov.br/anpd/pt-br',
    license: 'Legislação Federal / Domínio Público',
    tier: 'A',
    scope: 'letramento-digital',
    description: 'Base jurídica para os conceitos de dados pessoais, consentimento, privacidade e direitos do cidadão digital.',
  },
  {
    id: 'marco-civil-internet',
    title: 'Marco Civil da Internet (Lei 12.965/2014)',
    organization: 'Governo Federal do Brasil',
    url: 'http://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm',
    license: 'Legislação Federal',
    tier: 'A',
    scope: 'letramento-digital',
    description: 'Princípios de liberdade de expressão, neutralidade de rede e privacidade nas telecomunicações.',
  },
  {
    id: 'unesco-ia-educacao',
    title: 'Orientações sobre Inteligência Artificial Generativa na Educação',
    organization: 'UNESCO',
    url: 'https://www.unesco.org/pt/artificial-intelligence',
    license: 'CC BY-SA 3.0 IGO',
    tier: 'A',
    scope: 'letramento-digital',
    description: 'Critérios éticos, identificação de alucinações, viés algorítmico e uso consciente de IA.',
  },

  // -----------------------------------------------------------------------
  // TRILHA 2: PROGRAMAÇÃO DO ZERO (PENSAMENTO COMPUTACIONAL)
  // -----------------------------------------------------------------------
  {
    id: 'mdn-javascript',
    title: 'MDN Web Docs — JavaScript Language Reference',
    organization: 'Mozilla Developer Network',
    url: 'https://developer.mozilla.org/pt-BR/docs/Web/JavaScript',
    license: 'CC BY-SA 2.5 (Consulta factual de sintaxe com redação didática própria)',
    tier: 'B',
    scope: 'programacao-do-zero',
    description: 'Especificação canônica de tipos, operadores, estruturas condicionais, laços, arrays e objetos em JavaScript.',
  },
  {
    id: 'ecmascript-spec',
    title: 'ECMA-262 Language Specification',
    organization: 'Ecma International',
    url: 'https://tc39.es/ecma262/',
    license: 'Padrão Técnico Internacional',
    tier: 'A',
    scope: 'programacao-do-zero',
    description: 'Padrão oficial da semântica da linguagem JavaScript para verificação estrita de comportamentos e tipos.',
  },
  {
    id: 'cs-unplugged',
    title: 'Computação Desplugada (Computer Science Unplugged)',
    organization: 'Universidade de Canterbury / Tradução Oficial Brasileira',
    url: 'https://www.csunplugged.org/pt-br/',
    license: 'CC BY-NC-SA 4.0',
    tier: 'B',
    scope: 'programacao-do-zero',
    description: 'Metodologias pedagógicas para ensinar algoritmos, decomposição e lógica sem sintaxe de código.',
  },
];

export const NOTICE_ORIGINAL_CONTENT =
  'Todo o conteúdo do Koda é 100% original, concebido e redigido pela equipe Coditec com base em fatos e referenciais oficiais rigorosamente auditados. Nenhuma linha de texto é adaptada ou gerada por IA em tempo de execução.';
