/**
 * DICIONÁRIO DEV & GLOSSÁRIO TECNOLÓGICO DO KODA
 * Coleção de termos técnicos e "palavras novas" desbloqueadas ao concluir lições.
 */

export interface DictionaryTerm {
  id: string;
  term: string;
  definition: string;
  category: 'Hardware & Sistemas' | 'Redes & Internet' | 'Segurança Digital' | 'Programação' | 'Computação em Nuvem' | 'Inteligência Artificial';
  lessonId?: string;
  lessonTitle?: string;
  unlockedAt?: string;
}

export const CANONICAL_DICTIONARY_TERMS: DictionaryTerm[] = [
  // Módulo 1: Primeiros Passos e Arquitetura
  {
    id: 'hardware',
    term: 'Hardware',
    definition: 'A parte física, eletrônica e tangível do computador ou smartphone (tela, processador, bateria, carcaça e botões).',
    category: 'Hardware & Sistemas',
    lessonId: 'ld-m1-l1',
    lessonTitle: 'Conhecendo o Aparelho: Hardware, Software e Energia',
  },
  {
    id: 'software',
    term: 'Software',
    definition: 'A camada lógica formada por instruções, programas e o Sistema Operacional que comanda o que o hardware deve fazer.',
    category: 'Hardware & Sistemas',
    lessonId: 'ld-m1-l1',
    lessonTitle: 'Conhecendo o Aparelho: Hardware, Software e Energia',
  },
  {
    id: 'sistema-operacional',
    term: 'Sistema Operacional (SO)',
    definition: 'O software básico (como Android ou iOS) que gerencia todo o hardware do dispositivo e serve de base para executar aplicativos.',
    category: 'Hardware & Sistemas',
    lessonId: 'ld-m1-l1',
    lessonTitle: 'Conhecendo o Aparelho: Hardware, Software e Energia',
  },
  {
    id: 'touchscreen-capacitivo',
    term: 'Touchscreen Capacitivo',
    definition: 'Tecnologia de tela que utiliza sensores eletrostáticos sensíveis à condutividade elétrica natural dos dedos humanos.',
    category: 'Hardware & Sistemas',
    lessonId: 'ld-m1-l2',
    lessonTitle: 'Telas Touchscreen e Interface Gráfica (GUI)',
  },
  {
    id: 'gui',
    term: 'GUI (Interface Gráfica de Usuário)',
    definition: 'Graphical User Interface: ambiente visual intuitivo com janelas, ícones e botões que substitui linhas de comando.',
    category: 'Hardware & Sistemas',
    lessonId: 'ld-m1-l2',
    lessonTitle: 'Telas Touchscreen e Interface Gráfica (GUI)',
  },
  {
    id: 'qwerty',
    term: 'Layout QWERTY',
    definition: 'Padrão mundial de organização das teclas em teclados virtuais e físicos, criado para distribuição ergonômica de digitação.',
    category: 'Hardware & Sistemas',
    lessonId: 'ld-m1-l3',
    lessonTitle: 'Entrada de Dados e o Teclado Virtual (QWERTY)',
  },
  {
    id: 'buffer-de-texto',
    term: 'Buffer de Texto',
    definition: 'Área temporária de memória de entrada onde os caracteres digitados ficam retidos antes de serem processados ou enviados.',
    category: 'Hardware & Sistemas',
    lessonId: 'ld-m1-l3',
    lessonTitle: 'Entrada de Dados e o Teclado Virtual (QWERTY)',
  },
  {
    id: 'wlan-wifi',
    term: 'Wi-Fi (WLAN)',
    definition: 'Wireless Local Area Network: conexão de rede local sem fio de alta velocidade vinculada a um roteador ou modem fixo.',
    category: 'Redes & Internet',
    lessonId: 'ld-m1-l4',
    lessonTitle: 'Redes e Conectividade: Wi-Fi (WLAN) vs Dados Móveis (4G/5G)',
  },
  {
    id: 'dados-moveis',
    term: 'Dados Móveis (4G/5G)',
    definition: 'Rede de dados celular de longa distância via antenas da operadora, tarifada em pacotes de Megabytes (MB) e Gigabytes (GB).',
    category: 'Redes & Internet',
    lessonId: 'ld-m1-l4',
    lessonTitle: 'Redes e Conectividade: Wi-Fi (WLAN) vs Dados Móveis (4G/5G)',
  },

  // Módulo 2 & 3: Identidade, Navegação e Busca
  {
    id: 'email-servidor',
    term: 'E-mail e Servidor de Correio',
    definition: 'Sistema assíncrono de troca de mensagens eletrônicas estruturado por usuário e domínio de hospedagem (usuario@dominio.com).',
    category: 'Redes & Internet',
    lessonId: 'ld-m2-l1',
    lessonTitle: 'O que é um E-mail (Correio Eletrônico)',
  },
  {
    id: 'browser-navegador',
    term: 'Browser (Navegador Web)',
    definition: 'Aplicativo cliente (Chrome, Safari, Firefox) que lê código HTML/CSS/JavaScript da internet e renderiza páginas visuais.',
    category: 'Redes & Internet',
    lessonId: 'ld-m3-l1',
    lessonTitle: 'O que é um Navegador (Browser)',
  },
  {
    id: 'url-endereco',
    term: 'URL (Uniform Resource Locator)',
    definition: 'Endereço global exclusivo que localiza exatamente um documento ou recurso na internet (ex: https://dominio.com/pagina).',
    category: 'Redes & Internet',
    lessonId: 'ld-m3-l2',
    lessonTitle: 'Barra de Endereço vs. Barra de Pesquisa',
  },

  // Módulo 6: Segurança Digital
  {
    id: 'phishing',
    term: 'Phishing',
    definition: 'Técnica fraudulenta de engenharia social onde golpistas simulam mensagens legítimas de bancos para roubar credenciais.',
    category: 'Segurança Digital',
    lessonId: 'ld-m6-l1',
    lessonTitle: 'Pescando Vítimas (O que é Phishing)',
  },
  {
    id: 'autenticacao-2fa',
    term: '2FA (Autenticação em Dois Fatores)',
    definition: 'Camada de defesa dupla que exige tanto a senha quanto uma verificação secundária temporal (código SMS, app autenticador).',
    category: 'Segurança Digital',
    lessonId: 'ld-m6-l3',
    lessonTitle: 'O Escudo de Ouro (Autenticação em 2 Etapas - 2FA)',
  },

  // Módulo 8: Armazenamento e Nuvem
  {
    id: 'memoria-ram',
    term: 'Memória RAM',
    definition: 'Random Access Memory: memória volátil e ultrarrápida usada pelo processador para manter programas ativos. Apaga ao desligar.',
    category: 'Hardware & Sistemas',
    lessonId: 'ld-m8-l1',
    lessonTitle: 'Arquitetura de Memória: RAM vs Armazenamento Flash (ROM)',
  },
  {
    id: 'memoria-flash-rom',
    term: 'Armazenamento Flash (ROM/SSD)',
    definition: 'Memória permanente e não-volátil onde fotos, arquivos baixados na pasta Downloads e o sistema operacional ficam gravados.',
    category: 'Hardware & Sistemas',
    lessonId: 'ld-m8-l1',
    lessonTitle: 'Arquitetura de Memória: RAM vs Armazenamento Flash (ROM)',
  },
  {
    id: 'cloud-computing',
    term: 'Computação em Nuvem (Cloud)',
    definition: 'Rede global de servidores físicos hospedados em Data Centers que oferecem armazenamento e sincronização acessíveis pela internet.',
    category: 'Computação em Nuvem',
    lessonId: 'ld-m8-l3',
    lessonTitle: 'Computação em Nuvem (Cloud Computing) e Sincronização',
  },
  {
    id: 'cliente-servidor',
    term: 'Modelo Cliente-Servidor',
    definition: 'Arquitetura computacional onde o seu smartphone (cliente) faz requisições e um computador central (servidor) processa e devolve dados.',
    category: 'Computação em Nuvem',
    lessonId: 'ld-m8-l3',
    lessonTitle: 'Computação em Nuvem (Cloud Computing) e Sincronização',
  },

  // Módulo 10: Inteligência Artificial
  {
    id: 'inteligencia-artificial',
    term: 'Inteligência Artificial (IA)',
    definition: 'Ramo da ciência da computação que utiliza redes neurais e modelos estatísticos para processar linguagem natural e prever padrões.',
    category: 'Inteligência Artificial',
    lessonId: 'ld-m10-l1',
    lessonTitle: 'O Que é Inteligência Artificial (IA)?',
  },
  {
    id: 'prompt',
    term: 'Prompt (Comando de IA)',
    definition: 'Instrução textual ou contexto formulado pelo usuário para orientar um modelo de inteligência artificial a produzir um resultado específico.',
    category: 'Inteligência Artificial',
    lessonId: 'ld-m10-l2',
    lessonTitle: 'Como Falar com a IA (Prompts)',
  },
  {
    id: 'alucinacao-ia',
    term: 'Alucinação de IA',
    definition: 'Fenômeno onde um modelo gerador produz com segurança informações factualmente incorretas ou inventadas com base em associações estatísticas.',
    category: 'Inteligência Artificial',
    lessonId: 'ld-m10-l3',
    lessonTitle: 'Alucinações (Quando a IA Inventa Coisas)',
  },

  // Trilha de Programação
  {
    id: 'variavel',
    term: 'Variável',
    definition: 'Espaço rotulado na memória do computador para armazenar um valor que pode ser lido e alterado durante a execução do programa.',
    category: 'Programação',
    lessonId: 'c4-m1-l1',
    lessonTitle: 'Caixas com Nome: Declarando Variáveis',
  },
  {
    id: 'funcao',
    term: 'Função (Function)',
    definition: 'Bloco encapsulado de código com instruções específicas que pode ser invocado e reutilizado em diferentes partes do programa.',
    category: 'Programação',
    lessonId: 'c4-m2-l1',
    lessonTitle: 'Fábrica de Instruções: Criando Funções',
  },
  {
    id: 'algoritmo',
    term: 'Algoritmo',
    definition: 'Sequência lógica, finita e não ambígua de passos e instruções criada para solucionar um determinado problema computacional.',
    category: 'Programação',
    lessonId: 'c4-m1-l2',
    lessonTitle: 'Pensamento Algorítmico',
  },
  {
    id: 'condicional-if-else',
    term: 'Condicional (If / Else)',
    definition: 'Estrutura de decisão lógica que executa um trecho de código apenas se uma determinada condição for avaliada como verdadeira.',
    category: 'Programação',
    lessonId: 'c4-m3-l1',
    lessonTitle: 'Tomada de Decisão: Condicionais',
  },
  {
    id: 'loop-repeticao',
    term: 'Loop (Laço de Repetição)',
    definition: 'Instrução de controle (como for e while) que executa repetidamente um bloco de código até que uma condição de parada seja atingida.',
    category: 'Programação',
    lessonId: 'c4-m3-l2',
    lessonTitle: 'Automação com Loops',
  },
  {
    id: 'array-vetor',
    term: 'Array (Vetor / Lista)',
    definition: 'Estrutura ordenada que agrupa múltiplos elementos de dados indexados sequencialmente a partir da posição zero [0].',
    category: 'Programação',
    lessonId: 'c4-m4-l1',
    lessonTitle: 'Coleções de Dados com Arrays',
  },
];

/**
 * Retorna todos os termos de glossário associados a uma lição específica.
 */
export function getDictionaryTermsForLesson(lessonId: string, lessonTitle?: string, keyTakeaway?: string): DictionaryTerm[] {
  const directMatches = CANONICAL_DICTIONARY_TERMS.filter((t) => t.lessonId === lessonId);
  if (directMatches.length > 0) {
    return directMatches;
  }

  // Fallback inteligente caso a lição não tenha termos catalogados manualmente
  const cleanTitle = (lessonTitle || '').replace(/^Módulo\s*\d+:\s*/i, '').trim();
  const firstWord = cleanTitle.split(' ')[0] || 'Conceito';
  return [
    {
      id: `term-${lessonId}`,
      term: cleanTitle.length > 25 ? firstWord : cleanTitle,
      definition: keyTakeaway || 'Conceito fundamental de tecnologia aprendido nas lições práticas do Koda.',
      category: 'Hardware & Sistemas',
      lessonId,
      lessonTitle: cleanTitle,
    },
  ];
}

/**
 * Filtra termos do dicionário por palavra-chave (termo, definição, categoria ou lição).
 */
export function searchDictionaryTerms(
  query: string,
  terms: readonly DictionaryTerm[] = CANONICAL_DICTIONARY_TERMS
): DictionaryTerm[] {
  const normalized = (query || '').trim().toLowerCase();
  if (!normalized) return [...terms];

  return terms.filter(
    (item) =>
      item.term.toLowerCase().includes(normalized) ||
      item.definition.toLowerCase().includes(normalized) ||
      item.category.toLowerCase().includes(normalized) ||
      (item.lessonTitle || '').toLowerCase().includes(normalized)
  );
}
