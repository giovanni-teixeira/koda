export type ExerciseMechanic = 'token_reordering' | 'bug_hunter' | 'mental_compiler' | 'multiple_choice' | 'code_slot';

export interface ExerciseHint {
  concept: string;
  example: string;
  detailed: string;
}

export interface CodeSlotData {
  prompt: string;
  beforeSlot?: string;
  afterSlot?: string;
  expectedAnswer: string;
  placeholder?: string;
  prefixLines?: string[];
  suffixLines?: string[];
  codeTemplate?: string;
  options?: string[];
}

export interface TokenReorderingData {
  prompt?: string;
  targetTokens: string[];
  availableTokens?: string[];
  initialTokens?: string[];
  correctTokens?: string[];
  explanation?: string;
}

export interface BugHunterData {
  prompt?: string;
  codeLines?: string[];
  buggyLineIndex: number;
  bugExplanation?: string;
  buggyCode?: string;
  explanation?: string;
  correctionOptions: {
    id: string;
    text: string;
    isCorrect: boolean;
    explanation: string;
    whyWrong?: string;
  }[];
}

export interface MentalCompilerData {
  codeSnippet: string;
  prompt: string;
  outputOptions: {
    id: string;
    text: string;
    isCorrect: boolean;
    explanation: string;
    whyWrong?: string;
  }[];
}

export interface LessonOption {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation: string;
  whyWrong?: string;
}

export interface LessonExercise {
  id: string;
  type: ExerciseMechanic;
  title: string;
  instruction: string;
  hints: ExerciseHint;
  tokenData?: TokenReorderingData;
  bugData?: BugHunterData;
  compilerData?: MentalCompilerData;
  codeSlotData?: CodeSlotData;
  options?: LessonOption[];
}

export interface TheoryCard {
  title: string;
  explanation: string;
  exampleSnippet?: string;
  keyTakeaway: string;
}

export interface LessonSource {
  id: string;
  title: string;
  url?: string;
  license: string;
  tier: 'A' | 'B' | 'C';
  accessedAt: string;
}

export interface LessonReview {
  lastReviewedAt: string;
  reviewer: string;
  nextReviewAt?: string;
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  xp: number;
  type: 'concept' | 'quiz' | 'interactive' | 'boss_mission';
  description: string;
  content: string;
  theoryCard: TheoryCard;
  exercises: LessonExercise[];
  options: LessonOption[];
  practicalTip?: string;
  codeSnippet?: string;
  sources?: LessonSource[];
  review?: LessonReview;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  order: number;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  shortTitle: string;
  sizeMB: number;
  color: string;
  secondaryColor: string;
  iconName: string;
  focus: string;
  finalMission: string;
  modules: Module[];
}

export interface TechBadge {
  name: string;
  iconLabel: string;
  color: string;
  bg: string;
}

export interface CareerPath {
  id: string;
  title: string;
  description: string;
  techBadges: TechBadge[];
  courseIds: string[];
  totalSections: number;
  completedSections: number;
  primaryCourseId: string;
  gradientColor: string;
}

import { FOUR_CAREER_TRACKS, getTrackWithContinuousLevels } from './careerTracksData';
import { FEATURES } from '../config/features';
import { LETRAMENTO_MODULES } from './letramentoTrack';
import { PROGRAMACAO_MODULES } from './programacaoTrack';
export { FOUR_CAREER_TRACKS, getTrackWithContinuousLevels, LETRAMENTO_MODULES, PROGRAMACAO_MODULES };

export const OFFICIAL_CAREER_PATHS: CareerPath[] = [
  {
    id: "letramento-digital",
    title: "Letramento Digital",
    description: "Tecnologia, hardware, internet, segurança e IA do zero absoluto para o seu dia a dia.",
    totalSections: 10,
    completedSections: 0,
    primaryCourseId: "track-letramento",
    gradientColor: "#1CB0F6",
    courseIds: ["track-letramento", "curso-1", "curso-2", "curso-3", "curso-6"],
    techBadges: [
      { name: "Hardware", iconLabel: "💻", color: "#FFFFFF", bg: "#0284C7" },
      { name: "Internet", iconLabel: "🌐", color: "#FFFFFF", bg: "#0EA5E9" },
      { name: "Segurança", iconLabel: "🛡️", color: "#FFFFFF", bg: "#10B981" },
      { name: "IA Responsável", iconLabel: "🤖", color: "#000000", bg: "#FACC15" },
    ],
  },
  {
    id: "programacao-do-zero",
    title: "Programação do Zero",
    description: "Aprenda a pensar como um desenvolvedor e escreva programas reais em JavaScript.",
    totalSections: 10,
    completedSections: 0,
    primaryCourseId: "track-programacao",
    gradientColor: "#7C4DFF",
    courseIds: ["track-programacao", "curso-4", "curso-5"],
    techBadges: [
      { name: "Algoritmos", iconLabel: "🧩", color: "#FFFFFF", bg: "#6366F1" },
      { name: "JavaScript", iconLabel: "JS", color: "#000000", bg: "#F7DF1E" },
      { name: "Lógica", iconLabel: "⚡", color: "#FFFFFF", bg: "#7C4DFF" },
      { name: "Projetos", iconLabel: "🚀", color: "#FFFFFF", bg: "#8B5CF6" },
    ],
  },
];

export const LEGACY_CAREER_PATHS: CareerPath[] = [
  {
    id: "fullstack",
    title: "Full-Stack Developer",
    description: "Domine a web de ponta a ponta: crie interfaces visuais com React e servidores robustos com Node.js e SQL.",
    totalSections: 20,
    completedSections: 0,
    primaryCourseId: "track-fullstack",
    gradientColor: "#6366F1",
    courseIds: ["track-fullstack", "curso-7", "curso-5", "curso-8"],
    techBadges: [
      { name: "HTML5", iconLabel: "5", color: "#FFFFFF", bg: "#E34F26" },
      { name: "JavaScript", iconLabel: "JS", color: "#000000", bg: "#F7DF1E" },
      { name: "CSS3", iconLabel: "3", color: "#FFFFFF", bg: "#1572B6" },
      { name: "React", iconLabel: "⚛️", color: "#000000", bg: "#61DAFB" },
      { name: "Node.js", iconLabel: "⬡", color: "#FFFFFF", bg: "#339933" },
      { name: "SQL", iconLabel: "🗄️", color: "#FFFFFF", bg: "#00758F" },
    ],
  },
  {
    id: "python",
    title: "Python Developer",
    description: "Aprenda Python do zero até a criação de automações, análise de dados e agentes inteligentes com IA.",
    totalSections: 9,
    completedSections: 0,
    primaryCourseId: "track-python",
    gradientColor: "#3B82F6",
    courseIds: ["track-python", "curso-4", "curso-6", "curso-3"],
    techBadges: [
      { name: "Python", iconLabel: "🐍", color: "#FFFFFF", bg: "#3776AB" },
      { name: "SQLite", iconLabel: "🗃️", color: "#FFFFFF", bg: "#003B57" },
      { name: "APIs", iconLabel: "⚡", color: "#FFFFFF", bg: "#E25822" },
      { name: "AI/IA", iconLabel: "🤖", color: "#000000", bg: "#FACC15" },
    ],
  },
  {
    id: "backend",
    title: "Back-End Developer",
    description: "Arquitete as engrenagens por trás dos sistemas: APIs seguras, regras de negócio e bancos de dados velozes.",
    totalSections: 13,
    completedSections: 0,
    primaryCourseId: "track-backend",
    gradientColor: "#10B981",
    courseIds: ["track-backend", "curso-5", "curso-3", "curso-8"],
    techBadges: [
      { name: "JavaScript", iconLabel: "JS", color: "#000000", bg: "#F7DF1E" },
      { name: "Node.js", iconLabel: "⬡", color: "#FFFFFF", bg: "#339933" },
      { name: "SQL", iconLabel: "🗄️", color: "#FFFFFF", bg: "#00758F" },
      { name: "Segurança", iconLabel: "🛡️", color: "#FFFFFF", bg: "#EF4444" },
    ],
  },
  {
    id: "frontend",
    title: "Front-End Developer",
    description: "Construa interfaces ricas, responsivas e acessíveis com as melhores práticas de HTML5, CSS moderno e React.",
    totalSections: 12,
    completedSections: 0,
    primaryCourseId: "track-frontend",
    gradientColor: "#EC4899",
    courseIds: ["track-frontend", "curso-7", "curso-5", "curso-8"],
    techBadges: [
      { name: "HTML5", iconLabel: "5", color: "#FFFFFF", bg: "#E34F26" },
      { name: "CSS3", iconLabel: "3", color: "#FFFFFF", bg: "#1572B6" },
      { name: "JavaScript", iconLabel: "JS", color: "#000000", bg: "#F7DF1E" },
      { name: "React", iconLabel: "⚛️", color: "#000000", bg: "#61DAFB" },
    ],
  },
];

export const CAREER_PATHS: CareerPath[] = FEATURES.ENABLE_LEGACY_TRACKS
  ? [...OFFICIAL_CAREER_PATHS, ...LEGACY_CAREER_PATHS]
  : OFFICIAL_CAREER_PATHS;

const BASE_COURSES: Course[] = [
  ...FOUR_CAREER_TRACKS,
  // ==========================================
  // CURSO 3: SEGURANÇA DIGITAL
  // ==========================================
  {
    id: "curso-3",
    title: "Segurança Digital: Escudo Anti-Golpe & Privacidade 🛡️",
    shortTitle: "Segurança Digital",
    sizeMB: 1.0,
    color: "#7C3AED", // Roxo / Violeta
    secondaryColor: "#6D28D9",
    iconName: "ShieldCheck",
    focus: "Senhas indestrutíveis, 2FA, desmascarando links falsos e mandando golpistas do WhatsApp pastar.",
    finalMission: "Investigar mensagens falsas e salvar seus dados de um ataque de engenharia social.",
    modules: [
      {
        id: "c3-m1",
        title: "Módulo 1: O Escudo das Senhas e 2FA",
        description: "Construa defesas que nenhum cibercriminoso consiga quebrar.",
        order: 1,
        lessons: [
          {
            id: "c3-m1-l1",
            title: "Por que '123456' é um Convite ao Crime",
            duration: "5 min",
            xp: 25,
            type: "interactive",
            description: "Ataques de força bruta e como montar uma senha indestrutível.",
            content: "Robôs testam milhões de combinações por segundo. Senhas curtas ou datas de aniversário caem em frações de segundo. Use frases longas com símbolos!",
            practicalTip: "Uma senha como 'Cafe-Com#Leite2026' leva mais de 800 anos para ser quebrada por computadores normais.",
            theoryCard: {
              title: "Senhas Fracas vs Senhas Fortes",
              explanation: "Golpistas utilizam dicionários automáticos que testam palavras comuns e sequências óbvias. Quanto mais longa a frase e mais misturados os caracteres, exponencialmente maior o tempo de ataque.",
              exampleSnippet: "Fraca: 'senha123' (quebrada em 0.2s)\nForte: 'MeuApp@Koda#2026' (mais de 400 anos)",
              keyTakeaway: "Comprimento e variedade de caracteres vencem ataques automatizados."
            },
            exercises: [
              {
                id: "c3-ex-1",
                type: "token_reordering",
                title: "Mecânica 1: Montagem de Senha Forte",
                instruction: "Toque nos blocos abaixo na ordem para construir uma frase-senha segura e memorável:",
                hints: {
                  concept: "Senhas fortes unem palavras fáceis de lembrar com separadores como hífens, números e símbolos.",
                  example: "Exemplo padrão: Palavra1-Palavra2#Ano",
                  detailed: "Monte a sequência começando pelo substantivo 'Livro', seguido do hífen, do adjetivo 'Verde', do caractere '#', e finalizando com o ano '2026'."
                },
                tokenData: {
                  prompt: "Monte a frase-senha: Livro - Verde # 2026",
                  targetTokens: ["Livro", "-", "Verde", "#", "2026"],
                  availableTokens: ["-", "123456", "2026", "Livro", "senha", "#", "Verde"]
                }
              },
              {
                id: "c3-ex-2",
                type: "bug_hunter",
                title: "Mecânica 2: Caça ao Bug no Link de Notificação",
                instruction: "Toque na linha da mensagem que contém o golpe evidente e escolha a correção:",
                hints: {
                  concept: "Golpistas alteram caracteres em domínios oficiais (ex: trocam a letra 'o' pelo número '0' ou usam domínios gratuitos como '.xyz').",
                  example: "Site legítimo: banco.com.br / Falso: banc0-br.xyz",
                  detailed: "A linha 3 possui a URL 'http://banc0-brasil.xyz'. Bancos no Brasil usam '.com.br' com HTTPS obrigatório."
                },
                bugData: {
                  prompt: "Mensagem SMS recebida no celular:",
                  codeLines: [
                    "Linha 1: [ALERTA DE SEGURANÇA BANCÁRIA]",
                    "Linha 2: Seu saldo de R$ 350,00 foi bloqueado temporariamente.",
                    "Linha 3: Regularize agora em: http://banc0-brasil.xyz/liberar-pix",
                    "Linha 4: Evite a suspensão definitiva do seu CPF."
                  ],
                  buggyLineIndex: 2,
                  bugExplanation: "A Linha 3 utiliza o domínio falso 'banc0-brasil.xyz' sem criptografia HTTPS e com o número zero no lugar da letra O.",
                  correctionOptions: [
                    {
                      id: "opt-1",
                      text: "Substituir pelo acesso direto no app oficial do banco ou digitar https://banco.com.br",
                      isCorrect: true,
                      explanation: "Perfeito! Jamais abra links de SMS bancários. Sempre abra o aplicativo oficial diretamente no celular."
                    },
                    {
                      id: "opt-2",
                      text: "Apenas adicionar HTTPS no início de 'http://banc0-brasil.xyz'",
                      isCorrect: false,
                      explanation: "Mesmo com HTTPS, o domínio 'banc0-brasil.xyz' continuaria pertencendo a um criminoso."
                    },
                    {
                      id: "opt-3",
                      text: "Clicar no link imediatamente antes que cancelem o CPF",
                      isCorrect: false,
                      explanation: "O gatilho de urgência é exatamente a isca usada pelo fraudador para você não pensar com calma."
                    }
                  ]
                }
              },
              {
                id: "c3-ex-3",
                type: "mental_compiler",
                title: "Mecânica 3: Previsão de Saída do Filtro Anti-Phishing",
                instruction: "Analise a lógica do validador de links abaixo e preveja a saída do console:",
                hints: {
                  concept: "Verifique se alguma das condições do operador OU (||) é atendida pelo link.",
                  example: "Se o link contiver '0' ou '.xyz', a variável de alerta será acionada.",
                  detailed: "O link contém 'banc0' com zero, então link.includes('0') é verdadeiro. O if executará o bloco de alerta!"
                },
                compilerData: {
                  prompt: "Qual mensagem será impressa pelo console?",
                  codeSnippet: "const url = 'https://banc0.com.br';\n\nif (url.includes('0') || url.includes('.xyz')) {\n  console.log('🚨 Bloqueado: Domínio Suspeito');\n} else {\n  console.log('🟢 Link Aprovado');\n}",
                  outputOptions: [
                    {
                      id: "c-1",
                      text: "🚨 Bloqueado: Domínio Suspeito",
                      isCorrect: true,
                      explanation: "Correto! A condição url.includes('0') foi avaliada como verdadeira devido ao zero em 'banc0'."
                    },
                    {
                      id: "c-2",
                      text: "🟢 Link Aprovado",
                      isCorrect: false,
                      explanation: "Incorreto. O caractere '0' ativou a cláusula de proteção do if."
                    },
                    {
                      id: "c-3",
                      text: "Erro de sintaxe no código",
                      isCorrect: false,
                      explanation: "O código JavaScript é perfeitamente válido."
                    }
                  ]
                }
              }
            ],
            options: [
              { id: "1", text: "Usar frases longas com símbolos e números", isCorrect: true, explanation: "Excelente!" },
              { id: "2", text: "Usar '123456' em tudo", isCorrect: false, explanation: "Muito vulnerável." }
            ]
          },
          {
            id: "c3-m1-l2",
            title: "Autenticação em Dois Fatores (2FA)",
            duration: "6 min",
            xp: 25,
            type: "interactive",
            description: "A segunda chave que protege seu WhatsApp e e-mail de invasões.",
            content: "O 2FA exige algo que você sabe (senha) e algo que você tem (código gerado em app autenticador).",
            theoryCard: {
              title: "A Dupla Camada de Defesa",
              explanation: "Mesmo que sua senha vaze em um vazamento na internet, o criminoso precisaria do seu dispositivo físico para pegar o código temporário de 6 dígitos.",
              exampleSnippet: "Login = Senha (o que você sabe) + Código do Autenticador (o que você tem)",
              keyTakeaway: "O 2FA reduz em 99% as invasões de contas."
            },
            exercises: [
              {
                id: "c3-ex-4",
                type: "token_reordering",
                title: "Mecânica 1: Montando a Regra de 2FA",
                instruction: "Toque nos blocos para estruturar a verificação de dois fatores:",
                hints: {
                  concept: "O login seguro só é aprovado se AMBAS as verificações forem verdadeiras (senhaCorreta E codigo2FACorreto).",
                  example: "if (senhaValida && codigoValido) { logar(); }",
                  detailed: "Comece com 'if', depois '(senhaCorreta', em seguida o operador '&&', 'codigo2FAValido', ')' e '{'."
                },
                tokenData: {
                  prompt: "Monte a linha lógica de validação dupla:",
                  targetTokens: ["if", "(senhaCorreta", "&&", "codigo2FAValido", ")", "{"],
                  availableTokens: ["&&", "if", ")", "||", "(senhaCorreta", "codigo2FAValido", "{", "else"]
                }
              }
            ],
            options: [
              { id: "1", text: "2FA bloqueia 99% dos ataques mesmo se a senha vazar", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "2FA é vírus", isCorrect: false, explanation: "É ferramenta de segurança." }
            ]
          },
          {
            id: "c3-m1-l3",
            title: "Permissões de Aplicativos Suspeitos",
            duration: "6 min",
            xp: 25,
            type: "quiz",
            description: "Por que uma calculadora quer acesso aos seus contatos e câmera?",
            content: "Conceda apenas permissões que façam sentido para a função real do aplicativo.",
            theoryCard: {
              title: "Princípio do Privilégio Mínimo",
              explanation: "Cada aplicativo só deve receber as permissões estritamente necessárias para sua operação. Aplicativos que pedem microfone ou localização sem motivo claro costumam coletar dados para venda.",
              keyTakeaway: "Nunca clique em 'Permitir Tudo' sem inspecionar a lista de permissões."
            },
            exercises: [],
            options: [
              { id: "1", text: "Permitir apenas o que o app realmente precisa", isCorrect: true, explanation: "Correto!" },
              { id: "2", text: "Permitir tudo sem ler", isCorrect: false, explanation: "Arriscado." }
            ]
          }
        ]
      },
      {
        id: "c3-m2",
        title: "Módulo 2: Golpes Digitais e Engenharia Social",
        description: "Aprenda a detectar as iscas do phishing no WhatsApp e redes.",
        order: 2,
        lessons: [
          {
            id: "c3-m2-l1",
            title: "O Golpe do Pix e Falsa Central",
            duration: "6 min",
            xp: 25,
            type: "interactive",
            description: "Gatilhos de medo e pressa: a arma favorita dos golpistas.",
            content: "Bancos nunca ligam pedindo transferências para 'contas seguras de teste'.",
            theoryCard: {
              title: "A Falsa Central Telefônica",
              explanation: "Golpistas falsificam o número bina da chamada e colocam gravação com música de espera para parecer profissional. Eles pedem para você 'estornar' um Pix que nunca existiu.",
              keyTakeaway: "Desligue e ligue você mesmo para o telefone oficial impresso no cartão de crédito."
            },
            exercises: [
              {
                id: "c3-ex-5",
                type: "bug_hunter",
                title: "Caça ao Bug: Falsa Ligação Bancária",
                instruction: "Identifique na transcrição a instrução fraudulenta e selecione a conduta correta:",
                hints: {
                  concept: "Instituições financeiras NUNCA pedem transferências Pix para testes ou cancelamentos.",
                  example: "Nenhum banco pede transferência para cancelar outra.",
                  detailed: "A linha 3 pede um Pix de segurança. Essa é a fraude clássica."
                },
                bugData: {
                  prompt: "Transcrição da ligação telefônica recebida:",
                  codeLines: [
                    "Linha 1: [Atendente]: Boa tarde, identificamos uma compra suspeita de R$ 1.200.",
                    "Linha 2: [Atendente]: Para bloquearmos o débito agora na sua conta...",
                    "Linha 3: [Atendente]: Faça um Pix de R$ 1.200 para a chave de segurança do nosso perito.",
                    "Linha 4: [Atendente]: Assim que transferir, o sistema estornará ambos os valores."
                  ],
                  buggyLineIndex: 2,
                  bugExplanation: "Bancos não pedem transferências de dinheiro para cancelar compras. O dinheiro do Pix vai direto para a conta do estelionatário.",
                  correctionOptions: [
                    {
                      id: "b-1",
                      text: "Desligar imediatamente e checar o extrato pelo aplicativo oficial do banco",
                      isCorrect: true,
                      explanation: "Exato! Desligar quebra a engenharia social na raiz."
                    },
                    {
                      id: "b-2",
                      text: "Pedir desconto no Pix de segurança",
                      isCorrect: false,
                      explanation: "Qualquer valor transferido será perdido."
                    }
                  ]
                }
              }
            ],
            options: [
              { id: "1", text: "Desligar e ligar para o telefone do verso do cartão", isCorrect: true, explanation: "Correto!" },
              { id: "2", text: "Fazer o Pix para o perito", isCorrect: false, explanation: "É golpe!" }
            ]
          },
          {
            id: "c3-m2-l2",
            title: "Auditoria de E-mails Falsos",
            duration: "7 min",
            xp: 25,
            type: "quiz",
            description: "Analise cabeçalhos e remetentes falsificados.",
            content: "Verifique sempre o domínio após o arroba (@).",
            theoryCard: {
              title: "Checagem do Domínio Remetente",
              explanation: "O nome de exibição pode ser 'Financeiro Vivo', mas o e-mail real por trás pode ser 'contato@fatura-xyz.com'. Olhe sempre o endereço completo.",
              keyTakeaway: "O endereço real do remetente revela a fraude."
            },
            exercises: [],
            options: [
              { id: "1", text: "Conferir o domínio real após o @", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "Confiar apenas no logotipo bonito", isCorrect: false, explanation: "Logos são copiáveis." }
            ]
          },
          {
            id: "c3-m2-l3",
            title: "Privacidade e Metadados de Fotos",
            duration: "8 min",
            xp: 25,
            type: "interactive",
            description: "Suas fotos revelam coordenadas GPS de onde você mora.",
            content: "Desative a localização na câmera antes de postar fotos em redes abertas.",
            theoryCard: {
              title: "Metadados EXIF",
              explanation: "Arquivos de foto guardam internamente modelo da câmera, hora exata e latitude/longitude de onde foram tiradas.",
              keyTakeaway: "Limpar metadados preserva a privacidade do seu lar."
            },
            exercises: [],
            options: [
              { id: "1", text: "Desativar GPS na câmera para fotos públicas", isCorrect: true, explanation: "Perfeito!" },
              { id: "2", text: "Tirar fotos com a localização ativada", isCorrect: false, explanation: "Expõe sua rotina." }
            ]
          }
        ]
      },
      {
        id: "c3-m3",
        title: "Módulo 3: Privacidade e Rastro de Dados",
        description: "LGPD e soberania do cidadão digital.",
        order: 3,
        lessons: [
          {
            id: "c3-m3-l1",
            title: "Seus Direitos com a LGPD",
            duration: "6 min",
            xp: 20,
            type: "concept",
            description: "Você pode exigir que empresas apaguem seus dados cadastrais.",
            content: "A Lei Geral de Proteção de Dados garante que seus dados pertencem a você.",
            theoryCard: {
              title: "A Lei Geral de Proteção de Dados (LGPD)",
              explanation: "Empresas não podem vender seu CPF ou usá-lo para fins diferentes daqueles que você autorizou.",
              keyTakeaway: "Você tem direito a revogar o consentimento a qualquer momento."
            },
            exercises: [],
            options: [
              { id: "1", text: "Você pode pedir exclusão de cadastros", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "Qualquer um pode vender seu CPF", isCorrect: false, explanation: "É proibido." }
            ]
          },
          {
            id: "c3-m3-l2",
            title: "Auditoria de Cookies de Rastreamento",
            duration: "7 min",
            xp: 20,
            type: "quiz",
            description: "Como sites registram o que você pesquisa.",
            content: "Cookies de terceiros seguem sua navegação entre diferentes abas.",
            theoryCard: {
              title: "Cookies Primários vs Terceiros",
              explanation: "Cookies primários mantêm você logado. Cookies de terceiros monitoram suas buscas para gerar anúncios invasivos.",
              keyTakeaway: "Recuse cookies desnecessários ao abrir sites desconhecidos."
            },
            exercises: [],
            options: [
              { id: "1", text: "Rejeitar cookies de marketing não essenciais", isCorrect: true, explanation: "Correto!" },
              { id: "2", text: "Aceitar todos sem ler", isCorrect: false, explanation: "Permite rastreamento." }
            ]
          },
          {
            id: "c3-m3-l3",
            title: "Navegação Anônima vs VPN",
            duration: "8 min",
            xp: 25,
            type: "interactive",
            description: "O que a aba anônima esconde e o que ela NÃO esconde.",
            content: "Aba anônima não guarda histórico no celular, mas seu provedor de internet ainda vê os sites acessados.",
            theoryCard: {
              title: "Mito da Aba Anônima",
              explanation: "A janela anônima apenas apaga histórico e cookies locais ao fechar. Ela não torna você invisível para redes públicas de Wi-Fi.",
              keyTakeaway: "Para tráfego seguro em redes públicas, use VPN ou conexões HTTPS."
            },
            exercises: [],
            options: [
              { id: "1", text: "Aba anônima apenas não salva histórico no aparelho", isCorrect: true, explanation: "Muito bem!" },
              { id: "2", text: "Aba anônima te deixa invisível na internet", isCorrect: false, explanation: "Mito comum." }
            ]
          }
        ]
      },
      {
        id: "c3-m4",
        title: "Módulo 4: Missão Final de Investigação",
        description: "Investigue 3 casos suspeitos e salve a comunidade escolar.",
        order: 4,
        lessons: [
          {
            id: "c3-m4-l1",
            title: "Perícia da Mensagem de Vaga de Emprego Falsa",
            duration: "8 min",
            xp: 30,
            type: "concept",
            description: "Identifique os sinais de golpe de taxa prévia.",
            content: "Nenhuma empresa séria cobra dinheiro para você fazer entrevista de emprego.",
            theoryCard: {
              title: "O Golpe da Falsa Vaga",
              explanation: "Promessas de ganhar R$ 5.000 trabalhando 1 hora por dia com exigência de 'taxa de capacitação' por Pix são 100% fraude.",
              keyTakeaway: "Nunca pague taxas para conseguir emprego."
            },
            exercises: [],
            options: [
              { id: "1", text: "É estelionato de taxa prévia", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "Pagar a taxa correndo", isCorrect: false, explanation: "Fraude clássica." }
            ]
          },
          {
            id: "c3-m4-l2",
            title: "Auditoria do Boleto Fraudado",
            duration: "9 min",
            xp: 35,
            type: "interactive",
            description: "Confira o beneficiário antes de confirmar o pagamento.",
            content: "Sempre veja se o nome da empresa e CNPJ batem na tela de confirmação do banco.",
            theoryCard: {
              title: "Conferindo o Beneficiário",
              explanation: "Boletos alterados mudam os dígitos da conta para depositar em nome de pessoas físicas laranjas em vez da concessionária de energia ou faculdade.",
              keyTakeaway: "A tela de confirmação do banco revela quem realmente receberá o dinheiro."
            },
            exercises: [],
            options: [
              { id: "1", text: "Conferir o nome do favorecido e CNPJ na tela do banco", isCorrect: true, explanation: "Perfeito!" },
              { id: "2", text: "Pagar sem ler o nome do favorecido", isCorrect: false, explanation: "Risco alto." }
            ]
          },
          {
            id: "c3-m4-l3",
            title: "Missão Final: O Selo de Guardião Digital",
            duration: "10 min",
            xp: 50,
            type: "boss_mission",
            description: "Conclua o Curso 3 e receba a insígnia de segurança!",
            content: "Parabéns por blindar seus dados, suas senhas e orientar sua família contra golpes digitais!",
            theoryCard: {
              title: "Guardião Digital Formado",
              explanation: "Você agora sabe identificar engenharia social, proteger credenciais com 2FA e investigar links suspeitos com rigor pericial.",
              keyTakeaway: "Conhecimento de segurança digital é autonomia e cidadania."
            },
            exercises: [],
            options: [
              { id: "1", text: "Receber Insígnia de Guardião Digital do CodiTech", isCorrect: true, explanation: "Parabéns!" },
              { id: "2", text: "Recusar insígnia", isCorrect: false, explanation: "Você merece!" }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // CURSO 4: LÓGICA E ALGORITMOS
  // ==========================================
  {
    id: "curso-4",
    title: "Lógica e Algoritmos: Pensando como um Computador 🤖",
    shortTitle: "Lógica e Algoritmos",
    sizeMB: 1.2,
    color: "#16A34A", // Verde Floresta
    secondaryColor: "#15803D",
    iconName: "Cpu",
    focus: "Condições, loops, sequências e como dar ordens para o computador sem ele surtar.",
    finalMission: "Programar um robô autônomo para resgatar o mascote Pathy sem bater nas paredes.",
    modules: [
      {
        id: "c4-m1",
        title: "Módulo 1: O Que é um Algoritmo?",
        description: "Passo a passo: da receita de bolo ao piloto automático.",
        order: 1,
        lessons: [
          {
            id: "c4-m1-l1",
            title: "A Sequência Lógica no Mundo Real",
            duration: "5 min",
            xp: 25,
            type: "interactive",
            description: "Computadores não adivinham: eles seguem ordens precisas.",
            content: "Um algoritmo é uma sequência finita de passos claros para resolver um problema. A ordem das instruções altera totalmente o resultado final!",
            practicalTip: "Em programação, se você inverter a ordem de abrir o arquivo e ler o arquivo, o computador emitirá erro imediato.",
            theoryCard: {
              title: "Instruções Sequenciais",
              explanation: "O processador lê e executa uma linha por vez, de cima para baixo. Cada linha altera o estado da memória para a linha seguinte.",
              exampleSnippet: "1. Pegar o copo\n2. Encher de água\n3. Beber\n(Inverter a ordem 2 e 1 derramaria água no chão!)",
              keyTakeaway: "A precisão da ordem determina o sucesso do algoritmo."
            },
            exercises: [
              {
                id: "c4-ex-1",
                type: "token_reordering",
                title: "Ordenando Instruções do Robô",
                instruction: "Toque nos blocos para ordenar os passos da rotina matinal do robô:",
                hints: {
                  concept: "Identifique qual ação depende da anterior. O robô precisa acordar antes de se levantar e iniciar as tarefas.",
                  example: "Exemplo: 1. Acordar -> 2. Levantar -> 3. Tomar Café -> 4. Estudar Código",
                  detailed: "A ordem lógica correta é: Acordar -> Levantar -> Tomar Cafe -> Estudar Codigo."
                },
                tokenData: {
                  prompt: "Ordene a rotina matinal correta:",
                  targetTokens: ["Acordar", "Levantar", "Tomar Cafe", "Estudar Codigo"],
                  availableTokens: ["Estudar Codigo", "Dormir", "Acordar", "Tomar Cafe", "Levantar"]
                }
              },
              {
                id: "c4-ex-2",
                type: "bug_hunter",
                title: "Encontre a Falha no Algoritmo de Saque",
                instruction: "Toque na linha do algoritmo que comete uma falha crítica de ordem lógica:",
                hints: {
                  concept: "Pense na lógica do mundo real: o caixa eletrônico nunca pode entregar o dinheiro antes de conferir se a conta possui saldo!",
                  example: "Primeiro: conferir se tem saldo na conta. Depois: entregar o dinheiro ao cliente.",
                  detailed: "A Linha 2 entrega o dinheiro antes mesmo de validar o saldo na Linha 3. Isso permitiria saques sem ter dinheiro na conta!"
                },
                bugData: {
                  prompt: "Algoritmo de saque no caixa bancário:",
                  codeLines: [
                    "Linha 1: Cliente digita o valor desejado: R$ 200",
                    "Linha 2: Caixa entrega as cédulas de dinheiro na bandeja",
                    "Linha 3: Se o saldo da conta for maior ou igual a R$ 200: desconta da conta",
                    "Linha 4: Senão: avisa na tela que o saldo é insuficiente"
                  ],
                  buggyLineIndex: 1,
                  bugExplanation: "A Linha 2 entrega as notas para o cliente antes mesmo de verificar se o saldo era suficiente.",
                  correctionOptions: [
                    {
                      id: "b-1",
                      text: "Mover a entrega de cédulas para DEPOIS da validação do saldo",
                      isCorrect: true,
                      explanation: "Perfeito! Em qualquer algoritmo, a verificação das condições deve sempre acontecer antes da liberação do resultado."
                    },
                    {
                      id: "b-2",
                      text: "Aumentar o valor do saque para R$ 500",
                      isCorrect: false,
                      explanation: "Alterar o valor numérico não conserta o erro de ordem lógica das instruções."
                    }
                  ]
                }
              },
              {
                id: "c4-ex-3",
                type: "mental_compiler",
                title: "Rastreamento Mental de Sequência",
                instruction: "Acompanhe a sequência de instruções abaixo e descubra a pontuação final:",
                hints: {
                  concept: "Siga linha por linha: comece com 10, depois some 5, e depois subtraia 2.",
                  example: "10 + 5 = 15; 15 - 2 = 13",
                  detailed: "Pontos começa em 10 -> depois soma 5 (fica 15) -> depois subtrai 2 (termina em 13)."
                },
                compilerData: {
                  prompt: "Qual será a pontuação final do jogador?",
                  codeSnippet: "1. Comece com a pontuação igual a 10\n2. O jogador avançou de fase (+5 pontos)\n3. O jogador sofreu uma falta (-2 pontos)\nQual é o total?",
                  outputOptions: [
                    {
                      id: "mc-1",
                      text: "13",
                      isCorrect: true,
                      explanation: "Exato! 10 + 5 = 15; depois 15 - 2 = 13. O computador processa exatamente assim: uma linha por vez, acumulando os resultados na memória!"
                    },
                    {
                      id: "mc-2",
                      text: "15",
                      isCorrect: false,
                      explanation: "Você esqueceu de subtrair os 2 pontos da falta na última instrução."
                    },
                    {
                      id: "mc-3",
                      text: "10",
                      isCorrect: false,
                      explanation: "A pontuação inicial foi alterada pelas instruções seguintes."
                    }
                  ]
                }
              }
            ],
            options: [
              { id: "1", text: "A ordem das instruções altera totalmente o resultado final", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "Computadores adivinham o que pensamos", isCorrect: false, explanation: "Eles seguem instruções." }
            ]
          },
          {
            id: "c4-m1-l2",
            title: "Decomposição: Dividir para Conquistar",
            duration: "6 min",
            xp: 20,
            type: "concept",
            description: "Como quebrar problemas gigantes em partes fáceis de programar.",
            content: "Para limpar uma casa, você divide por cômodos. Em software, dividimos uma tela inteira em componentes pequenos.",
            theoryCard: {
              title: "Princípio da Decomposição",
              explanation: "Nenhum programador constrói um aplicativo de uma vez só. Quebramos o problema em: autenticação, banco de dados, interface e regras de negócio.",
              keyTakeaway: "Pequenos passos simples resolvem grandes desafios."
            },
            exercises: [],
            options: [
              { id: "1", text: "Dividir problemas em partes menores facilita a resolução", isCorrect: true, explanation: "Excelente!" },
              { id: "2", text: "Tentar resolver tudo em uma única linha", isCorrect: false, explanation: "Cria confusão." }
            ]
          },
          {
            id: "c4-m1-l3",
            title: "Reconhecimento de Padrões e Abstração",
            duration: "7 min",
            xp: 25,
            type: "quiz",
            description: "Encontre repetições para não ter retrabalho no código.",
            content: "Se uma tarefa se repete muitas vezes, criamos uma função para ela.",
            theoryCard: {
              title: "Padrões em Algoritmos",
              explanation: "Ao identificar repetições em um processo, criamos estruturas reaproveitáveis que economizam linhas de código e reduzem falhas.",
              keyTakeaway: "Reconhecer padrões é o segredo da automação."
            },
            exercises: [],
            options: [
              { id: "1", text: "Padrões permitem criar funções e loops reaproveitáveis", isCorrect: true, explanation: "Correto!" },
              { id: "2", text: "Cada dia criar uma lógica aleatória", isCorrect: false, explanation: "Gera instabilidade." }
            ]
          }
        ]
      },
      {
        id: "c4-m2",
        title: "Módulo 2: Decisões com 'Se' e 'Senão' (Condições)",
        description: "Bifurcações lógicas: ensine o computador a tomar decisões.",
        order: 2,
        lessons: [
          {
            id: "c4-m2-l1",
            title: "O Poder do SE (if) e SENÃO (else)",
            duration: "6 min",
            xp: 25,
            type: "interactive",
            description: "Se a nota for maior ou igual a 6, o aluno passa; senão, recuperação.",
            content: "Condicionais testam verdades booleanas (true ou false) para escolher qual bloco de código executar.",
            theoryCard: {
              title: "Bifurcação Condicional",
              explanation: "O bloco 'if' só roda se a expressão entre parênteses for verdadeira. Se for falsa, o fluxo pula diretamente para o bloco 'else'.",
              exampleSnippet: "if (nota >= 6.0) {\n  console.log('Aprovado!');\n} else {\n  console.log('Recuperação');\n}",
              keyTakeaway: "Apenas um dos dois blocos é executado por vez."
            },
            exercises: [
              {
                id: "c4-ex-4",
                type: "token_reordering",
                title: "Mecânica 1: Montando uma Estrutura IF/ELSE",
                instruction: "Toque nos blocos para montar a verificação de maioridade legal:",
                hints: {
                  concept: "A sintaxe padrão em JavaScript/TypeScript é: if (condicao) { acao }",
                  example: "if (idade >= 18) { liberarAcesso(); }",
                  detailed: "Selecione na ordem: if -> (idade -> >= -> 18) -> { -> liberarAcesso(); -> }"
                },
                tokenData: {
                  prompt: "Monte a linha: if (idade >= 18) { liberarAcesso(); }",
                  targetTokens: ["if", "(idade", ">=", "18)", "{", "liberarAcesso();", "}"],
                  availableTokens: [">=", "}", "18)", "liberarAcesso();", "if", "(idade", "while", "{"]
                }
              },
              {
                id: "c4-ex-5",
                type: "bug_hunter",
                title: "Caça ao Bug: Condição de Temperatura",
                instruction: "Encontre o erro que impede o ventilador de ligar em dias quentes:",
                hints: {
                  concept: "Para ligar o ventilador no calor, a temperatura deve ser MAIOR que 28 graus, não menor!",
                  example: "temperatura > 28 liga o ventilador.",
                  detailed: "A Linha 2 usou o operador '<' (menor). O ventilador só ligaria se estivesse frio!"
                },
                bugData: {
                  prompt: "Código do termostato inteligente:",
                  codeLines: [
                    "Linha 1: const temperatura = 34; // Dia muito quente",
                    "Linha 2: if (temperatura < 28) {",
                    "Linha 3:   ligarVentilador();",
                    "Linha 4: } else { desligarVentilador(); }"
                  ],
                  buggyLineIndex: 1,
                  bugExplanation: "O operador '<' (menor que) na Linha 2 faz o ventilador ligar no frio e desligar no calor.",
                  correctionOptions: [
                    {
                      id: "b-c1",
                      text: "Trocar 'temperatura < 28' por 'temperatura > 28'",
                      isCorrect: true,
                      explanation: "Exato! Assim o ventilador liga quando a temperatura ultrapassa 28 graus."
                    },
                    {
                      id: "b-c2",
                      text: "Mudar a temperatura para zero",
                      isCorrect: false,
                      explanation: "Não resolve o erro de lógica relacional."
                    }
                  ]
                }
              }
            ],
            options: [
              { id: "1", text: "Se a condição for verdadeira, o if roda", isCorrect: true, explanation: "Perfeito!" },
              { id: "2", text: "O if e o else rodam ao mesmo tempo", isCorrect: false, explanation: "Apenas um roda." }
            ]
          },
          {
            id: "c4-m2-l2",
            title: "Operadores Relacionais e Lógicos (&&, ||)",
            duration: "7 min",
            xp: 20,
            type: "quiz",
            description: "Combinando regras com E (AND) e OU (OR).",
            content: "No operador E (&&), todas as condições devem ser verdadeiras. No OU (||), basta que uma seja.",
            theoryCard: {
              title: "Tabela Verdade Simples",
              explanation: "V && V = V | V && F = F\nV || F = V | F || F = F",
              keyTakeaway: "Use && para critérios cumulativos e || para alternativas."
            },
            exercises: [],
            options: [
              { id: "1", text: "No 'E' (&&), todas as condições precisam ser atendidas", isCorrect: true, explanation: "Excelente!" },
              { id: "2", text: "No 'E', uma falsa torna tudo verdadeiro", isCorrect: false, explanation: "Torna tudo falso." }
            ]
          },
          {
            id: "c4-m2-l3",
            title: "Decisões Encadeadas (else if)",
            duration: "8 min",
            xp: 25,
            type: "interactive",
            description: "Classificando semáforos: verde, amarelo ou vermelho.",
            content: "Use else if quando você tiver três ou mais caminhos possíveis.",
            theoryCard: {
              title: "Condicionais Múltiplas",
              explanation: "Se a primeira for falsa, testa a segunda. Se a segunda for falsa, cai no else final de segurança.",
              keyTakeaway: "O else if organiza múltiplas faixas de valores sem repetição de código."
            },
            exercises: [],
            options: [
              { id: "1", text: "else if permite testar novas condições intermediárias", isCorrect: true, explanation: "Correto!" },
              { id: "2", text: "Só é permitido um if por aplicativo", isCorrect: false, explanation: "Pode haver quantos forem necessários." }
            ]
          }
        ]
      },
      {
        id: "c4-m3",
        title: "Módulo 3: Repetições e Laços (Loops)",
        description: "Não repita código: ensine a máquina a iterar.",
        order: 3,
        lessons: [
          {
            id: "c4-m3-l1",
            title: "Enquanto (while) e Para (for)",
            duration: "6 min",
            xp: 20,
            type: "concept",
            description: "Dizer 'repita 10 vezes' com poucas linhas elegantes.",
            content: "Laços repetem um trecho de código enquanto uma condição for verdadeira.",
            theoryCard: {
              title: "Estruturas de Repetição",
              explanation: "O laço for possui inicialização, condição de parada e incremento. Ele evita que você escreva a mesma linha 1.000 vezes.",
              keyTakeaway: "Loops são o motor da computação em escala."
            },
            exercises: [],
            options: [
              { id: "1", text: "Loops automatizam tarefas repetitivas", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "Loops servem para quebrar o processador", isCorrect: false, explanation: "Apenas se não tiverem fim." }
            ]
          },
          {
            id: "c4-m3-l2",
            title: "O Perigo do Loop Infinito",
            duration: "7 min",
            xp: 20,
            type: "quiz",
            description: "Sempre garanta que a condição de parada será alcançada.",
            content: "Se a variável de controle nunca mudar, o programa travará a tela do usuário.",
            theoryCard: {
              title: "Critério de Parada",
              explanation: "Toda repetição precisa se aproximar do fim a cada volta (geralmente somando i++ no contador).",
              keyTakeaway: "Sem incremento, o loop rodará para sempre."
            },
            exercises: [],
            options: [
              { id: "1", text: "Incrementar o contador para alcançar a parada", isCorrect: true, explanation: "Perfeito!" },
              { id: "2", text: "Deixar o contador fixo sem mudar", isCorrect: false, explanation: "Trava o app." }
            ]
          },
          {
            id: "c4-m3-l3",
            title: "Acumuladores em Repetições",
            duration: "8 min",
            xp: 25,
            type: "interactive",
            description: "Somando valores de uma lista de notas ou compras.",
            content: "Um acumulador recebe ele mesmo mais o novo valor: total = total + item.",
            theoryCard: {
              title: "Padrão Acumulador",
              explanation: "Inicie a variável com zero antes do laço. Dentro do laço, some os novos valores a cada iteração.",
              keyTakeaway: "Acumuladores calculam somas, médias e estatísticas."
            },
            exercises: [],
            options: [
              { id: "1", text: "total = total + valor a cada volta do laço", isCorrect: true, explanation: "Muito bem!" },
              { id: "2", text: "Zerar a variável dentro do laço", isCorrect: false, explanation: "Perderia a soma anterior." }
            ]
          }
        ]
      },
      {
        id: "c4-m4",
        title: "Módulo 4: Missão Final do Robô Rover",
        description: "Programe a rota do robô para resgatar a caixa-preta.",
        order: 4,
        lessons: [
          {
            id: "c4-m4-l1",
            title: "Mapeando o Labirinto",
            duration: "8 min",
            xp: 30,
            type: "concept",
            description: "Analise as distâncias e as coordenadas no plano.",
            content: "Planeje os passos sequenciais antes de acionar os motores.",
            theoryCard: {
              title: "Navegação por Coordenadas",
              explanation: "Cada comando movimenta o robô em X e Y no mapa simulado.",
              keyTakeaway: "Planejamento prévio evita colisões."
            },
            exercises: [],
            options: [
              { id: "1", text: "Avançar 3 casas e virar à direita", isCorrect: true, explanation: "Perfeito!" },
              { id: "2", text: "Avançar às cegas", isCorrect: false, explanation: "Bateria no muro." }
            ]
          },
          {
            id: "c4-m4-l2",
            title: "Desvio Reativo de Obstáculos",
            duration: "9 min",
            xp: 35,
            type: "interactive",
            description: "Se o sensor detectar obstáculo, gire 90 graus à esquerda.",
            content: "Sensores alimentam condicionais que protegem o robô.",
            theoryCard: {
              title: "Sistemas Reativos",
              explanation: "Robôs modernos utilizam sensores de ultrassom para desviar de barreiras em tempo real.",
              keyTakeaway: "Sensores são as entradas; motores são as saídas do algoritmo."
            },
            exercises: [],
            options: [
              { id: "1", text: "if (sensor == true) desviar(); else avancar();", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "Ignorar o sensor", isCorrect: false, explanation: "Causaria acidente." }
            ]
          },
          {
            id: "c4-m4-l3",
            title: "Missão Final: O Resgate do Rover",
            duration: "10 min",
            xp: 50,
            type: "boss_mission",
            description: "Execute o algoritmo e salve a missão espacial!",
            content: "Parabéns por dominar sequências, condicionais e laços de repetição com excelência!",
            theoryCard: {
              title: "Missão Espacial Cumprida",
              explanation: "Você utilizou o ciclo completo do pensamento computacional: decomposição, reconhecimento de padrões, abstração e algoritmos.",
              keyTakeaway: "Você agora pensa com a estrutura de um programador."
            },
            exercises: [],
            options: [
              { id: "1", text: "Rover resgatado com algoritmo perfeito!", isCorrect: true, explanation: "Parabéns!" },
              { id: "2", text: "Falhar", isCorrect: false, explanation: "Você venceu!" }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // CURSO 5: PROGRAMAÇÃO PRÁTICA
  // ==========================================
  {
    id: "curso-5",
    title: "Programação Prática: Código Sem Medo com JavaScript 🚀",
    shortTitle: "Programação Prática",
    sizeMB: 1.4,
    color: "#2563EB", // Azul Royal
    secondaryColor: "#1D4ED8",
    iconName: "Code",
    focus: "Variáveis, funções, arrays e como fazer o computador trabalhar para você de verdade.",
    finalMission: "Criar uma calculadora inteligente de orçamento com dicas automáticas de economia.",
    modules: [
      {
        id: "c5-m1",
        title: "Módulo 1: Variáveis e Tipos de Dados",
        description: "Caixas de memória: guarde textos, números e booleanos.",
        order: 1,
        lessons: [
          {
            id: "c5-m1-l1",
            title: "Declarando com 'let' e 'const'",
            duration: "5 min",
            xp: 25,
            type: "interactive",
            description: "Valores que mudam (let) vs valores fixos protegidos (const).",
            content: "Em JavaScript/TypeScript: 'const pi = 3.14' nunca muda; 'let saldo = 100' pode ser modificado com depósitos e compras.",
            practicalTip: "Prefira sempre 'const'. Use 'let' apenas se você souber com certeza que o valor precisará ser reatribuído mais adiante.",
            theoryCard: {
              title: "Const vs Let em JavaScript",
              explanation: "Variáveis são como gavetas etiquetadas na memória RAM. 'const' cria uma gaveta com tampa lacrada (não permite reatribuição). 'let' permite trocar o conteúdo da gaveta a qualquer hora.",
              exampleSnippet: "const nome = 'Lucas';\nlet pontuacao = 0;\npontuacao = 10; // Permitido com let!",
              keyTakeaway: "Use const por padrão para evitar que variáveis mudem sem querer."
            },
            exercises: [
              {
                id: "c5-ex-1",
                type: "token_reordering",
                title: "Mecânica 1: Declarando uma Constante em JS",
                instruction: "Toque nos tokens para criar a constante 'app' com o valor 'CodiTech':",
                hints: {
                  concept: "A sintaxe de declaração em JavaScript é: const nomeVariavel = 'valor';",
                  example: "const curso = 'Programacao';",
                  detailed: "Selecione na ordem exata: const -> app -> = -> 'CodiTech' -> ;"
                },
                tokenData: {
                  prompt: "Monte a linha de código: const app = 'CodiTech';",
                  targetTokens: ["const", "app", "=", "'CodiTech'", ";"],
                  availableTokens: ["let", ";", "=", "'CodiTech'", "const", "app", "function"]
                }
              },
              {
                id: "c5-ex-2",
                type: "bug_hunter",
                title: "Mecânica 2: Caça ao Bug de Reatribuição em Constante",
                instruction: "Toque na linha que dispara o erro fatal de execução do JavaScript:",
                hints: {
                  concept: "Variáveis criadas com 'const' NÃO podem receber um novo valor usando o sinal de igual (=).",
                  example: "const x = 1; x = 2; // TypeError: Assignment to constant variable",
                  detailed: "A Linha 3 tenta reatribuir 'curso = 'Python'', mas a Linha 1 declarou 'curso' como const."
                },
                bugData: {
                  prompt: "Código com erro de reatribuição:",
                  codeLines: [
                    "Linha 1: const curso = 'JavaScript';",
                    "Linha 2: console.log('Curso atual: ' + curso);",
                    "Linha 3: curso = 'Python'; // Trocar de curso",
                    "Linha 4: console.log('Novo curso: ' + curso);"
                  ],
                  buggyLineIndex: 2,
                  bugExplanation: "Não é permitido reatribuir um novo valor para uma variável declarada com 'const'.",
                  correctionOptions: [
                    {
                      id: "bc-1",
                      text: "Mudar a declaração na Linha 1 de 'const curso' para 'let curso'",
                      isCorrect: true,
                      explanation: "Perfeito! 'let' permite que a variável receba novos valores ao longo da execução."
                    },
                    {
                      id: "bc-2",
                      text: "Apagar o console.log da Linha 2",
                      isCorrect: false,
                      explanation: "O console.log não causa erro; a falha é na reatribuição."
                    }
                  ]
                }
              },
              {
                id: "c5-ex-3",
                type: "mental_compiler",
                title: "Mecânica 3: Previsão de Saída: Concatenação vs Soma",
                instruction: "Preveja o que o JavaScript imprimirá na soma de textos (strings):",
                hints: {
                  concept: "Quando usamos o sinal de '+' entre textos com aspas, o JavaScript junta os caracteres em vez de somar aritmeticamente.",
                  example: "'10' + '20' vira '1020', enquanto 10 + 20 vira 30.",
                  detailed: "a = '5' e b = '3'. Por serem strings entre aspas, o resultado da concatenação é '53'."
                },
                compilerData: {
                  prompt: "Qual será o valor impresso no console?",
                  codeSnippet: "const a = '5';\nconst b = '3';\nconst resultado = a + b;\nconsole.log(resultado);",
                  outputOptions: [
                    {
                      id: "c-opt-1",
                      text: "53",
                      isCorrect: true,
                      explanation: "Exato! Em strings, o operador '+' junta os caracteres ('5' e '3' viram '53')."
                    },
                    {
                      id: "c-opt-2",
                      text: "8",
                      isCorrect: false,
                      explanation: "Para dar 8, ambas as variáveis deveriam ser números sem aspas (const a = 5; const b = 3;)."
                    },
                    {
                      id: "c-opt-3",
                      text: "15",
                      isCorrect: false,
                      explanation: "15 seria a multiplicação (5 * 3), mas o operador usado foi '+'."
                    }
                  ]
                }
              },
              {
                id: "c5-ex-slot-1",
                type: "code_slot",
                title: "Mecânica 4: Complete o Comando (Code Slot)",
                instruction: "Complete a função de saída que imprime mensagens no terminal do desenvolvedor:",
                hints: {
                  concept: "O método console.log() é usado mundialmente para exibir saídas e testar valores no terminal.",
                  example: "console.log('mensagem');",
                  detailed: "Digite a palavra 'log' após 'console.' para chamar a função de impressão."
                },
                codeSlotData: {
                  prompt: "Complete a instrução console.____('Olá Mundo!')",
                  beforeSlot: "const mensagem = 'Olá Mundo!';\nconsole.",
                  afterSlot: "(mensagem);\n// Saída esperada: Olá Mundo!",
                  expectedAnswer: "log",
                  placeholder: "função",
                  prefixLines: ["const mensagem = 'Olá Mundo!';", "console."],
                  suffixLines: ["(mensagem);", "// Saída esperada: Olá Mundo!"]
                }
              }
            ],
            options: [
              { id: "1", text: "Use const para valores fixos e let para valores variáveis", isCorrect: true, explanation: "Excelente!" },
              { id: "2", text: "Chamar tudo de var ou x", isCorrect: false, explanation: "Má prática." }
            ]
          },
          {
            id: "c5-m1-l2",
            title: "Tipos de Dados Primitivos",
            duration: "6 min",
            xp: 20,
            type: "concept",
            description: "Strings, Numbers e Booleans: os tijolos de qualquer linguagem.",
            content: "Strings guardam texto ('Koda'). Numbers guardam valores matemáticos (42). Booleans guardam verdadeiro ou falso.",
            theoryCard: {
              title: "Tipos Básicos em TypeScript",
              explanation: "O TypeScript verifica se você não está tentando somar texto com número acidentalmente antes mesmo do código rodar.",
              keyTakeaway: "Tipagem forte previne bugs silenciosos em sistemas reais."
            },
            exercises: [],
            options: [
              { id: "1", text: "Strings são textos; numbers são números matemáticos", isCorrect: true, explanation: "Correto!" },
              { id: "2", text: "O número 5 é igual ao texto 'cinco'", isCorrect: false, explanation: "São tipos diferentes." }
            ]
          },
          {
            id: "c5-m1-l3",
            title: "Template Strings com Crases",
            duration: "7 min",
            xp: 25,
            type: "interactive",
            description: "Mescle variáveis e textos elegantes com crase (`Olá ${nome}`).",
            content: "Template literals tornam a interpolação limpa sem usar dezenas de sinais de mais (+).",
            theoryCard: {
              title: "Interpolação com Template Strings",
              explanation: "Basta envolver a frase com crases (`) e colocar as variáveis dentro de ${variavel}.",
              exampleSnippet: "const aluno = 'Carlos';\nconsole.log(`Parabéns, ${aluno}!`);",
              keyTakeaway: "Código mais legível e profissional."
            },
            exercises: [],
            options: [
              { id: "1", text: "Permite interpolar variáveis dentro do texto usando ${}", isCorrect: true, explanation: "Muito bem!" },
              { id: "2", text: "Crase só serve para errar na digitação", isCorrect: false, explanation: "É um recurso moderno." }
            ]
          }
        ]
      },
      {
        id: "c5-m2",
        title: "Módulo 2: Funções: As Pequenas Fábricas de Código",
        description: "Escreva uma vez, reutilize em qualquer lugar do aplicativo.",
        order: 2,
        lessons: [
          {
            id: "c5-m2-l1",
            title: "Entrada (Parâmetros) e Saída (Return)",
            duration: "6 min",
            xp: 25,
            type: "interactive",
            description: "Uma função recebe ingredientes e entrega o prato pronto.",
            content: "function somar(a: number, b: number) { return a + b; }",
            theoryCard: {
              title: "Anatomia de uma Função",
              explanation: "Uma função recebe dados pelos parâmetros, processa a lógica internamente e devolve a resposta através da palavra 'return'.",
              exampleSnippet: "function dobro(n: number) {\n  return n * 2;\n}\nconst res = dobro(5); // res vale 10",
              keyTakeaway: "Funções encapsulam responsabilidades e facilitam testes."
            },
            exercises: [
              {
                id: "c5-ex-4",
                type: "token_reordering",
                title: "Mecânica 1: Montando uma Arrow Function",
                instruction: "Toque nos blocos para estruturar a função 'dobro' moderna:",
                hints: {
                  concept: "Arrow functions usam a sintaxe: const nome = (parametro) => retorno;",
                  example: "const triplo = (x) => x * 3;",
                  detailed: "Selecione na ordem: const -> dobro -> = -> (n) -> => -> n * 2;"
                },
                tokenData: {
                  prompt: "Monte a arrow function: const dobro = (n) => n * 2;",
                  targetTokens: ["const", "dobro", "=", "(n)", "=>", "n * 2;"],
                  availableTokens: ["=>", "function", "n * 2;", "const", "(n)", "dobro", "="]
                }
              },
              {
                id: "c5-ex-5",
                type: "mental_compiler",
                title: "Mecânica 3: Previsão de Saída com Função e Desconto",
                instruction: "Acompanhe a chamada da função calcularDesconto e preveja o valor final:",
                hints: {
                  concept: "A função calcula valor - desconto. valor = 100 e desconto = 15.",
                  example: "100 - 15 = 85.",
                  detailed: "calcularDesconto(100, 15) retorna 100 - 15, ou seja, 85."
                },
                compilerData: {
                  prompt: "O que será impresso no console?",
                  codeSnippet: "function calcularDesconto(preco, desc) {\n  return preco - desc;\n}\n\nconst total = calcularDesconto(100, 15);\nconsole.log(total);",
                  outputOptions: [
                    {
                      id: "fn-1",
                      text: "85",
                      isCorrect: true,
                      explanation: "Correto! 100 menos 15 resulta em 85."
                    },
                    {
                      id: "fn-2",
                      text: "100",
                      isCorrect: false,
                      explanation: "O desconto de 15 foi subtraído dentro da função."
                    },
                    {
                      id: "fn-3",
                      text: "115",
                      isCorrect: false,
                      explanation: "Houve subtração, não adição."
                    }
                  ]
                }
              }
            ],
            options: [
              { id: "1", text: "A função recebe parâmetros e devolve com return", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "Funções apagam dados", isCorrect: false, explanation: "Elas processam dados." }
            ]
          },
          {
            id: "c5-m2-l2",
            title: "Arrow Functions (=>) e Callbacks",
            duration: "7 min",
            xp: 20,
            type: "quiz",
            description: "A sintaxe moderna do React e TypeScript.",
            content: "Funções flecha são compactas e amplamente utilizadas em handlers de clique.",
            theoryCard: {
              title: "A Flecha Moderna (=>)",
              explanation: "Substitui a palavra function por => após os parâmetros, permitindo retornos implícitos em uma linha.",
              keyTakeaway: "Padrão de ouro em desenvolvimento React e mobile."
            },
            exercises: [],
            options: [
              { id: "1", text: "Sintaxe moderna e enxuta para callbacks no React", isCorrect: true, explanation: "Perfeito!" },
              { id: "2", text: "A flecha aponta a direção do mouse", isCorrect: false, explanation: "É notação de código." }
            ]
          },
          {
            id: "c5-m2-l3",
            title: "Ramificações: Python e Java",
            duration: "8 min",
            xp: 25,
            type: "interactive",
            description: "Para onde ir depois do JavaScript: IA com Python ou Backend com Java.",
            content: "A lógica que você aprende aqui se aplica 100% em qualquer linguagem profissional.",
            theoryCard: {
              title: "Poliglotismo na Computação",
              explanation: "Aprender bem os fundamentos (variáveis, loops, funções) permite aprender a sintaxe de Python em um único fim de semana.",
              keyTakeaway: "A base lógica é perpétua."
            },
            exercises: [],
            options: [
              { id: "1", text: "Dominar a lógica facilita migrar para Python e Java", isCorrect: true, explanation: "Excelente!" },
              { id: "2", text: "É proibido aprender duas linguagens", isCorrect: false, explanation: "Incentivamos a evolução contínua." }
            ]
          }
        ]
      },
      {
        id: "c5-m3",
        title: "Módulo 3: Listas (Arrays) e Métodos Modernos",
        description: "Manipulação de dados estruturados com .filter() e .map().",
        order: 3,
        lessons: [
          {
            id: "c5-m3-l1",
            title: "Arrays: Listas com Índice Zero",
            duration: "6 min",
            xp: 20,
            type: "concept",
            description: "O primeiro elemento fica em lista[0].",
            content: "Arrays agrupam elementos ordenados acessíveis por índice numérico.",
            theoryCard: {
              title: "Indexação em Arrays",
              explanation: "Em linguagens derivadas do C, o índice representa o deslocamento a partir do início da memória. Por isso o primeiro elemento tem deslocamento zero (índice 0).",
              keyTakeaway: "O último elemento fica em array.length - 1."
            },
            exercises: [],
            options: [
              { id: "1", text: "O primeiro elemento fica no índice 0", isCorrect: true, explanation: "Correto!" },
              { id: "2", text: "O primeiro fica no índice 1", isCorrect: false, explanation: "Fica em 0." }
            ]
          },
          {
            id: "c5-m3-l2",
            title: "Objetos: Chave e Valor",
            duration: "7 min",
            xp: 20,
            type: "quiz",
            description: "Modelando dados reais como { nome: 'Lucas', xp: 350 }.",
            content: "Objetos agrupam propriedades correlacionadas em um registro único.",
            theoryCard: {
              title: "Objetos JSON / JS",
              explanation: "Cada propriedade possui um identificador (chave) e um dado correspondente (valor).",
              keyTakeaway: "Objetos representam o estado dos dados no app."
            },
            exercises: [],
            options: [
              { id: "1", text: "Agrupam propriedades relacionadas em pares chave-valor", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "Só guardam números negativos", isCorrect: false, explanation: "Guardam qualquer tipo." }
            ]
          },
          {
            id: "c5-m3-l3",
            title: "Filtros Funcionais com .filter()",
            duration: "8 min",
            xp: 25,
            type: "interactive",
            description: "Selecione despesas maiores que R$ 50 sem loops manuais.",
            content: "O método .filter() devolve uma nova lista contendo apenas os itens que passaram no teste lógico.",
            theoryCard: {
              title: "Programação Funcional",
              explanation: "O .filter() roda uma função de teste para cada item. Se o teste devolver true, o item é mantido na nova lista.",
              keyTakeaway: "Imutabilidade: o array original permanece intacto."
            },
            exercises: [],
            options: [
              { id: "1", text: ".filter() gera uma nova lista apenas com os itens aprovados", isCorrect: true, explanation: "Muito bem!" },
              { id: "2", text: "Apaga a lista inteira", isCorrect: false, explanation: "Preserva os dados." }
            ]
          }
        ]
      },
      {
        id: "c5-m4",
        title: "Módulo 4: Missão Final da Calculadora de Despesas",
        description: "Construa seu primeiro aplicativo útil em JavaScript puro!",
        order: 4,
        lessons: [
          {
            id: "c5-m4-l1",
            title: "Estruturando os Gastos do Mês",
            duration: "8 min",
            xp: 30,
            type: "concept",
            description: "Crie a lista de objetos com categoria e valor.",
            content: "const despesas = [{ item: 'Aluguel', valor: 500 }, { item: 'Net', valor: 90 }];",
            theoryCard: {
              title: "Estruturação de Dados de Entrada",
              explanation: "Organizar as despesas em uma lista de objetos facilita a soma cumulativa.",
              keyTakeaway: "Bons dados geram códigos simples."
            },
            exercises: [],
            options: [
              { id: "1", text: "Lista de objetos pronta para cálculo de balanço", isCorrect: true, explanation: "Perfeito!" },
              { id: "2", text: "Texto corrido sem separação", isCorrect: false, explanation: "Inviabilizaria cálculos." }
            ]
          },
          {
            id: "c5-m4-l2",
            title: "Calculando o Total com Função Acumuladora",
            duration: "9 min",
            xp: 35,
            type: "interactive",
            description: "Some todos os valores da lista usando um laço for.",
            content: "Una variáveis, laços e funções em uma rotina completa.",
            theoryCard: {
              title: "Cálculo de Balanço",
              explanation: "Itere sobre a lista de despesas somando cada item.valor à variável total.",
              keyTakeaway: "União harmônica de todos os conceitos aprendidos."
            },
            exercises: [],
            options: [
              { id: "1", text: "Somar item.valor ao total a cada iteração", isCorrect: true, explanation: "Excelente!" },
              { id: "2", text: "Multiplicar tudo pelo ano", isCorrect: false, explanation: "Resultado incorreto." }
            ]
          },
          {
            id: "c5-m4-l3",
            title: "Missão Final: Dicas Inteligentes de Economia",
            duration: "10 min",
            xp: 50,
            type: "boss_mission",
            description: "Conclua a calculadora com alertas de orçamento e graduação no Curso 5!",
            content: "Parabéns por programar seu primeiro software com lógica, condicionais e cálculos reais!",
            theoryCard: {
              title: "Programador Graduado",
              explanation: "Você construiu uma aplicação de ponta a ponta com variáveis, tipos, funções, laços e regras de negócio inteligentes.",
              keyTakeaway: "Você está pronto para voar alto no CODITEC 2026!"
            },
            exercises: [],
            options: [
              { id: "1", text: "Calculadora concluída com alertas preventivos!", isCorrect: true, explanation: "Parabéns!" },
              { id: "2", text: "Desistir", isCorrect: false, explanation: "Você venceu a jornada!" }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // CURSO 1: TECNOLOGIA NO DIA A DIA
  // ==========================================
  {
    id: "curso-1",
    title: "Tecnologia no Dia a Dia: Do Zero ao Hardware 💻",
    shortTitle: "Tecnologia no Dia a Dia",
    sizeMB: 0.9,
    color: "#0284C7", // Azul Celeste
    secondaryColor: "#0369A1",
    iconName: "Monitor",
    focus: "Hardware, software e por que reiniciar resolve 99% dos seus problemas.",
    finalMission: "Montar e configurar o PC perfeito da Dona Maria sem gastar uma fortuna em peças inúteis.",
    modules: [
      {
        id: "c1-m1",
        title: "Módulo 1: O Que é Computador e Dispositivos?",
        description: "Descubra as partes essenciais: hardware, software e memória.",
        order: 1,
        lessons: [
          {
            id: "c1-m1-l1",
            title: "Hardware vs Software",
            duration: "6 min",
            xp: 25,
            type: "concept",
            description: "Aprenda a diferença fundamental entre peças físicas e os programas que as controlam.",
            content: "Hardware é todo componente físico que você pode tocar (a tela, o processador, a bateria e os cabos). Software é a parte lógica e invisível: o sistema operacional, os aplicativos e as linhas de código que dizem ao hardware exatamente como agir. Sem software, o aparelho mais moderno do mundo é apenas um bloco de metal e vidro sem utilidade.",
            practicalTip: "A regra de ouro: Hardware executa e quebra se cair; Software comanda e atualiza pela internet.",
            theoryCard: {
              title: "Físico vs Lógico",
              explanation: "Pense no corpo humano: o Hardware é o corpo (olhos, pernas, cérebro físico); o Software são os pensamentos, a linguagem e as memórias que orientam cada movimento. No smartphone, o Hardware é a tela touch e o chip; o Software é o WhatsApp e o YouTube.",
              exampleSnippet: "Hardware: Tela touch de vidro, Bateria, Sensor da Câmera\nSoftware: Aplicativo WhatsApp, Navegador Chrome, Sistema Android\nRegra: O Software dá ordens; o Hardware executa o trabalho físico.",
              keyTakeaway: "Hardware é a estrutura física que você toca; Software é a inteligência lógica que faz tudo funcionar."
            },
            exercises: [
              {
                id: "c1-ex-1",
                type: "multiple_choice",
                title: "Identificando Hardware no Cotidiano",
                instruction: "Qual das opções abaixo representa um componente de HARDWARE do seu aparelho?",
                hints: {
                  concept: "Hardware é aquilo que possui matéria física e pode ser tocado com as mãos.",
                  example: "Se cair no chão e quebrar a peça física, era hardware.",
                  detailed: "O vidro da tela e a bateria são peças físicas fabricadas em indústrias, portanto são hardware."
                },
                options: [
                  {
                    id: "opt-h1",
                    text: "A tela de vidro e a bateria recarregável do smartphone",
                    isCorrect: true,
                    explanation: "Exato! São componentes físicos palpáveis, peças que compõem o hardware do aparelho."
                  },
                  {
                    id: "opt-h2",
                    text: "O aplicativo do WhatsApp instalado",
                    isCorrect: false,
                    explanation: "O WhatsApp é um software: um programa composto por códigos lógicos, não uma peça física."
                  },
                  {
                    id: "opt-h3",
                    text: "O algoritmo que recomenda vídeos no YouTube",
                    isCorrect: false,
                    explanation: "Algoritmos e recomendações são softwares rodando na nuvem, não peças que você toca."
                  }
                ]
              },
              {
                id: "c1-ex-2",
                type: "token_reordering",
                title: "Camadas do Celular: Do Físico ao Usuário",
                instruction: "Ordene as camadas tecnológicas da base física até o que você enxerga na tela:",
                hints: {
                  concept: "A peça física fica na base, o sistema gerencia no meio, e o aplicativo interage com você no topo.",
                  example: "Peça de metal -> Sistema que controla -> App que você usa",
                  detailed: "1. Hardware (Peça Física) -> 2. Sistema Operacional (Gerente) -> 3. Aplicativo (Software Final)."
                },
                tokenData: {
                  prompt: "Ordene as camadas de funcionamento:",
                  targetTokens: ["Hardware (Peça Física)", "Sistema Operacional", "Aplicativo (Software)"],
                  availableTokens: ["Aplicativo (Software)", "Hardware (Peça Física)", "Sistema Operacional"]
                }
              },
              {
                id: "c1-ex-3",
                type: "multiple_choice",
                title: "Diagnóstico no Mundo Real",
                instruction: "Se a tela de vidro do celular trincou ao cair, mas você continua ouvindo as notificações de áudio chegando perfeitamente, o que aconteceu?",
                hints: {
                  concept: "Separe o dano na estrutura física de vidro do funcionamento dos programas internos.",
                  example: "O som continua saindo e as mensagens chegam; o software continua vivo.",
                  detailed: "Houve dano no Hardware (vidro da tela), enquanto o Software e o processador continuam operando normalmente."
                },
                options: [
                  {
                    id: "opt-d1",
                    text: "O Hardware da tela foi danificado, mas o Software continua funcionando internamente",
                    isCorrect: true,
                    explanation: "Perfeito! A peça física da tela quebrou, mas o sistema e os apps continuam executando."
                  },
                  {
                    id: "opt-d2",
                    text: "O software de mensagens foi apagado pela queda física",
                    isCorrect: false,
                    explanation: "Quedas não apagam arquivos de software, danificam os componentes de hardware."
                  },
                  {
                    id: "opt-d3",
                    text: "A internet foi cancelada automaticamente pelo celular",
                    isCorrect: false,
                    explanation: "A conexão depende do sinal e do chip, não do vidro da tela estar trincado."
                  }
                ]
              }
            ],
            options: [
              { id: "1", text: "Hardware é a peça física; software é o programa", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "Hardware é o app WhatsApp", isCorrect: false, explanation: "WhatsApp é software." }
            ]
          },
          {
            id: "c1-m1-l2",
            title: "Memória RAM vs Armazenamento",
            duration: "7 min",
            xp: 25,
            type: "interactive",
            description: "A mesa de trabalho ultrarrápida vs o armário de arquivos permanentes.",
            content: "Todo aparelho digital possui duas memórias distintas. A Memória RAM é como uma mesa de escritório: ultrarrápida e temporária. Tudo o que você está usando agora (apps abertos, abas do navegador) fica na RAM. Quando o celular desliga, a RAM esvazia por completo (ela é volátil). Já o Armazenamento (SSD ou memória flash) é o seu armário permanente: guarda suas fotos, vídeos e arquivos com total segurança mesmo com o celular desligado por meses.",
            practicalTip: "Celular travando ao alternar entre apps? É falta de RAM. Celular avisando 'memória cheia' ao tirar foto? É falta de Armazenamento permanente.",
            theoryCard: {
              title: "A Mesa de Trabalho vs O Armário",
              explanation: "Imagine estudar com uma mesa pequena: cabem apenas 2 livros abertos. Se abrir o 3º, precisa fechar um. Isso é pouca RAM! Já o armário guarda 100 livros empilhados para o ano todo. Ter mais RAM permite alternar entre jogos, WhatsApp e vídeos instantaneamente sem recarregar nada.",
              exampleSnippet: "RAM: 4 GB a 8 GB (Super rápida, zera ao desligar o celular)\nArmazenamento: 64 GB a 256 GB (Guarda fotos e apps para sempre)\nRegra: RAM garante velocidade imediata; Armazenamento garante espaço duradouro.",
              keyTakeaway: "A RAM é a mesa temporária dos apps abertos; o Armazenamento é o armário seguro de arquivos permanentes."
            },
            exercises: [
              {
                id: "c1-ex-4",
                type: "multiple_choice",
                title: "A Função da Memória RAM",
                instruction: "Por que um smartphone com maior quantidade de memória RAM roda vários aplicativos sem lentidão?",
                hints: {
                  concept: "Lembre-se da analogia da mesa de trabalho: mais espaço permite manter mais coisas abertas ao mesmo tempo.",
                  example: "Na RAM maior, os apps não precisam fechar e reabrir toda vez que você troca de tela.",
                  detailed: "A RAM armazena o estado ativo dos apps em segundo plano para retorno instantâneo."
                },
                options: [
                  {
                    id: "opt-r1",
                    text: "Porque mantém vários aplicativos prontos para uso sem precisar recarregar tudo do zero",
                    isCorrect: true,
                    explanation: "Perfeito! A RAM guarda o estado ativo dos apps abertos, permitindo alternar sem recarregamentos."
                  },
                  {
                    id: "opt-r2",
                    text: "Porque faz a bateria durar duas semanas sem recarregar",
                    isCorrect: false,
                    explanation: "A RAM não gera energia elétrica; ela processa dados em alta velocidade."
                  },
                  {
                    id: "opt-r3",
                    text: "Porque apaga automaticamente fotos antigas para liberar espaço",
                    isCorrect: false,
                    explanation: "A RAM não apaga seus arquivos pessoais salvos no armazenamento."
                  }
                ]
              },
              {
                id: "c1-ex-5",
                type: "token_reordering",
                title: "Hierarquia de Velocidade das Memórias",
                instruction: "Ordene as memórias da mais rápida e volátil para a mais permanente:",
                hints: {
                  concept: "Comece pela mesa de trabalho imediata, passe pelo armário do celular e finalize na cópia remota.",
                  example: "Mesa (RAM) -> Armário (SSD) -> Nuvem (Internet)",
                  detailed: "1. Memória RAM (Mesa Volátil) -> 2. Armazenamento SSD (Armário Local) -> 3. Backup na Nuvem (Servidor Remoto)."
                },
                tokenData: {
                  prompt: "Ordene da mais imediata para a mais permanente:",
                  targetTokens: ["Memória RAM (Mesa Volátil)", "Armazenamento SSD (Armário Local)", "Backup na Nuvem (Servidor Remoto)"],
                  availableTokens: ["Backup na Nuvem (Servidor Remoto)", "Memória RAM (Mesa Volátil)", "Armazenamento SSD (Armário Local)"]
                }
              },
              {
                id: "c1-ex-6",
                type: "multiple_choice",
                title: "Situação Real: Bateria Zerada",
                instruction: "Você estava digitando um texto e a bateria do celular esgotou repentinamente. Ao recarregar e ligar o celular horas depois, suas fotos de viagens de 2 anos atrás continuam intactas. Por que elas não sumiram?",
                hints: {
                  concept: "Identifique qual das duas memórias guarda dados de forma não-volátil (mesmo sem eletricidade).",
                  example: "Fotos e documentos residem no chip de armazenamento flash/SSD permanente.",
                  detailed: "O Armazenamento SSD não é volátil: ele preserva os dados físicos sem precisar de carga de bateria contínua."
                },
                options: [
                  {
                    id: "opt-s1",
                    text: "Porque as fotos estavam guardadas no Armazenamento Permanente (SSD), que não perde dados sem energia",
                    isCorrect: true,
                    explanation: "Exato! O SSD retém fotos, vídeos e arquivos permanentemente mesmo com o aparelho 100% descarregado."
                  },
                  {
                    id: "opt-s2",
                    text: "Porque a Memória RAM reteve as fotos congeladas no vidro da tela",
                    isCorrect: false,
                    explanation: "A RAM zera completamente no momento em que a energia é cortada."
                  },
                  {
                    id: "opt-s3",
                    text: "Porque o cabo do carregador salvou as fotos enquanto carregava",
                    isCorrect: false,
                    explanation: "O cabo apenas fornece eletricidade; a gravação permanente ocorre no chip de armazenamento."
                  }
                ]
              }
            ],
            options: [
              { id: "1", text: "RAM é rápida e temporária; armazenamento guarda para sempre", isCorrect: true, explanation: "Perfeito!" },
              { id: "2", text: "RAM guarda fotos sem energia", isCorrect: false, explanation: "RAM é volátil." }
            ]
          },
          {
            id: "c1-m1-l3",
            title: "Sistemas Operacionais no Cotidiano",
            duration: "8 min",
            xp: 30,
            type: "interactive",
            description: "Windows, Android, Linux e iOS: entenda o papel do maestro de todo aparelho.",
            content: "O Sistema Operacional (SO) é o gerente supremo do dispositivo. Sem ele, nenhum aplicativo conseguiria acessar a tela, o microfone, a câmera ou o sinal de internet. Quando você clica para gravar um áudio ou tirar uma foto, o aplicativo não fala direto com o hardware; ele solicita ao Sistema Operacional. O SO valida suas permissões de privacidade, comanda a lente da câmera, aloca a memória e devolve a foto tratada para o app. É ele também que gerencia a bateria para que nenhum app gaste sua carga escondido.",
            practicalTip: "Avisos de 'Atualização de Sistema' não servem apenas para mudar cores: eles fecham brechas de segurança críticas que golpistas usam para invadir telefones.",
            theoryCard: {
              title: "O Maestro do Aparelho",
              explanation: "Imagine uma orquestra com dezenas de instrumentos: se todos tocassem ao mesmo tempo sem regência, viraria um barulho caótico. O Sistema Operacional é o maestro: ele decide quando a tela acende, quanto de bateria cada app pode gastar e garante que o WhatsApp não leia seus dados bancários sem autorização.",
              exampleSnippet: "1. Você toca no botão 'Tirar Foto' no app\n2. O app pede autorização ao Sistema Operacional (Android/iOS)\n3. O SO confere se você permitiu o uso da câmera nas configurações\n4. O SO energiza o chip da câmera e captura a imagem\n5. O SO entrega a foto com segurança para o app exibir na tela",
              keyTakeaway: "O Sistema Operacional é a fundação: ele comanda o hardware, protege sua privacidade e permite que todos os apps funcionem em harmonia."
            },
            exercises: [
              {
                id: "c1-ex-7",
                type: "multiple_choice",
                title: "O Papel Central do Sistema Operacional",
                instruction: "Qual é a principal responsabilidade do Sistema Operacional em um smartphone ou computador?",
                hints: {
                  concept: "Pense na analogia do maestro ou gerente geral: ele está entre o hardware e todos os aplicativos.",
                  example: "Sem o SO, o aplicativo não consegue nem ligar a tela nem acionar a câmera.",
                  detailed: "O Sistema Operacional gerencia todos os recursos de hardware e coordena os aplicativos com segurança."
                },
                options: [
                  {
                    id: "opt-so1",
                    text: "Gerenciar os componentes de hardware e coordenar o funcionamento seguro de todos os aplicativos",
                    isCorrect: true,
                    explanation: "Exato! O SO é o elo fundamental que controla hardware, bateria, memória e permissões de apps."
                  },
                  {
                    id: "opt-so2",
                    text: "Apenas exibir imagens bonitas na tela de bloqueio",
                    isCorrect: false,
                    explanation: "O visual é só a casca exterior; a função real do SO é gerenciar o hardware e a segurança do aparelho."
                  },
                  {
                    id: "opt-so3",
                    text: "Substituir a necessidade de ter internet para baixar vídeos",
                    isCorrect: false,
                    explanation: "O SO gerencia a placa de rede, mas não cria conexão de internet mágica sem operadora ou Wi-Fi."
                  }
                ]
              },
              {
                id: "c1-ex-8",
                type: "token_reordering",
                title: "Fluxo Seguro de Gravação de Áudio",
                instruction: "Ordene os passos que o Sistema Operacional executa quando você grava um áudio no mensageiro:",
                hints: {
                  concept: "O app pede autorização -> o SO valida a permissão -> o microfone captura o som -> o arquivo é entregue ao app.",
                  example: "Pedido de acesso -> Validação de privacidade -> Gravação física -> Entrega segura",
                  detailed: "1. App solicita acesso ao microfone -> 2. Sistema Operacional verifica a permissão -> 3. Microfone físico grava as ondas sonoras -> 4. SO entrega o áudio processado ao app."
                },
                tokenData: {
                  prompt: "Ordene o caminho da gravação de áudio:",
                  targetTokens: [
                    "App solicita acesso ao microfone",
                    "Sistema Operacional valida permissão",
                    "Microfone físico grava o som",
                    "SO entrega o áudio ao aplicativo"
                  ],
                  availableTokens: [
                    "SO entrega o áudio ao aplicativo",
                    "Microfone físico grava o som",
                    "App solicita acesso ao microfone",
                    "Sistema Operacional valida permissão"
                  ]
                }
              },
              {
                id: "c1-ex-9",
                type: "multiple_choice",
                title: "Segurança e Atualizações",
                instruction: "Seu aparelho notifica que há uma nova 'Atualização de Sistema Operacional' recomendada pelo fabricante. Qual é a razão mais importante para realizar essa atualização?",
                hints: {
                  concept: "Pense na proteção dos seus dados, senhas e conta bancária contra golpistas e vírus.",
                  example: "Sistemas desatualizados contêm falhas já conhecidas por criminosos digitais.",
                  detailed: "Atualizações de sistema corrigem brechas de segurança recém-descobertas e aumentam a estabilidade do aparelho."
                },
                options: [
                  {
                    id: "opt-att1",
                    text: "Corrigir brechas de segurança críticas contra invasões e melhorar a estabilidade do aparelho",
                    isCorrect: true,
                    explanation: "Perfeito! Manter o Sistema Operacional atualizado é a principal defesa contra vírus e invasões de privacidade."
                  },
                  {
                    id: "opt-att2",
                    text: "Apagar todas as suas conversas antigas para liberar espaço",
                    isCorrect: false,
                    explanation: "Atualizações oficiais preservam seus dados pessoais e fotos."
                  },
                  {
                    id: "opt-att3",
                    text: "É apenas uma mudança estética obrigatória sem nenhum benefício prático",
                    isCorrect: false,
                    explanation: "Atualizações contêm patches de segurança indispensáveis para fechar vulnerabilidades do sistema."
                  }
                ]
              }
            ],
            options: [
              { id: "1", text: "Sistema base que gerencia o hardware e apps", isCorrect: true, explanation: "Correto!" },
              { id: "2", text: "Apenas um jogo casual", isCorrect: false, explanation: "É a fundação do computador." }
            ]
          }
        ]
      },
      {
        id: "c1-m2",
        title: "Módulo 2: Arquivos, Pastas e Extensões",
        description: "Organize sua vida digital sem perder documentos importantes.",
        order: 2,
        lessons: [
          {
            id: "c1-m2-l1",
            title: "Estrutura de Pastas e Caminhos",
            duration: "6 min",
            xp: 20,
            type: "concept",
            description: "Como hierarquizar pastas no celular e computador.",
            content: "Pastas funcionam como gavetas organizadas para evitar acúmulo desordenado em Downloads.",
            theoryCard: {
              title: "Hierarquia de Pastas",
              explanation: "Pastas e subpastas mantêm arquivos fáceis de achar e evitam exclusões acidentais.",
              keyTakeaway: "Organização digital poupa horas de busca."
            },
            exercises: [],
            options: [
              { id: "1", text: "Subpastas categorizadas facilitam encontrar arquivos", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "Deixar tudo misturado em Downloads", isCorrect: false, explanation: "Gera desordem." }
            ]
          },
          {
            id: "c1-m2-l2",
            title: "Desvendando Extensões (.pdf, .jpg, .zip)",
            duration: "7 min",
            xp: 25,
            type: "quiz",
            description: "Identifique o tipo de arquivo antes de clicar.",
            content: "A extensão indica o formato e o aplicativo que deve abrir o arquivo.",
            theoryCard: {
              title: "Extensões de Arquivo",
              explanation: "Cuidado com arquivos com extensões suspeitas como fatura.pdf.exe, que são programas disfarçados de texto.",
              keyTakeaway: "Extensão revela o tipo real de dados."
            },
            exercises: [],
            options: [
              { id: "1", text: ".pdf é documento fixo de leitura e formulário", isCorrect: true, explanation: "Muito bem!" },
              { id: "2", text: ".pdf é vídeo em alta definição", isCorrect: false, explanation: "É documento." }
            ]
          },
          {
            id: "c1-m2-l3",
            title: "Backup Local e Compactação",
            duration: "8 min",
            xp: 25,
            type: "interactive",
            description: "Como compactar arquivos e duplicar cópias de segurança.",
            content: "Compactar em .zip reduz o peso dos arquivos antes de enviar ou salvar em pendrive.",
            theoryCard: {
              title: "Compactação sem Perdas",
              explanation: "O formato .zip agrupa dezenas de documentos em um pacote leve ideal para economia de dados.",
              keyTakeaway: "Menos peso no download e no armazenamento."
            },
            exercises: [],
            options: [
              { id: "1", text: "Junta vários arquivos e economiza espaço", isCorrect: true, explanation: "Correto!" },
              { id: "2", text: "Apaga metade dos dados", isCorrect: false, explanation: "Compactação preserva tudo." }
            ]
          }
        ]
      },
      {
        id: "c1-m3",
        title: "Módulo 3: Armazenamento e Limpeza",
        description: "Libere espaço sem apagar o que é importante.",
        order: 3,
        lessons: [
          {
            id: "c1-m3-l1",
            title: "Identificando o Cache no Celular",
            duration: "6 min",
            xp: 20,
            type: "concept",
            description: "O que é cache temporário acumulado pelos aplicativos.",
            content: "Limpar o cache libera gigabytes sem apagar suas fotos ou conversas pessoais.",
            theoryCard: {
              title: "Memória Cache",
              explanation: "Rascunhos temporários que os navegadores guardam para acelerar carregamentos. Podem ser limpos periodicamente.",
              keyTakeaway: "Limpeza de cache restaura espaço sem perder contas."
            },
            exercises: [],
            options: [
              { id: "1", text: "Limpar cache libera espaço sem remover dados essenciais", isCorrect: true, explanation: "Perfeito!" },
              { id: "2", text: "Limpar cache apaga o WhatsApp para sempre", isCorrect: false, explanation: "Não apaga." }
            ]
          },
          {
            id: "c1-m3-l2",
            title: "Nuvem vs Pendrive/Cartão SD",
            duration: "7 min",
            xp: 20,
            type: "quiz",
            description: "Quando vale a pena guardar na nuvem ou no aparelho.",
            content: "Cartão SD e pendrive funcionam 100% offline. A nuvem exige conexão para sincronizar.",
            theoryCard: {
              title: "Armazenamento Offline vs Nuvem",
              explanation: "Para quem estuda sem sinal de internet permanente, mídias físicas locais garantem acesso ininterrupto.",
              keyTakeaway: "Combinação ideal: backup físico local + nuvem quando tiver Wi-Fi."
            },
            exercises: [],
            options: [
              { id: "1", text: "Mídia física funciona sem internet; nuvem requer rede", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "A nuvem funciona sem sinal e desligada", isCorrect: false, explanation: "Exige rede." }
            ]
          },
          {
            id: "c1-m3-l3",
            title: "Estratégia 3-2-1 de Backup",
            duration: "8 min",
            xp: 25,
            type: "interactive",
            description: "A regra de ouro dos profissionais de TI para nunca perder trabalhos.",
            content: "3 cópias dos arquivos, em 2 mídias diferentes, e 1 cópia em local externo.",
            theoryCard: {
              title: "Regra 3-2-1",
              explanation: "Se o celular quebrar ou for roubado, a cópia no pendrive garante que seu semestre não foi perdido.",
              keyTakeaway: "Quem tem uma cópia não tem nenhuma."
            },
            exercises: [],
            options: [
              { id: "1", text: "3 cópias em 2 tipos de mídia diferentes", isCorrect: true, explanation: "Excelente!" },
              { id: "2", text: "Guardar tudo em um único papel", isCorrect: false, explanation: "Risco extremo." }
            ]
          }
        ]
      },
      {
        id: "c1-m4",
        title: "Módulo 4: Missão Prática de Consolidação",
        description: "Aplique tudo o que aprendeu no desafio final com Dona Maria.",
        order: 4,
        lessons: [
          {
            id: "c1-m4-l1",
            title: "Diagnóstico do Aparelho da Dona Maria",
            duration: "8 min",
            xp: 30,
            type: "concept",
            description: "Avalie o armazenamento cheio e memória lenta.",
            content: "Otimize limpando cache, removendo apps não utilizados e movendo fotos para backup.",
            theoryCard: {
              title: "Manutenção Preventiva",
              explanation: "Dispositivos com pouco espaço ficam lentos porque o sistema precisa de espaço livre para arquivos de troca.",
              keyTakeaway: "Manter 15% de espaço livre restaura a velocidade."
            },
            exercises: [],
            options: [
              { id: "1", text: "Limpar cache e vídeos duplicados", isCorrect: true, explanation: "Excelente!" },
              { id: "2", text: "Jogar o aparelho no lixo", isCorrect: false, explanation: "Desperdício." }
            ]
          },
          {
            id: "c1-m4-l2",
            title: "Organização dos Documentos Médicos",
            duration: "9 min",
            xp: 35,
            type: "interactive",
            description: "Crie a árvore de pastas ideal para comprovantes e receitas.",
            content: "Crie pastas separadas: 'Saude', 'Contas_2026' e 'Familia'.",
            theoryCard: {
              title: "Árvore de Pastas Eficaz",
              explanation: "Categorização por ano e assunto agiliza encontrar receitas em consultas de emergência.",
              keyTakeaway: "Organização digital traz tranquilidade na vida real."
            },
            exercises: [],
            options: [
              { id: "1", text: "Pastas específicas por categoria e ano", isCorrect: true, explanation: "Muito bem!" },
              { id: "2", text: "Misturar tudo em uma pasta sem nome", isCorrect: false, explanation: "Gera confusão." }
            ]
          },
          {
            id: "c1-m4-l3",
            title: "Missão Final: Formatura do Curso 1",
            duration: "10 min",
            xp: 50,
            type: "boss_mission",
            description: "Conclua a missão de formatura do Curso 1!",
            content: "Digitalize documentos em PDF com boa nitidez e guarde cópia de segurança em pendrive.",
            theoryCard: {
              title: "Certificado do Curso 1",
              explanation: "Você dominou hardware, software, memória, sistemas operacionais e organização de arquivos.",
              keyTakeaway: "Base sólida para avançar para redes e programação."
            },
            exercises: [],
            options: [
              { id: "1", text: "Salvar em PDF nítido com cópia no pendrive", isCorrect: true, explanation: "Parabéns!" },
              { id: "2", text: "Enviar foto cortada e sem foco", isCorrect: false, explanation: "Inadequado." }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // CURSO 2: INTERNET E REDES
  // ==========================================
  {
    id: "curso-2",
    title: "Internet e Redes: Sobrevivência na Web & Nuvem 🌐",
    shortTitle: "Internet e Redes",
    sizeMB: 1.1,
    color: "#0D9488", // Ciano / Turquesa
    secondaryColor: "#0F766E",
    iconName: "Globe",
    focus: "Navegadores, downloads sem vírus e como a internet atravessa o oceano pelos cabos submarinos até o seu celular.",
    finalMission: "Navegar em alto mar digital, economizar franquia 4G/5G e baixar seus materiais sem cair em anúncios falsos.",
    modules: [
      {
        id: "c2-m1",
        title: "Módulo 1: O Que é a Internet e Como Ela Chega?",
        description: "Servidores, clientes, cabos submarinos e ondas de rádio.",
        order: 1,
        lessons: [
          {
            id: "c2-m1-l1",
            title: "Clientes e Servidores",
            duration: "5 min",
            xp: 20,
            type: "concept",
            description: "O que acontece quando você digita um site no celular.",
            content: "Seu celular é o 'cliente' pedindo uma página; o computador remoto que guarda o site é o 'servidor'.",
            theoryCard: {
              title: "Modelo Cliente-Servidor",
              explanation: "A internet é uma gigantesca teia de conversas entre clientes que requisitam e servidores que respondem.",
              keyTakeaway: "Requisitar e responder é a essência da web."
            },
            exercises: [],
            options: [
              { id: "1", text: "O celular envia pedido e o servidor responde", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "A internet fica guardada na tela do celular", isCorrect: false, explanation: "Vem de servidores remotos." }
            ]
          },
          {
            id: "c2-m1-l2",
            title: "Wi-Fi vs Dados Móveis (4G/5G)",
            duration: "6 min",
            xp: 20,
            type: "quiz",
            description: "Entenda o consumo de franquia por MB e GB.",
            content: "Vídeos em alta resolução esgotam franquias móveis em minutos. Textos e código consomem quase nada.",
            theoryCard: {
              title: "Economia de Franquia",
              explanation: "Aproveite redes Wi-Fi públicas ou da escola para baixar os módulos do CodiTech offline.",
              keyTakeaway: "Baixar com antecedência poupa dados móveis."
            },
            exercises: [],
            options: [
              { id: "1", text: "Baixar no Wi-Fi poupa franquia móvel cara", isCorrect: true, explanation: "Perfeito!" },
              { id: "2", text: "Dados móveis são infinitos e gratuitos", isCorrect: false, explanation: "São limitados." }
            ]
          },
          {
            id: "c2-m1-l3",
            title: "Modo Avião para Poupar Bateria",
            duration: "6 min",
            xp: 25,
            type: "interactive",
            description: "Como a busca por sinal fraco descarrega seu aparelho.",
            content: "Em locais com sinal zero, o modem do celular gasta o dobro de energia procurando antena.",
            theoryCard: {
              title: "Transmissor de Rádio do Celular",
              explanation: "Ativar o Modo Avião quando estiver sem sinal poupa a bateria para você continuar estudando no CodiTech offline.",
              keyTakeaway: "Modo Avião economiza bateria em viagens e áreas rurais."
            },
            exercises: [],
            options: [
              { id: "1", text: "Ativar Modo Avião evita que a busca por sinal esgote a bateria", isCorrect: true, explanation: "Muito bem!" },
              { id: "2", text: "Modo avião só funciona dentro de aviões", isCorrect: false, explanation: "Funciona em qualquer lugar." }
            ]
          }
        ]
      },
      {
        id: "c2-m2",
        title: "Módulo 2: Navegadores, Abas e URLs",
        description: "Domine links, favoritos e o modo de leitura leve.",
        order: 2,
        lessons: [
          {
            id: "c2-m2-l1",
            title: "Anatomia de uma URL Segura",
            duration: "6 min",
            xp: 20,
            type: "concept",
            description: "Protocolo HTTPS e domínios oficiais.",
            content: "O 's' em https:// significa que os dados são criptografados entre seu aparelho e o site.",
            theoryCard: {
              title: "Criptografia de Ponta a Ponta na Web",
              explanation: "O HTTPS garante que ninguém na mesma rede Wi-Fi consiga interceptar suas senhas ou mensagens.",
              keyTakeaway: "Sempre procure o cadeado e o HTTPS em logins."
            },
            exercises: [],
            options: [
              { id: "1", text: "O 's' no https indica comunicação criptografada", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "Qualquer site com ponto final é seguro", isCorrect: false, explanation: "É preciso checar o domínio." }
            ]
          },
          {
            id: "c2-m2-l2",
            title: "Gerenciando Abas Sem Travar",
            duration: "7 min",
            xp: 20,
            type: "quiz",
            description: "Use favoritos para desocupar a memória RAM.",
            content: "Ter dezenas de abas abertas consome memória e bateria em segundo plano.",
            theoryCard: {
              title: "O Custo das Abas",
              explanation: "Cada aba do Chrome roda como um processo separado na memória RAM.",
              keyTakeaway: "Use favoritos e feche abas desnecessárias."
            },
            exercises: [],
            options: [
              { id: "1", text: "Salvar links nos Favoritos alivia o celular", isCorrect: true, explanation: "Correto!" },
              { id: "2", text: "Ter 100 abas deixa a internet mais rápida", isCorrect: false, explanation: "Gera travamento." }
            ]
          },
          {
            id: "c2-m2-l3",
            title: "Modo Leitura e Bloqueio de Imagens",
            duration: "8 min",
            xp: 25,
            type: "interactive",
            description: "Economize até 80% dos dados lendo artigos em modo texto simplificado.",
            content: "O Modo Leitura remove banners publicitários pesados e scripts desnecessários.",
            theoryCard: {
              title: "Navegação Sustentável",
              explanation: "Carregar apenas o texto de uma notícia consome menos de 50 KB, contra 5 MB de uma página cheia de anúncios pesados.",
              keyTakeaway: "Menos peso, mais velocidade e economia de dados."
            },
            exercises: [],
            options: [
              { id: "1", text: "Modo Leitura economiza franquia e remove distrações", isCorrect: true, explanation: "Perfeito!" },
              { id: "2", text: "Apaga a página da internet", isCorrect: false, explanation: "Apenas limpa o layout." }
            ]
          }
        ]
      },
      {
        id: "c2-m3",
        title: "Módulo 3: Downloads Conscientes e Cache",
        description: "Baixe o que precisa sem estourar o limite mensal.",
        order: 3,
        lessons: [
          {
            id: "c2-m3-l1",
            title: "Compreendendo MB e GB",
            duration: "6 min",
            xp: 20,
            type: "concept",
            description: "1 GB = 1024 MB: calcule os custos antes de baixar.",
            content: "Livros em PDF pesam 2 MB. Módulos do CodiTech pesam cerca de 1 MB. Vídeos consomem até 1.500 MB por hora.",
            theoryCard: {
              title: "Escalas de Dados Digitais",
              explanation: "Saber quanto cada mídia consome é essencial para navegar com franquias econômicas.",
              keyTakeaway: "Texto e código são os formatos mais inclusivos e leves."
            },
            exercises: [],
            options: [
              { id: "1", text: "PDFs e textos consomem uma fração minúscula de 1 GB", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "Um texto de 10 linhas gasta 5 GB", isCorrect: false, explanation: "Gasta menos de 1 KB." }
            ]
          },
          {
            id: "c2-m3-l2",
            title: "Gerenciadores Offline",
            duration: "7 min",
            xp: 20,
            type: "quiz",
            description: "Como aplicativos salvam dados localmente para quando o sinal cair.",
            content: "O CodiTech armazena lições no armazenamento interno para que você nunca fique sem estudar.",
            theoryCard: {
              title: "Filosofia Offline-First",
              explanation: "O aplicativo não assume conexão permanente. Ele baixa os pacotes quando há rede e opera 100% autônomo depois.",
              keyTakeaway: "Educação democrática e acessível em qualquer lugar."
            },
            exercises: [],
            options: [
              { id: "1", text: "Salva os pacotes localmente para operar sem sinal", isCorrect: true, explanation: "Muito bem!" },
              { id: "2", text: "Apaga tudo se a internet oscilar", isCorrect: false, explanation: "Preserva tudo." }
            ]
          },
          {
            id: "c2-m3-l3",
            title: "Atualizações Apenas via Wi-Fi",
            duration: "8 min",
            xp: 25,
            type: "interactive",
            description: "Evite surpresas de 300 MB sendo baixados na franquia 4G.",
            content: "Marque na Play Store/App Store para atualizar aplicativos apenas no Wi-Fi.",
            theoryCard: {
              title: "Controle de Tráfego em Segundo Plano",
              explanation: "Configurar limites impede que o sistema operacional consuma seus dados sem você perceber.",
              keyTakeaway: "Você no controle do seu pacote móvel."
            },
            exercises: [],
            options: [
              { id: "1", text: "Impede atualizações pesadas nos dados móveis", isCorrect: true, explanation: "Excelente!" },
              { id: "2", text: "Danifica o celular", isCorrect: false, explanation: "É a prática recomendada." }
            ]
          }
        ]
      },
      {
        id: "c2-m4",
        title: "Módulo 4: Missão Final de Conectividade",
        description: "Vença o desafio de tráfego de dados na comunidade rural.",
        order: 4,
        lessons: [
          {
            id: "c2-m4-l1",
            title: "Analisando Franquia Baixa",
            duration: "8 min",
            xp: 30,
            type: "concept",
            description: "Você tem 150 MB e 3 dias de aula pela frente.",
            content: "Baixe resumos leves e lições do CodiTech que pesam menos de 5 MB no total.",
            theoryCard: {
              title: "Estratégia de Sobrevivência Digital",
              explanation: "Com bom planejamento, 150 MB são suficientes para semanas de estudo em texto e código.",
              keyTakeaway: "Planejamento vence a restrição de dados."
            },
            exercises: [],
            options: [
              { id: "1", text: "Baixar resumos leves e lições offline do CodiTech", isCorrect: true, explanation: "Sensacional!" },
              { id: "2", text: "Assistir lives em 4K", isCorrect: false, explanation: "Esgotaria em 5 minutos." }
            ]
          },
          {
            id: "c2-m4-l2",
            title: "Configurando Hotspot com Limite",
            duration: "9 min",
            xp: 35,
            type: "interactive",
            description: "Compartilhe internet com colega com cota máxima definida.",
            content: "Defina um limite de megabytes por sessão no ponto de acesso.",
            theoryCard: {
              title: "Compartilhamento Solidário e Seguro",
              explanation: "Compartilhar dados com cotas evita que o colega faça downloads pesados sem querer.",
              keyTakeaway: "Solidariedade com previsibilidade financeira."
            },
            exercises: [],
            options: [
              { id: "1", text: "Definir cota por sessão no ponto de acesso", isCorrect: true, explanation: "Muito bem!" },
              { id: "2", text: "Deixar o Wi-Fi sem senha para todo o quarteirão", isCorrect: false, explanation: "Esgotaria na hora." }
            ]
          },
          {
            id: "c2-m4-l3",
            title: "Missão Final: Certificado de Conectividade",
            duration: "10 min",
            xp: 50,
            type: "boss_mission",
            description: "Conclua o Curso 2 e domine a internet consciente!",
            content: "Você agora é mestre em navegar seguro, pesquisar sem distrações e economizar seus dados móveis!",
            theoryCard: {
              title: "Mestre da Conectividade",
              explanation: "Você compreende clientes, servidores, URLs, protocolos e gerenciamento offline com precisão.",
              keyTakeaway: "A internet agora é sua ferramenta de emancipação."
            },
            exercises: [],
            options: [
              { id: "1", text: "Sei navegar com segurança e economizar franquia", isCorrect: true, explanation: "Parabéns!" },
              { id: "2", text: "Não aprendi nada", isCorrect: false, explanation: "Você já aprendeu muito!" }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // CURSO 6: INTELIGÊNCIA ARTIFICIAL
  // ==========================================
  {
    id: "curso-6",
    title: "Inteligência Artificial: Domando a IA sem Alucinações 🦾✨",
    shortTitle: "Inteligência Artificial",
    sizeMB: 1.1,
    color: "#D97706", // Âmbar / Dourado
    secondaryColor: "#B45309",
    iconName: "Sparkles",
    focus: "Como a IA prevê palavras, como criar comandos cirúrgicos e flagrar quando o robô inventa mentiras com cara de sério.",
    finalMission: "Desmascarar respostas alucinadas de IA e virar o mestre de prompts éticos e precisos.",
    modules: [
      {
        id: "c6-m1",
        title: "Módulo 1: O Que é a Inteligência Artificial?",
        description: "Probabilidades, padrões gigantes e o fim do mistério.",
        order: 1,
        lessons: [
          {
            id: "c6-m1-l1",
            title: "A IA não 'Pensa', Ela Prevê Palavras",
            duration: "5 min",
            xp: 20,
            type: "concept",
            description: "Modelos de linguagem são motores de previsão estatística.",
            content: "Grandes modelos de linguagem funcionam prevendo a próxima palavra mais provável com base em bilhões de textos lidos.",
            theoryCard: {
              title: "Como Funciona um LLM",
              explanation: "A IA calcula probabilidades numéricas para completar frases. Ela não tem consciência, sentimentos ou crenças.",
              keyTakeaway: "A IA é um espelho probabilístico, não uma mente humana."
            },
            exercises: [],
            options: [
              { id: "1", text: "É um motor de previsão estatística de palavras", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "A IA é um ser vivo com sentimentos", isCorrect: false, explanation: "Não tem consciência." }
            ]
          },
          {
            id: "c6-m1-l2",
            title: "O Fenômeno da Alucinação",
            duration: "6 min",
            xp: 20,
            type: "quiz",
            description: "Quando a máquina inventa fatos e artigos que não existem.",
            content: "Como o modelo quer responder com fluidez, pode inventar um autor ou lei com tom muito convincente.",
            theoryCard: {
              title: "Alucinações de IA",
              explanation: "Sempre valide referências em livros ou fontes oficiais. O tom de certeza da IA não é garantia de verdade.",
              keyTakeaway: "Checagem de fatos é obrigatória."
            },
            exercises: [],
            options: [
              { id: "1", text: "Sempre checar fontes em livros ou sites oficiais", isCorrect: true, explanation: "Perfeito!" },
              { id: "2", text: "Tudo o que a IA diz é verdade absoluta", isCorrect: false, explanation: "Ela pode alucinar." }
            ]
          },
          {
            id: "c6-m1-l3",
            title: "IA no Seu Bolso Sem Conexão?",
            duration: "7 min",
            xp: 25,
            type: "interactive",
            description: "A diferença entre supercomputadores na nuvem e modelos locais.",
            content: "Nuvens usam servidores gigantescos. Modelos locais rodam no dispositivo com menos parâmetros.",
            theoryCard: {
              title: "IA Offline vs Nuvem",
              explanation: "Para o CodiTech, preparamos conteúdos estruturados e tutores offline leves que funcionam em qualquer aparelho.",
              keyTakeaway: "Inclusão digital real sem exigir internet permanente."
            },
            exercises: [],
            options: [
              { id: "1", text: "CodiTech garante aprendizagem de qualidade mesmo sem sinal", isCorrect: true, explanation: "Muito bem!" },
              { id: "2", text: "É impossível estudar sem internet 5G permanente", isCorrect: false, explanation: "Com o CodiTech é possível!" }
            ]
          }
        ]
      },
      {
        id: "c6-m2",
        title: "Módulo 2: A Arte dos Prompts Eficazes",
        description: "Papel + Contexto + Tarefa + Formato de Saída.",
        order: 2,
        lessons: [
          {
            id: "c6-m2-l1",
            title: "Estrutura do Prompt Perfeito",
            duration: "6 min",
            xp: 20,
            type: "concept",
            description: "Definir o papel e o contexto gera respostas muito superiores.",
            content: "Exemplo: 'Atue como um tutor de programação. Explique o que é uma variável usando a analogia de potes de cozinha em 3 tópicos curtos.'",
            theoryCard: {
              title: "Engenharia de Prompt",
              explanation: "Quanto mais claro o objetivo e o formato desejado, menos genérica será a resposta da IA.",
              keyTakeaway: "Bons comandos geram boas respostas."
            },
            exercises: [],
            options: [
              { id: "1", text: "Definir papel, contexto e formato melhora a resposta", isCorrect: true, explanation: "Excelente!" },
              { id: "2", text: "Digitar apenas 'me ajuda'", isCorrect: false, explanation: "Muito vago." }
            ]
          },
          {
            id: "c6-m2-l2",
            title: "Tutor Socrático de Estudos",
            duration: "7 min",
            xp: 20,
            type: "quiz",
            description: "Peça para a IA fazer perguntas para você em vez de dar a resposta pronta.",
            content: "'Não me dê a resposta final. Me faça perguntas graduais para que eu descubra sozinho o erro no meu código.'",
            theoryCard: {
              title: "Método Socrático",
              explanation: "Aprender por reflexão guiada fixa os conceitos na memória muito mais do que apenas copiar códigos prontos.",
              keyTakeaway: "A reflexão constrói o raciocínio crítico."
            },
            exercises: [],
            options: [
              { id: "1", text: "Estimula o raciocínio crítico e fixa o aprendizado", isCorrect: true, explanation: "Sensacional!" },
              { id: "2", text: "Copiar e colar sem ler é melhor", isCorrect: false, explanation: "Não desenvolve autonomia." }
            ]
          },
          {
            id: "c6-m2-l3",
            title: "Poucos Tiros (Few-Shot Prompting)",
            duration: "8 min",
            xp: 25,
            type: "interactive",
            description: "Dê 1 ou 2 exemplos do que você espera antes da tarefa.",
            content: "Apresentar exemplos de entrada e saída reduz a margem de erro da IA.",
            theoryCard: {
              title: "Exemplos no Prompt",
              explanation: "Ao ver o modelo do que você deseja, a IA segue a mesma cadência e formatação.",
              keyTakeaway: "Exemplos eliminam ambiguidades."
            },
            exercises: [],
            options: [
              { id: "1", text: "Dar exemplos guia a IA para o estilo desejado", isCorrect: true, explanation: "Muito bem!" },
              { id: "2", text: "Exemplos confundem a máquina", isCorrect: false, explanation: "Pelo contrário, ajudam." }
            ]
          }
        ]
      },
      {
        id: "c6-m3",
        title: "Módulo 3: Privacidade e Ética com IA",
        description: "O que você NUNCA deve digitar em um chat de IA.",
        order: 3,
        lessons: [
          {
            id: "c6-m3-l1",
            title: "Vazamento de Dados Pessoais em Chats Públicos",
            duration: "6 min",
            xp: 20,
            type: "concept",
            description: "Seus textos viram dados de treinamento de empresas.",
            content: "Nunca cole senhas, CPFs, relatórios médicos ou chaves de API em chats de IA.",
            theoryCard: {
              title: "Privacidade na Era da IA",
              explanation: "Tudo o que você digita em chats gratuitos pode ser lido por revisores humanos e incorporado a futuros modelos.",
              keyTakeaway: "Anonimize nomes e números antes de perguntar."
            },
            exercises: [],
            options: [
              { id: "1", text: "Anonimizar dados pessoais antes de enviar para a IA", isCorrect: true, explanation: "Regra sagrada!" },
              { id: "2", text: "Mandar foto do cartão de crédito", isCorrect: false, explanation: "Extremamente perigoso." }
            ]
          },
          {
            id: "c6-m3-l2",
            title: "Vieses Algorítmicos e Discriminação",
            duration: "7 min",
            xp: 20,
            type: "quiz",
            description: "Se a internet possui preconceitos, a IA pode reproduzi-los.",
            content: "Mantenha o olhar crítico e combata vieses discriminatórios em sugestões automatizadas.",
            theoryCard: {
              title: "Vieses em Modelos",
              explanation: "Modelos treinados em textos históricos podem reproduzir estereótipos de gênero ou etnia.",
              keyTakeaway: "O humano no controle deve exercer julgamento ético."
            },
            exercises: [],
            options: [
              { id: "1", text: "Manter olhar crítico contra vieses discriminatórios", isCorrect: true, explanation: "Excelente!" },
              { id: "2", text: "A IA é perfeita e sem vieses", isCorrect: false, explanation: "Ela reflete seus dados de treino." }
            ]
          },
          {
            id: "c6-m3-l3",
            title: "Direitos Autorais e Honestidade Acadêmica",
            duration: "8 min",
            xp: 25,
            type: "interactive",
            description: "Use a IA como assistente de revisão sem cometer fraude.",
            content: "Declare o uso de ferramentas de IA em seus trabalhos acadêmicos e escreva com suas próprias palavras.",
            theoryCard: {
              title: "Transparência Intelectual",
              explanation: "Professores e empresas valorizam quem sabe usar ferramentas com integridade e transparência.",
              keyTakeaway: "Autoria consciente e honestidade abrem portas."
            },
            exercises: [],
            options: [
              { id: "1", text: "Usar para obter ideias e declarar o uso com transparência", isCorrect: true, explanation: "Perfeito!" },
              { id: "2", text: "Fingir que escreveu um livro inteiro em 5 minutos", isCorrect: false, explanation: "Fraude acadêmica." }
            ]
          }
        ]
      },
      {
        id: "c6-m4",
        title: "Módulo 4: Missão Final de Auditoria de IA",
        description: "Encontre os erros graves inventados pela IA e corrija o relatório.",
        order: 4,
        lessons: [
          {
            id: "c6-m4-l1",
            title: "Detectando Alucinações Históricas",
            duration: "8 min",
            xp: 30,
            type: "concept",
            description: "A IA afirmou que Ada Lovelace usou o Windows 95.",
            content: "Ada Lovelace programou no século XIX para a máquina analítica de Charles Babbage nos anos 1840!",
            theoryCard: {
              title: "Auditoria Histórica",
              explanation: "Conhecimento real de computação permite pegar alucinações absurdas no flagra.",
              keyTakeaway: "O estudante instruído nunca é enganado pela máquina."
            },
            exercises: [],
            options: [
              { id: "1", text: "Apontar o anacronismo e citar a máquina de Babbage", isCorrect: true, explanation: "Excelente!" },
              { id: "2", text: "Acreditar que Ada usou o Windows 95", isCorrect: false, explanation: "O Windows é de 1995." }
            ]
          },
          {
            id: "c6-m4-l2",
            title: "Reescrevendo Prompts Seguros",
            duration: "9 min",
            xp: 35,
            type: "interactive",
            description: "Transforme pedidos perigosos em comandos anônimos e didáticos.",
            content: "Crie casos fictícios para simular problemas sem expor dados reais de colegas.",
            theoryCard: {
              title: "Engenharia Ética",
              explanation: "Substituir nomes reais por personagens fictícios preserva a privacidade de terceiros.",
              keyTakeaway: "Técnica e ética andam de mãos dadas."
            },
            exercises: [],
            options: [
              { id: "1", text: "Usar personagens fictícios sem expor colegas reais", isCorrect: true, explanation: "Muito bem!" },
              { id: "2", text: "Postar dados sigilosos", isCorrect: false, explanation: "Inadequado." }
            ]
          },
          {
            id: "c6-m4-l3",
            title: "Missão Final: Certificado CodiTech 2026",
            duration: "10 min",
            xp: 50,
            type: "boss_mission",
            description: "Conclua a trilha completa de Letramento e Programação!",
            content: "Você dominou o ciclo completo: Hardware, Internet, Segurança, Lógica, Programação e Inteligência Artificial!",
            theoryCard: {
              title: "Formação Completa CodiTech",
              explanation: "Você adquiriu letramento digital e capacidade real de codificar e auditar sistemas.",
              keyTakeaway: "Pronto para construir sistemas reais e transformar sua carreira!"
            },
            exercises: [],
            options: [
              { id: "1", text: "Apresentar com orgulho meu aprendizado!", isCorrect: true, explanation: "Parabéns, campeão!" },
              { id: "2", text: "Ainda tenho dúvidas", isCorrect: false, explanation: "Consulte o Caderno Digital a qualquer momento!" }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // CURSO 7: O FEITIÇO DO HTML & CSS: CRIANDO SITES
  // ==========================================
  {
    id: "curso-7",
    title: "O Feitiço do HTML & CSS: Criando Sites 🎨",
    shortTitle: "Criador de Sites",
    sizeMB: 1.2,
    color: "#EC4899",
    secondaryColor: "#BE185D",
    iconName: "Layout",
    focus: "Estrutura de tags HTML, estilização com CSS e como não quebrar a página tentando centralizar uma div.",
    finalMission: "Montar a página do seu primeiro portfólio profissional e publicar com estilo impecável.",
    modules: [
      {
        id: "c7-m1",
        title: "Módulo 1: O Esqueleto da Web (HTML Sem Medo)",
        description: "Aprenda as tags que dão forma e corpo a tudo o que existe na internet.",
        order: 1,
        lessons: [
          {
            id: "c7-m1-l1",
            title: "Tags de Título e Parágrafo",
            duration: "5 min",
            xp: 25,
            type: "interactive",
            description: "Descubra como os navegadores entendem cabeçalhos <h1> e textos normais <p>.",
            content: "O HTML funciona com etiquetas (tags). A maioria abre com <tag> e fecha com </tag>. <h1> é o título principal e <p> é o parágrafo de texto.",
            practicalTip: "Nunca use mais de um <h1> por página; os mecanismos de busca usam ele como a manchete do jornal!",
            theoryCard: {
              title: "A Anatomia de uma Tag HTML",
              explanation: "Tags HTML marcam o significado de cada conteúdo na tela. Elas dizem ao navegador se algo é título, parágrafo, botão ou imagem.",
              exampleSnippet: "<h1>Meu Portfólio</h1>\n<p>Sou desenvolvedor de software!</p>",
              keyTakeaway: "HTML é a estrutura e semântica; o visual vem depois com o CSS."
            },
            exercises: [
              {
                id: "c7-ex-1",
                type: "token_reordering",
                title: "Mecânica 1: Montando um Título Principal",
                instruction: "Ordene os blocos abaixo para criar um título <h1> fechado corretamente:",
                hints: {
                  concept: "Tags no HTML abrem com <tag> e fecham com </tag> contendo uma barra antes do nome.",
                  example: "Exemplo: <h1> Título </h1>",
                  detailed: "Inicie com '<h1>', insira o texto 'Olá Mundo', e encerre com '</h1>'."
                },
                tokenData: {
                  prompt: "Monte a tag de título com a saudação Olá Mundo",
                  targetTokens: ["<h1>", "Olá Mundo", "</h1>"],
                  availableTokens: ["</h1>", "<p>", "Olá Mundo", "<h1>", "</p>"]
                }
              },
              {
                id: "c7-ex-2",
                type: "bug_hunter",
                title: "Mecânica 2: Caça ao Erro na Tag Desesperada",
                instruction: "Identifique qual linha do código HTML tem a tag quebrada ou que não fecha:",
                hints: {
                  concept: "Toda tag aberta que possui conteúdo precisa ter a barra de fechamento '</>'.",
                  example: "<p>Texto</p> (correto) vs <p>Texto<p> (incorreto).",
                  detailed: "Observe a linha 2: ela usou '<p>' no final em vez de '</p>' para fechar o parágrafo."
                },
                bugData: {
                  prompt: "O navegador está bagunçando o texto abaixo. Qual linha contém o erro?",
                  codeLines: [
                    "Linha 1: <h1>Minha Biografia</h1>",
                    "Linha 2: <p>Gosto de café e código.<p>",
                    "Linha 3: <button>Me Contrate</button>"
                  ],
                  buggyLineIndex: 1,
                  bugExplanation: "A Linha 2 usou '<p>' no fechamento em vez de '</p>'. Faltou a barra de encerramento!",
                  correctionOptions: [
                    {
                      id: "opt-c7-1",
                      text: "Trocar o '<p>' final por '</p>'",
                      isCorrect: true,
                      explanation: "Perfeito! O fechamento correto de tag exige a barra antes do identificador."
                    },
                    {
                      id: "opt-c7-2",
                      text: "Apagar o '<p>' do início",
                      isCorrect: false,
                      explanation: "Se apagar o início, o texto fica sem definição de parágrafo."
                    },
                    {
                      id: "opt-c7-3",
                      text: "Colocar <p> antes de cada palavra",
                      isCorrect: false,
                      explanation: "Isso criaria uma quebra de linha em cada palavra!"
                    }
                  ]
                }
              },
              {
                id: "c7-ex-3",
                type: "mental_compiler",
                title: "Mecânica 3: Previsão do Que Aparece na Tela",
                instruction: "Analise o trecho HTML abaixo e determine o que o navegador irá exibir:",
                hints: {
                  concept: "As tags definem hierarquia visual: <h1> gera letras grandes de destaque e <strong> deixa o texto em negrito.",
                  example: "<strong>Koda</strong> renderiza a palavra 'Koda' destacada em negrito.",
                  detailed: "O título contém 'Dev' e o parágrafo contém a palavra 'Aprender' envolta por <strong>."
                },
                compilerData: {
                  prompt: "Qual será a aparência do conteúdo exibido?",
                  codeSnippet: "<h1>Dev Web</h1>\n<p>Hora de <strong>codar</strong> sem medo!</p>",
                  outputOptions: [
                    {
                      id: "comp-c7-1",
                      text: "Título em destaque grande 'Dev Web' e texto com a palavra 'codar' em negrito",
                      isCorrect: true,
                      explanation: "Exatamente! <h1> dá o destaque de manchete e <strong> aplica o negrito semântico."
                    },
                    {
                      id: "comp-c7-2",
                      text: "Todo o texto aparece do mesmo tamanho e cor",
                      isCorrect: false,
                      explanation: "O navegador aplica estilos padrão diferentes para títulos e negritos."
                    },
                    {
                      id: "comp-c7-3",
                      text: "O navegador exibe as palavras <h1> e <strong> na tela",
                      isCorrect: false,
                      explanation: "O navegador interpreta as tags e as esconde do usuário final."
                    }
                  ]
                }
              },
              {
                id: "c7-ex-4",
                type: "code_slot",
                title: "Mecânica 4: Complete a Linha de Código (Code Slot)",
                instruction: "Digite o identificador para abrir a tag principal do corpo do documento:",
                hints: {
                  concept: "Todo o conteúdo visual de um site fica envelopado dentro da tag <body>.",
                  example: "Estrutura padrão: <body> ... </body>",
                  detailed: "Preencha o espaço com 'body' para formar a tag de abertura <body>."
                },
                codeSlotData: {
                  prompt: "Complete a abertura da tag body:",
                  beforeSlot: "<!doctype html>\n<",
                  afterSlot: ">\n  <h1>Meu Portfólio</h1>\n  <p>Codando no PathLearn</p>\n</body>\n</html>",
                  expectedAnswer: "body",
                  placeholder: "digite aqui...",
                  prefixLines: ["<!doctype html>", "<"],
                  suffixLines: [">\n  <h1>Meu Portfólio</h1>\n  <p>Codando no PathLearn</p>\n</body>\n</html>"]
                }
              }
            ],
            options: [
              { id: "1", text: "Usar <h1> para título principal e <p> para parágrafos", isCorrect: true, explanation: "Muito bem!" },
              { id: "2", text: "Usar <h1> para cada linha de texto", isCorrect: false, explanation: "Ficaria gigantesco e inacessível." }
            ]
          },
          {
            id: "c7-m1-l2",
            title: "Links e Imagens: Conectando o Mundo",
            duration: "6 min",
            xp: 25,
            type: "quiz",
            description: "Como a tag <a> leva para outros sites e <img> exibe fotos.",
            content: "A tag <a href='...'> cria hiperlinks navegáveis. A tag <img src='...'> carrega ilustrações e fotos na página.",
            theoryCard: {
              title: "Hiperlinks e Atributos",
              explanation: "Atributos são instruções extras passadas dentro da tag de abertura, como 'href' (o destino do link) e 'src' (a fonte da imagem).",
              exampleSnippet: "<a href='https://koda.app'>Conhecer o Koda</a>",
              keyTakeaway: "Atributos configuram o comportamento das tags HTML."
            },
            exercises: [],
            options: [
              { id: "1", text: "A tag <a href='...'> define o endereço para onde o usuário será levado", isCorrect: true, explanation: "Perfeito!" },
              { id: "2", text: "A tag <a> serve apenas para tocar músicas", isCorrect: false, explanation: "Links usam <a>; áudio usa <audio>." }
            ]
          }
        ]
      },
      {
        id: "c7-m2",
        title: "Módulo 2: O Estilo Sem Estresse (CSS Descomplicado)",
        description: "Transforme páginas cinzas em visuais modernos com cores, bordas e alinhamentos.",
        order: 2,
        lessons: [
          {
            id: "c7-m2-l1",
            title: "Cores, Fontes e o Mistério da Div",
            duration: "7 min",
            xp: 30,
            type: "interactive",
            description: "Como selecionar elementos e mudar cor, fundo e cantos arredondados.",
            content: "O CSS usa regras no formato 'seletor { propriedade: valor; }'. Com ele, você aplica paletas modernas e bordas amigáveis.",
            theoryCard: {
              title: "Regras de Estilo CSS",
              explanation: "O CSS separa o visual do conteúdo. Podemos alterar o estilo de todos os botões de um aplicativo em uma única linha de código.",
              exampleSnippet: "button {\n  background-color: #22C55E;\n  border-radius: 12px;\n  color: white;\n}",
              keyTakeaway: "CSS dá vida, identidade visual e acessibilidade à página."
            },
            exercises: [],
            options: [
              { id: "1", text: "Definir propriedades como color, background e padding", isCorrect: true, explanation: "Correto!" },
              { id: "2", text: "Digitar CSS dentro do bloco de texto para o leitor ler", isCorrect: false, explanation: "CSS é interpretado pelo motor de renderização." }
            ]
          },
          {
            id: "c7-m2-l2",
            title: "Missão Final: Publicando seu Primeiro Portfólio",
            duration: "10 min",
            xp: 50,
            type: "boss_mission",
            description: "Una HTML semântico com CSS moderno e prepare seu cartão de visitas na web!",
            content: "Você agora sabe estruturar conteúdo, estilizar caixas e criar páginas que funcionam em qualquer tela de celular ou computador.",
            theoryCard: {
              title: "O Ponto de Partida do Desenvolvedor Front-end",
              explanation: "Dominar HTML e CSS é a base inegociável de todo o ecossistema moderno da web e de aplicativos móveis.",
              keyTakeaway: "Com a estrutura dominada, você está pronto para qualquer framework!"
            },
            exercises: [],
            options: [
              { id: "1", text: "Montar o portfólio e compartilhar com a turma!", isCorrect: true, explanation: "Parabéns, novo Web Dev!" },
              { id: "2", text: "Ainda preciso praticar mais", isCorrect: false, explanation: "Use o Laboratório de Código Offline a qualquer hora!" }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // CURSO 8: A MÁQUINA DO TEMPO DO CÓDIGO: GIT & GITHUB
  // ==========================================
  {
    id: "curso-8",
    title: "A Máquina do Tempo do Código: Git & GitHub 🐙⏳",
    shortTitle: "Máquina do Tempo (Git)",
    sizeMB: 1.1,
    color: "#6366F1",
    secondaryColor: "#4338CA",
    iconName: "GitBranch",
    focus: "Controle de versão, commits salvadores, branches sem medo e como recuperar código que você apagou sem querer.",
    finalMission: "Salvar marcos do seu projeto, criar branches de teste e subir seu código seguro para o GitHub.",
    modules: [
      {
        id: "c8-m1",
        title: "Módulo 1: O Save Game dos Programadores (Git Básico)",
        description: "Nunca mais salve arquivos como 'projeto_final_agora_vai_v3.zip'.",
        order: 1,
        lessons: [
          {
            id: "c8-m1-l1",
            title: "O Que é um Commit? O Ponto de Restauração",
            duration: "5 min",
            xp: 25,
            type: "interactive",
            description: "Entenda por que o Git é como a máquina do tempo que salva seu código em momentos seguros.",
            content: "Um commit é uma foto instantânea (snapshot) do seu código em um momento que tudo funcionava. Se você fizer bobagem amanhã, volta em 1 segundo!",
            practicalTip: "Faça commits atômicos com mensagens claras, por exemplo: 'feat: cria botão de login'.",
            theoryCard: {
              title: "A Linha do Tempo do Git",
              explanation: "Cada commit possui um código único (hash), autor, data e mensagem. Você navega pelo histórico sem medo de perder nada.",
              exampleSnippet: "git add .\ngit commit -m 'feat: adiciona calculador de despesas'",
              keyTakeaway: "Commits frequentes são o melhor seguro de vida de um programador."
            },
            exercises: [
              {
                id: "c8-ex-1",
                type: "token_reordering",
                title: "Mecânica 1: Montando o Comando do Commit",
                instruction: "Ordene as palavras do terminal para registrar um ponto de restauração com mensagem:",
                hints: {
                  concept: "Para commitar no Git, usamos 'git', a ação 'commit', a flag '-m' e a mensagem entre aspas.",
                  example: "git commit -m 'mensagem'",
                  detailed: "Inicie com 'git', depois 'commit', a opção '-m' e finalize com '\"salva progresso\"'."
                },
                tokenData: {
                  prompt: "Monte o comando do Git para salvar o progresso",
                  targetTokens: ["git", "commit", "-m", "\"salva progresso\""],
                  availableTokens: ["-m", "git", "delete", "\"salva progresso\"", "commit", "push"]
                }
              },
              {
                id: "c8-ex-2",
                type: "bug_hunter",
                title: "Mecânica 2: Caça ao Erro no Fluxo de Salvamento",
                instruction: "Veja a sequência executada no terminal. Qual linha cometeu um erro clássico?",
                hints: {
                  concept: "Antes de fazer o commit, os arquivos modificados precisam ser adicionados à área de preparação com 'git add'.",
                  example: "Fluxo correto: git add . seguido de git commit.",
                  detailed: "A Linha 2 tentou commitar sem ter adicionado as mudanças com 'git add .'."
                },
                bugData: {
                  prompt: "O desenvolvedor alterou um arquivo mas o Git avisou que nada foi salvo. O que faltou?",
                  codeLines: [
                    "Linha 1: [Edita o arquivo index.js]",
                    "Linha 2: git commit -m 'correcao rapida'",
                    "Linha 3: git push origin main"
                  ],
                  buggyLineIndex: 1,
                  bugExplanation: "Faltou executar 'git add .' antes de Linha 2 para avisar ao Git quais arquivos devem entrar no commit!",
                  correctionOptions: [
                    {
                      id: "opt-c8-1",
                      text: "Executar 'git add .' antes de 'git commit'",
                      isCorrect: true,
                      explanation: "Exatamente! O 'git add' coloca as alterações no palco (staging area) para o commit registrá-las."
                    },
                    {
                      id: "opt-c8-2",
                      text: "Reiniciar o computador para forçar o Git",
                      isCorrect: false,
                      explanation: "O Git é inteligente e não precisa de reinicialização."
                    },
                    {
                      id: "opt-c8-3",
                      text: "Apagar a pasta .git",
                      isCorrect: false,
                      explanation: "Cuidado! Apagar a pasta .git destruiria todo o histórico de versões do projeto."
                    }
                  ]
                }
              },
              {
                id: "c8-ex-3",
                type: "mental_compiler",
                title: "Mecânica 3: Interpretando a Saída do Git Status",
                instruction: "Analise a saída do comando 'git status' e preveja a situação do projeto:",
                hints: {
                  concept: "'working tree clean' significa que todas as alterações já foram salvas em commits com sucesso.",
                  example: "nothing to commit, working tree clean.",
                  detailed: "Não há arquivos modificados pendentes de salvamento. O projeto está 100% atualizado localmente!"
                },
                compilerData: {
                  prompt: "O que a mensagem abaixo significa para o desenvolvedor?",
                  codeSnippet: "On branch main\nYour branch is up to date with 'origin/main'.\nnothing to commit, working tree clean",
                  outputOptions: [
                    {
                      id: "comp-c8-1",
                      text: "Tudo está salvo com segurança e não há alterações soltas pendentes",
                      isCorrect: true,
                      explanation: "Correto! 'Working tree clean' é a paz de espírito de que tudo que você fez foi registrado."
                    },
                    {
                      id: "comp-c8-2",
                      text: "Ocorreu um erro fatal e o código foi deletado",
                      isCorrect: false,
                      explanation: "Não há erro. A mensagem indica tranquilidade e limpeza no repositório."
                    },
                    {
                      id: "comp-c8-3",
                      text: "O Git está solicitando login e senha imediatamente",
                      isCorrect: false,
                      explanation: "Nenhuma credencial foi solicitada."
                    }
                  ]
                }
              }
            ],
            options: [
              { id: "1", text: "Commits guardam versões confiáveis e históricas do seu código", isCorrect: true, explanation: "Exato!" },
              { id: "2", text: "O Git substitui o Word para escrever redações", isCorrect: false, explanation: "O Git é voltado ao versionamento de código e texto estruturado." }
            ]
          },
          {
            id: "c8-m1-l2",
            title: "Trabalhando em Galhos (Branches) Sem Medo de Quebrar",
            duration: "6 min",
            xp: 25,
            type: "quiz",
            description: "Crie realidades alternativas para testar novas ideias sem afetar a versão principal.",
            content: "Uma branch (ramo) permite programar uma novidade isoladamente. Se der errado, apague o galho. Se der certo, una à árvore principal (merge)!",
            theoryCard: {
              title: "Ramificações Seguras com Branches",
              explanation: "Nunca programe novidades arriscadas diretamente na branch de produção. Crie uma branch temporária, teste tudo e integre com tranquilidade.",
              exampleSnippet: "git checkout -b feature-nova-tela\n# programa a vontade sem risco!",
              keyTakeaway: "Branches dão liberdade total para experimentar sem quebrar a aplicação."
            },
            exercises: [],
            options: [
              { id: "1", text: "Criar uma branch isolada para testar novas funcionalidades", isCorrect: true, explanation: "Excelente prática profissional!" },
              { id: "2", text: "Deletar todo o código anterior para começar do zero", isCorrect: false, explanation: "Branches preservam o histórico sem precisar recomeçar." }
            ]
          }
        ]
      },
      {
        id: "c8-m2",
        title: "Módulo 2: O GitHub e o Trabalho Colaborativo",
        description: "Envie seu código para o mundo e colabore com outros desenvolvedores.",
        order: 2,
        lessons: [
          {
            id: "c8-m2-l1",
            title: "Missão Final: O Primeiro Pull Request Triunfante",
            duration: "10 min",
            xp: 50,
            type: "boss_mission",
            description: "Domine o ciclo do desenvolvedor moderno e suba seus projetos com orgulho!",
            content: "Você aprendeu a clonar, criar branches, commitar e enviar commits com 'git push'. Agora você faz parte da comunidade global de desenvolvedores!",
            theoryCard: {
              title: "Colaboração Open-Source",
              explanation: "O GitHub é a maior plataforma de desenvolvedores do planeta. Projetos como Linux, React e VS Code vivem lá.",
              keyTakeaway: "Saber Git e GitHub abre as portas para trabalhar em qualquer equipe de tecnologia do mundo."
            },
            exercises: [],
            options: [
              { id: "1", text: "Publicar no GitHub e colaborar em projetos de equipe!", isCorrect: true, explanation: "Parabéns, você é oficialmente um Dev colaborativo!" },
              { id: "2", text: "Salvar no bloco de notas e mandar por e-mail", isCorrect: false, explanation: "Git e GitHub são o padrão ouro da indústria de software." }
            ]
          }
        ]
      }
    ]
  }
];

// =========================================================================
// MONTAGEM DAS DUAS TRILHAS OFICIAIS DO KODA (Decisões D1, D2 e D3)
// =========================================================================

const curso1 = BASE_COURSES.find((c) => c.id === 'curso-1');
const curso2 = BASE_COURSES.find((c) => c.id === 'curso-2');
const curso3 = BASE_COURSES.find((c) => c.id === 'curso-3');
const curso4 = BASE_COURSES.find((c) => c.id === 'curso-4');
const curso5 = BASE_COURSES.find((c) => c.id === 'curso-5');
const curso6 = BASE_COURSES.find((c) => c.id === 'curso-6');

export const TRACK_LETRAMENTO: Course = {
  id: 'track-letramento',
  title: 'Letramento Digital: Tecnologia no Dia a Dia',
  shortTitle: 'Letramento Digital',
  sizeMB: 3.5,
  color: '#1CB0F6',
  secondaryColor: '#1899D6',
  iconName: 'Monitor',
  focus: 'Hardware, internet segura, proteção contra golpes do WhatsApp e inteligência artificial responsável.',
  finalMission: 'Dominar a tecnologia com autonomia e receber o certificado de Cidadão Digital Koda.',
  modules: LETRAMENTO_MODULES,
};

export const TRACK_PROGRAMACAO: Course = {
  id: 'track-programacao',
  title: 'Programação do Zero: Lógica e JavaScript',
  shortTitle: 'Programação do Zero',
  sizeMB: 4.2,
  color: '#7C4DFF',
  secondaryColor: '#5E35B1',
  iconName: 'Code2',
  focus: 'Pensamento computacional, lógica algorítmica, estruturas de decisão, laços e programação prática em JavaScript.',
  finalMission: 'Desenvolver algoritmos interativos com testes e receber o selo de Desenvolvedor Koda.',
  modules: PROGRAMACAO_MODULES,
};

export const COURSES_DATA: Course[] = [
  TRACK_LETRAMENTO,
  TRACK_PROGRAMACAO,
  ...BASE_COURSES,
];

