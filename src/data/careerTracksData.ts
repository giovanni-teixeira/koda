// =========================================================================
// CAREER TRACKS DATA: As 4 Trilhas Completas de Aprendizado Contínuo
// 100% Offline-First • Estrutura Didática do Básico ao Nível Infinito
// =========================================================================
import { Course, Module, Lesson, CareerPath } from './coursesData';

export const FOUR_CAREER_TRACKS: Course[] = [
  {
    "id": "track-fullstack",
    "title": "Trilha Completa: Full-Stack Developer",
    "shortTitle": "Full-Stack Dev",
    "sizeMB": 22,
    "color": "#6366F1",
    "secondaryColor": "#4F46E5",
    "iconName": "Layers",
    "focus": "Front-End com React, Back-End com Node.js, SQL e Arquitetura Completa",
    "finalMission": "Construir uma aplicação Full-Stack conectando SPA moderna a um servidor Express com banco de dados.",
    "modules": [
      {
        "id": "fs-m1",
        "title": "Unidade 1: Fundamentos da Web & HTML5 Semântico",
        "description": "Aprenda a estruturar páginas semânticas, acessíveis e compatíveis com dispositivos móveis.",
        "order": 1,
        "lessons": [
          {
            "id": "fs-m1-l1",
            "title": "A Anatomia do Documento HTML5",
            "duration": "5 min",
            "xp": 20,
            "type": "concept",
            "description": "Entenda a árvore DOM, doctype e a separação entre conteúdo e estilo.",
            "theoryCard": {
              "title": "O Esqueleto da Web",
              "explanation": "Todo documento HTML começa com <!DOCTYPE html>, seguido por <html>, <head> (metadados e fontes) e <body> (o conteúdo visível).",
              "keyTakeaway": "O HTML define o significado e a estrutura do conteúdo, não o seu design."
            },
            "exercises": [
              {
                "id": "fs-ex-1",
                "type": "code_slot",
                "title": "Declarando o Título Principal",
                "instruction": "Preencha a tag correta para criar o cabeçalho principal da página:",
                "hints": {
                  "concept": "Tags de cabeçalho vão de h1 a h6.",
                  "example": "<h1>Meu Projeto</h1>",
                  "detailed": "A tag h1 representa o título de maior importância da página."
                },
                "codeSlotData": {
                  "prompt": "Complete a abertura e fechamento da tag:",
                  "beforeSlot": "<",
                  "afterSlot": ">PathLearn Dev</h1>",
                  "expectedAnswer": "h1",
                  "placeholder": "tag"
                }
              }
            ],
            "options": [
              {
                "id": "o1",
                "text": "Entendi, tags semânticas estruturam o documento!",
                "isCorrect": true,
                "explanation": "Perfeito!"
              }
            ],
            "content": "Entenda a árvore DOM, doctype e a separação entre conteúdo e estilo."
          },
          {
            "id": "fs-m1-l2",
            "title": "Tags de Seção: nav, main e footer",
            "duration": "6 min",
            "xp": 25,
            "type": "interactive",
            "description": "Substitua divs genéricas por elementos com significado estrutural.",
            "theoryCard": {
              "title": "Semântica Profissional",
              "explanation": "Tags semânticas como <nav>, <main> e <footer> ajudam leitores de tela e motores de busca a entender a página.",
              "keyTakeaway": "Evite o 'div soup': use tags semânticas sempre que houver significado específico."
            },
            "exercises": [
              {
                "id": "fs-ex-2",
                "type": "multiple_choice",
                "title": "Tag de Navegação",
                "instruction": "Qual tag deve envolver a lista de links principais do menu?",
                "hints": {
                  "concept": "Tag dedicada a blocos de navegação.",
                  "example": "<nav><a href='/'>Home</a></nav>",
                  "detailed": "A tag correta é <nav>."
                },
                "options": [
                  {
                    "id": "o1",
                    "text": "<nav>",
                    "isCorrect": true,
                    "explanation": "Correto! nav representa a área de navegação."
                  },
                  {
                    "id": "o2",
                    "text": "<div>",
                    "isCorrect": false,
                    "explanation": "div é genérica e não informa significado."
                  },
                  {
                    "id": "o3",
                    "text": "<span>",
                    "isCorrect": false,
                    "explanation": "span é para pequenos trechos inline."
                  }
                ]
              }
            ],
            "options": [
              {
                "id": "o1",
                "text": "Avançar para o próximo conceito",
                "isCorrect": true,
                "explanation": "Muito bem!"
              }
            ],
            "content": "Substitua divs genéricas por elementos com significado estrutural."
          },
          {
            "id": "fs-m1-l3",
            "title": "Desafio: Formulários & Inputs Validados",
            "duration": "8 min",
            "xp": 35,
            "type": "boss_mission",
            "description": "Crie formulários que validam e-mails e campos obrigatórios nativamente.",
            "theoryCard": {
              "title": "Validação Nativa do Navegador",
              "explanation": "Atributos como type='email' e required impedem o envio de formulários vazios sem precisar de bibliotecas pesadas.",
              "keyTakeaway": "Validações de frontend melhoram a UX instantaneamente."
            },
            "exercises": [
              {
                "id": "fs-ex-3",
                "type": "token_reordering",
                "title": "Montando o Input de E-mail",
                "instruction": "Ordene os tokens para criar um input de e-mail obrigatório:",
                "hints": {
                  "concept": "Ordem padrão: tag, atributo de tipo e validação.",
                  "example": "<input type=\"email\" required />",
                  "detailed": "Ordene os tokens na sequência correta."
                },
                "tokenData": {
                  "prompt": "Monte o campo:",
                  "targetTokens": [
                    "<input",
                    "type=\"email\"",
                    "required",
                    "/>"
                  ],
                  "availableTokens": [
                    "required",
                    "<input",
                    "type=\"email\"",
                    "/>",
                    "<form>"
                  ]
                }
              }
            ],
            "options": [
              {
                "id": "o1",
                "text": "Concluir Unidade 1!",
                "isCorrect": true,
                "explanation": "Parabéns, você dominou o HTML5!"
              }
            ],
            "content": "Crie formulários que validam e-mails e campos obrigatórios nativamente."
          }
        ]
      },
      {
        "id": "fs-m2",
        "title": "Unidade 2: Estilização Moderna com CSS3 & Flexbox",
        "description": "Domine o Box Model, alinhamentos bidimensionais com Flexbox e variáveis CSS.",
        "order": 2,
        "lessons": [
          {
            "id": "fs-m2-l1",
            "title": "O Poder do Display: Flex",
            "duration": "6 min",
            "xp": 25,
            "type": "concept",
            "description": "Alinhe elementos em linha e coluna com justify-content e align-items.",
            "theoryCard": {
              "title": "Eixos do Flexbox",
              "explanation": "O eixo principal (main axis) é controlado por justify-content. O eixo transversal (cross axis) é controlado por align-items.",
              "keyTakeaway": "display: flex transforma os filhos diretos em flex items responsivos."
            },
            "exercises": [
              {
                "id": "fs-ex-4",
                "type": "code_slot",
                "title": "Centralização no Eixo Principal",
                "instruction": "Preencha o valor que centraliza itens horizontalmente no Flexbox:",
                "hints": {
                  "concept": "A propriedade justify-content aceita center, space-between, flex-start, etc.",
                  "example": "justify-content: center;",
                  "detailed": "Digite 'center'."
                },
                "codeSlotData": {
                  "prompt": "Complete a regra CSS:",
                  "beforeSlot": ".container { display: flex; justify-content: ",
                  "afterSlot": "; }",
                  "expectedAnswer": "center",
                  "placeholder": "valor"
                }
              }
            ],
            "options": [
              {
                "id": "o1",
                "text": "Entendi, alinhamento flexível dominado!",
                "isCorrect": true,
                "explanation": "Excelente!"
              }
            ],
            "content": "Alinhe elementos em linha e coluna com justify-content e align-items."
          },
          {
            "id": "fs-m2-l2",
            "title": "Box Sizing: Border-Box",
            "duration": "6 min",
            "xp": 30,
            "type": "interactive",
            "description": "Descubra como o padding e as bordas afetam a largura real dos elementos.",
            "theoryCard": {
              "title": "O Cálculo da Largura",
              "explanation": "box-sizing: border-box faz com que o padding e a borda sejam incluídos na largura total do elemento, evitando quebras de layout.",
              "keyTakeaway": "Sempre declare * { box-sizing: border-box; } no início de projetos CSS."
            },
            "exercises": [
              {
                "id": "fs-ex-5",
                "type": "mental_compiler",
                "title": "Cálculo de Largura Visível",
                "instruction": "Se um card tem width: 300px, padding: 20px e box-sizing: border-box, qual é sua largura na tela?",
                "hints": {
                  "concept": "No modo border-box a largura declarada é a largura final na tela.",
                  "example": "width: 300px resulta em 300px exatos.",
                  "detailed": "A largura declarada permanece 300px."
                },
                "compilerData": {
                  "prompt": "Qual a largura visível?",
                  "codeSnippet": ".card {\n  box-sizing: border-box;\n  width: 300px;\n  padding: 20px;\n}",
                  "outputOptions": [
                    {
                      "id": "o1",
                      "text": "300px",
                      "isCorrect": true,
                      "explanation": "Correto! O padding fica embutido nos 300px."
                    },
                    {
                      "id": "o2",
                      "text": "340px",
                      "isCorrect": false,
                      "explanation": "340px aconteceria apenas no modelo legado content-box."
                    }
                  ]
                }
              }
            ],
            "options": [
              {
                "id": "o1",
                "text": "Prosseguir para JavaScript",
                "isCorrect": true,
                "explanation": "Ótimo!"
              }
            ],
            "content": "Descubra como o padding e as bordas afetam a largura real dos elementos."
          }
        ]
      },
      {
        "id": "fs-m3",
        "title": "Unidade 3: JavaScript Moderno (ES6+) & DOM",
        "description": "Controle o fluxo, manipule elementos HTML e ouça eventos do usuário.",
        "order": 3,
        "lessons": [
          {
            "id": "fs-m3-l1",
            "title": "Arrow Functions & Desestruturação",
            "duration": "7 min",
            "xp": 30,
            "type": "concept",
            "description": "Aprenda a sintaxe moderna do JavaScript para escrever código limpo.",
            "theoryCard": {
              "title": "Sintaxe Elegante",
              "explanation": "const somar = (a, b) => a + b; permite funções concisas e sem perda do escopo léxico.",
              "keyTakeaway": "Arrow functions são o padrão atual no React, Node.js e ecossistema web."
            },
            "exercises": [
              {
                "id": "fs-ex-6",
                "type": "code_slot",
                "title": "A Seta da Função",
                "instruction": "Preencha o operador seta que define a arrow function:",
                "hints": {
                  "concept": "O operador é formado pelo sinal de igual seguido de maior que.",
                  "example": "(x) => x * 2",
                  "detailed": "Digite '=>'."
                },
                "codeSlotData": {
                  "prompt": "Complete a arrow function:",
                  "beforeSlot": "const triplo = (n) ",
                  "afterSlot": " n * 3;",
                  "expectedAnswer": "=>",
                  "placeholder": "operador"
                }
              }
            ],
            "options": [
              {
                "id": "o1",
                "text": "Praticar manipulação do DOM",
                "isCorrect": true,
                "explanation": "Boa!"
              }
            ],
            "content": "Aprenda a sintaxe moderna do JavaScript para escrever código limpo."
          }
        ]
      },
      {
        "id": "fs-m4",
        "title": "Unidade 4: Back-End com Node.js & Express",
        "description": "Crie servidores HTTP rápidos, processe requisições e responda em JSON.",
        "order": 4,
        "lessons": [
          {
            "id": "fs-m4-l1",
            "title": "Primeira Rota no Express",
            "duration": "8 min",
            "xp": 35,
            "type": "concept",
            "description": "Entenda como o Express mapeia rotas HTTP para funções de controle.",
            "theoryCard": {
              "title": "Servidor HTTP",
              "explanation": "app.get('/api/status', (req, res) => res.json({ online: true })); cria um endpoint acessível por qualquer app.",
              "keyTakeaway": "O Express é o framework de backend em Node.js mais adotado no mundo."
            },
            "exercises": [
              {
                "id": "fs-ex-7",
                "type": "code_slot",
                "title": "Respondendo com JSON",
                "instruction": "Preencha o método de resposta para devolver dados JSON:",
                "hints": {
                  "concept": "res.json() envia a resposta serializada.",
                  "example": "res.json({ ok: true });",
                  "detailed": "Digite 'json'."
                },
                "codeSlotData": {
                  "prompt": "Complete o envio:",
                  "beforeSlot": "app.get('/api', (req, res) => { res.",
                  "afterSlot": "({ status: 200 }); });",
                  "expectedAnswer": "json",
                  "placeholder": "método"
                }
              }
            ],
            "options": [
              {
                "id": "o1",
                "text": "Entendi, backend dominado!",
                "isCorrect": true,
                "explanation": "Show!"
              }
            ],
            "content": "Entenda como o Express mapeia rotas HTTP para funções de controle."
          }
        ]
      }
    ]
  },
  {
    "id": "track-python",
    "title": "Trilha Completa: Python Developer",
    "shortTitle": "Python Dev",
    "sizeMB": 20,
    "color": "#3B82F6",
    "secondaryColor": "#2563EB",
    "iconName": "Terminal",
    "focus": "Sintaxe Pythonica, Algoritmos, POO, Automação e IA",
    "finalMission": "Criar um agente de automação em Python que processa dados e executa tarefas inteligentes.",
    "modules": [
      {
        "id": "py-m1",
        "title": "Unidade 1: O Ponto de Partida em Python",
        "description": "Aprenda a sintaxe limpa, variáveis, tipos numéricos, strings e formatação com f-strings.",
        "order": 1,
        "lessons": [
          {
            "id": "py-m1-l1",
            "title": "A Função print() e Variáveis",
            "duration": "5 min",
            "xp": 20,
            "type": "concept",
            "description": "Escreva suas primeiras linhas e imprima mensagens no terminal.",
            "theoryCard": {
              "title": "A Filosofia Zen do Python",
              "explanation": "Python valoriza a legibilidade. Não precisa de ponto e vírgula e nem de declaração de tipos explícita.",
              "keyTakeaway": "Simples é melhor que complexo. Use print() para inspecionar saídas."
            },
            "exercises": [
              {
                "id": "py-ex-1",
                "type": "code_slot",
                "title": "Exibindo Mensagens",
                "instruction": "Preencha a função nativa que envia texto para o console em Python:",
                "hints": {
                  "concept": "A função padrão de saída é print.",
                  "example": "print('Olá mundo')",
                  "detailed": "Digite 'print'."
                },
                "codeSlotData": {
                  "prompt": "Complete a instrução:",
                  "beforeSlot": "",
                  "afterSlot": "(\"Olá, Desenvolvedor Python!\")",
                  "expectedAnswer": "print",
                  "placeholder": "função"
                }
              }
            ],
            "options": [
              {
                "id": "o1",
                "text": "Entendido! Python é direto ao ponto.",
                "isCorrect": true,
                "explanation": "Muito bem!"
              }
            ],
            "content": "Escreva suas primeiras linhas e imprima mensagens no terminal."
          },
          {
            "id": "py-m1-l2",
            "title": "F-Strings: Interpolação Moderna",
            "duration": "6 min",
            "xp": 25,
            "type": "interactive",
            "description": "Insira variáveis diretamente dentro de textos com o prefixo f.",
            "theoryCard": {
              "title": "F-Strings no Python 3.6+",
              "explanation": "f'Olá {nome}, seu XP é {xp}' avalia expressões entre chaves em tempo de execução.",
              "keyTakeaway": "f-strings são muito mais velozes e limpas do que concatenar com o operador '+'."
            },
            "exercises": [
              {
                "id": "py-ex-2",
                "type": "code_slot",
                "title": "Prefixo de Formatação",
                "instruction": "Preencha a letra de prefixo que ativa a interpolação f-string:",
                "hints": {
                  "concept": "A letra 'f' antes das aspas indica f-string formatada.",
                  "example": "f'Valor: {total}'",
                  "detailed": "Digite 'f'."
                },
                "codeSlotData": {
                  "prompt": "Complete o prefixo:",
                  "beforeSlot": "mensagem = ",
                  "afterSlot": "\"Seja bem-vindo, {usuario}!\"",
                  "expectedAnswer": "f",
                  "placeholder": "letra"
                }
              }
            ],
            "options": [
              {
                "id": "o1",
                "text": "Avançar para Coleções",
                "isCorrect": true,
                "explanation": "Excelente!"
              }
            ],
            "content": "Insira variáveis diretamente dentro de textos com o prefixo f."
          }
        ]
      },
      {
        "id": "py-m2",
        "title": "Unidade 2: Listas, Dicionários e Coleções",
        "description": "Armazene e manipule grupos de dados com listas dinâmicas e pares chave-valor.",
        "order": 2,
        "lessons": [
          {
            "id": "py-m2-l1",
            "title": "Dicionários em Python (Chave-Valor)",
            "duration": "7 min",
            "xp": 30,
            "type": "concept",
            "description": "Busque dados em tempo recorde com chaves nomeadas.",
            "theoryCard": {
              "title": "Dicionários e Tabelas Hash",
              "explanation": "dados = {'nome': 'Ana', 'nivel': 5}. A busca por chave dados['nome'] ocorre em tempo constante O(1).",
              "keyTakeaway": "Dicionários são a base para trabalhar com APIs, JSON e dados na nuvem."
            },
            "exercises": [
              {
                "id": "py-ex-3",
                "type": "mental_compiler",
                "title": "Compilador Mental: Saída do Dicionário",
                "instruction": "Qual será o valor impresso na execução deste script?",
                "hints": {
                  "concept": "Acessamos a propriedade pela chave string.",
                  "example": "aluno['curso']",
                  "detailed": "Identifique o valor associado à chave 'linguagem'."
                },
                "compilerData": {
                  "prompt": "Qual o valor impresso?",
                  "codeSnippet": "dev = {'nome': 'Giovanni', 'linguagem': 'Python'}\nprint(dev['linguagem'])",
                  "outputOptions": [
                    {
                      "id": "o1",
                      "text": "Python",
                      "isCorrect": true,
                      "explanation": "Exato! A chave 'linguagem' retorna 'Python'."
                    },
                    {
                      "id": "o2",
                      "text": "Giovanni",
                      "isCorrect": false,
                      "explanation": "'Giovanni' é o valor da chave 'nome'."
                    }
                  ]
                }
              }
            ],
            "options": [
              {
                "id": "o1",
                "text": "Próxima lição",
                "isCorrect": true,
                "explanation": "Muito bom!"
              }
            ],
            "content": "Busque dados em tempo recorde com chaves nomeadas."
          }
        ]
      }
    ]
  },
  {
    "id": "track-backend",
    "title": "Trilha Completa: Back-End Developer",
    "shortTitle": "Back-End Dev",
    "sizeMB": 20,
    "color": "#10B981",
    "secondaryColor": "#059669",
    "iconName": "Server",
    "focus": "Servidores HTTP, RESTful APIs, Autenticação, Banco de Dados e Cache",
    "finalMission": "Projetar uma arquitetura de API RESTful segura com autenticação JWT, validação de schemas e banco relacional.",
    "modules": [
      {
        "id": "be-m1",
        "title": "Unidade 1: Arquitetura Cliente-Servidor & HTTP",
        "description": "Compreenda requisições, headers, verbos HTTP (GET, POST, PUT, DELETE) e status codes.",
        "order": 1,
        "lessons": [
          {
            "id": "be-m1-l1",
            "title": "Verbos HTTP e Status Codes",
            "duration": "6 min",
            "xp": 25,
            "type": "concept",
            "description": "Saiba quando retornar 200 OK, 201 Created, 400 Bad Request ou 404 Not Found.",
            "theoryCard": {
              "title": "A Linguagem da Web",
              "explanation": "2xx indica sucesso, 4xx indica erro do cliente e 5xx indica falha no servidor.",
              "keyTakeaway": "Retornar o status code correto é indispensável para APIs profissionais."
            },
            "exercises": [
              {
                "id": "be-ex-1",
                "type": "multiple_choice",
                "title": "Status Code de Criação",
                "instruction": "Qual status code HTTP deve ser retornado quando um recurso é criado com sucesso pelo método POST?",
                "hints": {
                  "concept": "Status de sucesso específico para recursos criados.",
                  "example": "201 Created.",
                  "detailed": "201 é a resposta correta de criação."
                },
                "options": [
                  {
                    "id": "o1",
                    "text": "201 Created",
                    "isCorrect": true,
                    "explanation": "Correto! 201 sinaliza criação de novo recurso."
                  },
                  {
                    "id": "o2",
                    "text": "200 OK",
                    "isCorrect": false,
                    "explanation": "200 é sucesso genérico, mas 201 é o padrão específico."
                  },
                  {
                    "id": "o3",
                    "text": "404 Not Found",
                    "isCorrect": false,
                    "explanation": "404 é erro de rota ou recurso não encontrado."
                  }
                ]
              }
            ],
            "options": [
              {
                "id": "o1",
                "text": "Avançar para APIs no Node.js",
                "isCorrect": true,
                "explanation": "Ótimo!"
              }
            ],
            "content": "Saiba quando retornar 200 OK, 201 Created, 400 Bad Request ou 404 Not Found."
          }
        ]
      }
    ]
  },
  {
    "id": "track-frontend",
    "title": "Trilha Completa: Front-End Developer",
    "shortTitle": "Front-End Dev",
    "sizeMB": 20,
    "color": "#EC4899",
    "secondaryColor": "#DB2777",
    "iconName": "Palette",
    "focus": "Interfaces Responsivas, CSS Moderno, React, Hooks e Performance",
    "finalMission": "Criar uma interface rica e acessível em React conectada a dados dinâmicos com animações suaves.",
    "modules": [
      {
        "id": "fe-m1",
        "title": "Unidade 1: Estrutura & Layouts Fluidos",
        "description": "Aprenda a construir layouts acessíveis com CSS Grid e Media Queries para celular.",
        "order": 1,
        "lessons": [
          {
            "id": "fe-m1-l1",
            "title": "CSS Grid Bi-Dimensional",
            "duration": "6 min",
            "xp": 25,
            "type": "concept",
            "description": "Controle linhas e colunas simultaneamente com grid-template-columns.",
            "theoryCard": {
              "title": "Grid vs Flexbox",
              "explanation": "Enquanto Flexbox é uni-dimensional (linha ou coluna), o CSS Grid organiza a página em duas dimensões completas.",
              "keyTakeaway": "Use CSS Grid para a estrutura macro da página e Flexbox para os componentes internos."
            },
            "exercises": [
              {
                "id": "fe-ex-1",
                "type": "code_slot",
                "title": "Ativando o Grid",
                "instruction": "Preencha a propriedade display para ativar o modo de grade CSS:",
                "hints": {
                  "concept": "display: grid ativa o contexto de grade.",
                  "example": "display: grid;",
                  "detailed": "Digite 'grid'."
                },
                "codeSlotData": {
                  "prompt": "Complete a regra:",
                  "beforeSlot": ".painel { display: ",
                  "afterSlot": "; grid-template-columns: 1fr 1fr; }",
                  "expectedAnswer": "grid",
                  "placeholder": "display"
                }
              }
            ],
            "options": [
              {
                "id": "o1",
                "text": "Entendi, layout bi-dimensional dominado!",
                "isCorrect": true,
                "explanation": "Perfeito!"
              }
            ],
            "content": "Controle linhas e colunas simultaneamente com grid-template-columns."
          }
        ]
      }
    ]
  }
];


// Geração Procedural de Níveis Infinitos para Aprendizado Contínuo sem Fim
export function getTrackWithContinuousLevels(baseTrack: Course, level: number = 1): Course {
  if (level <= 1) return baseTrack;

  const extraModules: Module[] = [];
  for (let lvl = 2; lvl <= level + 1; lvl++) {
    const levelRoman = ['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][Math.min(lvl - 2, 8)] || `${lvl}`;
    let trackName = 'Full-Stack';
    let topicName = 'Arquitetura Limpa & Padrões de Projeto';

    if (baseTrack.id.includes('python')) {
      trackName = 'Python';
      topicName = 'Algoritmos & Automação Inteligente com IA';
    } else if (baseTrack.id.includes('backend')) {
      trackName = 'Back-End';
      topicName = 'Microsserviços & Cache de Alta Performance';
    } else if (baseTrack.id.includes('frontend')) {
      trackName = 'Front-End';
      topicName = 'Design Systems & Renderização Concorrente';
    }

    extraModules.push({
      id: `${baseTrack.id}-lvl${lvl}-m1`,
      title: `Nível Contínuo ${lvl} (${levelRoman}): ${topicName}`,
      description: `Aprofundamento contínuo em ${trackName} com desafios práticos avançados.`,
      order: 10 + lvl,
      lessons: [
        {
          id: `${baseTrack.id}-lvl${lvl}-l1`,
          title: `Desafio Prático ${lvl}.1: Resolução de Gargalos em ${trackName}`,
          duration: '8 min',
          xp: 40 + (lvl * 5),
          type: 'interactive',
          description: `Otimize e resolva problemas reais de código no nível ${lvl}.`,
          content: `Otimize e resolva problemas reais de código no nível ${lvl}.`,
          theoryCard: {
            title: `Maestria Contínua Nível ${lvl}`,
            explanation: `No nível ${lvl}, a aplicação precisa operar com máxima eficiência de memória e tempo de execução.`,
            keyTakeaway: 'O aprendizado na tecnologia é contínuo. Quanto maior o nível, maior sua velocidade de raciocínio lógico.'
          },
          exercises: [
            {
              id: `${baseTrack.id}-lvl${lvl}-ex1`,
              type: 'code_slot',
              title: `Otimização de Código Nível ${lvl}`,
              instruction: 'Preencha a instrução correta para garantir a eficiência máxima do algoritmo:',
              hints: {
                concept: 'Estruturas de busca direta evitam loops desnecessários.',
                example: 'const lookup = new Map();',
                detailed: 'Coleções chave-valor oferecem complexidade O(1).'
              },
              codeSlotData: {
                prompt: 'Complete a inicialização da estrutura:',
                beforeSlot: 'const cache = new ',
                afterSlot: '();',
                expectedAnswer: 'Map',
                placeholder: 'classe'
              }
            }
          ],
          options: [
            { id: '1', text: 'Aplicar tempo constante O(1)', isCorrect: true, explanation: 'Excelente raciocínio!' }
          ]
        },
        {
          id: `${baseTrack.id}-lvl${lvl}-l2`,
          title: `Desafio Prático ${lvl}.2: Engenharia Resiliente`,
          duration: '10 min',
          xp: 50 + (lvl * 5),
          type: 'boss_mission',
          description: `Trate edge cases e garanta que o código sobreviva a falhas de rede.`,
          content: `Trate edge cases e garanta que o código sobreviva a falhas de rede.`,
          theoryCard: {
            title: 'Tratamento de Edge Cases',
            explanation: 'Bugs graves ocorrem nas bordas: conexões lentas, dados nulos, fusos horários e caracteres especiais.',
            keyTakeaway: 'Um software de nível de produção valida todas as entradas e se recupera com elegância de falhas.'
          },
          exercises: [
            {
              id: `${baseTrack.id}-lvl${lvl}-ex2`,
              type: 'multiple_choice',
              title: 'Resiliência a Falhas',
              instruction: 'Em caso de timeout na rede móvel, qual o padrão de resiliência mais recomendado?',
              hints: {
                concept: 'Tentar novamente com intervalo progressivo.',
                example: 'Exponential Backoff com Jitter.',
                detailed: 'O backoff exponencial evita que múltiplas requisições sobrecarreguem o servidor simultaneamente.'
              },
              options: [
                { id: '1', text: 'Exponential Backoff com Retry Limit', isCorrect: true, explanation: 'Perfeito! Padrão ouro de engenharia de software distribuída.' },
                { id: '2', text: 'Repetir em loop infinito sem pausa', isCorrect: false, explanation: 'Isso provocaria sobrecarga.' }
              ]
            }
          ],
          options: [
            { id: '1', text: 'Nível Conquistado!', isCorrect: true, explanation: 'Parabéns, você subiu de nível contínuo!' }
          ]
        }
      ]
    });
  }

  return {
    ...baseTrack,
    modules: [...baseTrack.modules, ...extraModules],
  };
}
