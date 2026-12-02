import { Lesson, LessonExercise } from '../data/coursesData';

export interface SocraticHintResponse {
  tutorNote: string;
  socraticQuestionLabel: string;
  socraticQuestionText: string;
}

export interface DidacticExplanationResponse {
  moduleContext: string;
  solutionTitle: string;
  coreExplanation: string;
  stepByStepBreakdown: { stepNumber: number; title: string; description: string }[];
  goldenRule: string;
}

function formatTutorModuleIntro(contextName: string): string {
  const trimmed = (contextName || '').trim();
  if (/^m[oó]dulo\b/i.test(trimmed)) {
    return `No ${trimmed}`;
  }
  if (/^unidade\b/i.test(trimmed)) {
    return `Na ${trimmed}`;
  }
  return `No conteúdo de "${trimmed}"`;
}

/**
 * Gera uma resposta socrática viva, contextualizada com o módulo e lição.
 * Elimina frases genéricas e repetitivas, estimulando a reflexão ativa do aluno.
 */
export function getSocraticHint(
  level: 1 | 2 | 3,
  params: {
    exercise: LessonExercise;
    lesson: Lesson;
    moduleTitle?: string;
    courseTitle?: string;
  }
): SocraticHintResponse {
  const { exercise, lesson, moduleTitle, courseTitle } = params;
  const contextName = moduleTitle || courseTitle || lesson.title;
  const lessonTheme = lesson.title;

  if (level === 1) {
    // Nível 1: Reorientar o Conceito Fundamental com Contexto
    let questionText = '';
    switch (exercise.type) {
      case 'token_reordering':
        questionText = `Em "${contextName}", toda rotina possui um gatilho inicial. Qual destes blocos representa a primeira ação indispensável que deve ocorrer antes de todas as outras?`;
        break;
      case 'bug_hunter':
        questionText = `Analisando a estrutura de "${lessonTheme}", qual linha contém uma instrução que foge do padrão seguro ou que o computador não saberia interpretar?`;
        break;
      case 'code_slot':
        questionText = `Pense na palavra-chave que aprendemos na lição: qual comando tem o papel exato de conectar a instrução anterior com o que vem a seguir?`;
        break;
      case 'mental_compiler':
        questionText = `Se você simular a execução mentalmente com os dados fornecidos, qual condição é satisfeita primeiro pelo fluxo do código?`;
        break;
      case 'multiple_choice':
      default:
        questionText = `Pensando no princípio central de "${contextName}", qual das alternativas reflete a melhor conduta técnica e segura?`;
        break;
    }

    return {
      tutorNote: `Olá! ${formatTutorModuleIntro(contextName)}, o segredo é dominar o princípio por trás do conceito:\n\n${exercise.hints.concept}`,
      socraticQuestionLabel: `Reflexão Socrática · ${lessonTheme}:`,
      socraticQuestionText: questionText,
    };
  }

  if (level === 2) {
    // Nível 2: Estreitar Caminhos e Raciocínio Guiado (Eliminação)
    let questionText = '';
    switch (exercise.type) {
      case 'token_reordering':
        questionText = `Divida os blocos em início, processamento e resultado final. Qual bloco fecha o ciclo e claramente precisa ser o último da lista?`;
        break;
      case 'bug_hunter':
        questionText = `Compare a linha com erro com o exemplo didático acima. Observe a diferença entre o que foi escrito e a sintaxe legítima esperada.`;
        break;
      case 'code_slot':
        questionText = `Observe a pontuação e os termos ao redor do espaço em branco. O que falta para a frase de código ficar gramaticalmente válida?`;
        break;
      case 'mental_compiler':
        questionText = `Teste o valor das variáveis na condição lógica: se o resultado do teste for verdadeiro, qual bloco de código é executado e qual é ignorado?`;
        break;
      case 'multiple_choice':
      default:
        questionText = `Podemos descartar opções que usam regras incoerentes ou inseguras. Entre as opções restantes, qual atende diretamente à necessidade proposta?`;
        break;
    }

    return {
      tutorNote: `Excelente! Vamos colocar uma lupa prática sobre o problema com um exemplo guiado:\n\n${exercise.hints.example}`,
      socraticQuestionLabel: `Raciocínio Guiado & Eliminação:`,
      socraticQuestionText: questionText,
    };
  }

  // Nível 3: Ponto Decisivo (Quase Lá)
  let questionText = '';
  switch (exercise.type) {
    case 'token_reordering':
      questionText = `A ordem lógica está quase pronta! Encaixe o bloco correspondente para selar a sequência correta.`;
      break;
    case 'bug_hunter':
      questionText = `A falha na linha indicada foi desarmada! Agora selecione a correção exata que resolve a causa raiz de forma definitiva.`;
      break;
    case 'code_slot':
      questionText = `Você já tem a lógica! Digite o identificador ou comando exato no campo para completar a instrução com precisão.`;
      break;
    case 'mental_compiler':
      questionText = `Acompanhando o resultado até a última linha, a saída final gerada no console é evidente. Selecione-a para confirmar!`;
      break;
    case 'multiple_choice':
    default:
      questionText = `Com base nas pistas analisadas, a alternativa que sintetiza a boa prática é inequívoca. Pode assinalar com confiança!`;
      break;
  }

  return {
    tutorNote: `Você está na reta final! Veja este ponto decisivo para confirmar sua resposta:\n\n${exercise.hints.detailed}`,
    socraticQuestionLabel: `Conclusão Lógica e Ponto Decisivo:`,
    socraticQuestionText: questionText,
  };
}

/**
 * Gera uma Explicação Didática Completa e Estruturada.
 * Resolve o paradoxo de explicações curtas/deficientes, fornecendo:
 * 1. Resposta comentada em profundidade
 * 2. Análise passo a passo do raciocínio
 * 3. Regra de ouro memorável para fixação no mundo real
 */
export function getDidacticExplanation(params: {
  exercise: LessonExercise;
  lesson: Lesson;
  moduleTitle?: string;
  courseTitle?: string;
}): DidacticExplanationResponse {
  const { exercise, lesson, moduleTitle, courseTitle } = params;
  const contextName = moduleTitle || courseTitle || 'Trilha Koda';

  // 1. Núcleo da Resposta
  let core = '';
  if (exercise.bugData?.bugExplanation) {
    core = exercise.bugData.bugExplanation;
  } else if (exercise.options) {
    const correctOpt = exercise.options.find((o) => o.isCorrect);
    if (correctOpt && correctOpt.explanation) {
      core = `${correctOpt.explanation} ${exercise.hints.detailed}`;
    } else {
      core = exercise.hints.detailed;
    }
  } else if (exercise.tokenData) {
    const tokens = exercise.tokenData.targetTokens || exercise.tokenData.correctTokens || [];
    const orderStr = tokens.join(' ➔ ');
    core = `A sequência lógica indispensável é: ${orderStr}. Cada etapa depende da execução bem-sucedida da anterior.`;
  } else if (exercise.codeSlotData) {
    const expected = exercise.codeSlotData.expectedAnswer;
    const before = exercise.codeSlotData.beforeSlot || '';
    const after = exercise.codeSlotData.afterSlot || '';
    core = `O comando correto para completar o código é "${expected}". Ele preenche perfeitamente a instrução "${before} [${expected}] ${after}".`;
  } else {
    core = exercise.hints.detailed;
  }

  // 2. Passo a Passo do Raciocínio Didático
  const stepByStepBreakdown = [
    {
      stepNumber: 1,
      title: 'O Cenário e o Objetivo',
      description: `Na lição "${lesson.title}", o objetivo é ${lesson.description ? lesson.description.toLowerCase() : 'compreender o funcionamento prático do conceito'}. A questão exigiu aplicar a regra de forma direta.`,
    },
    {
      stepNumber: 2,
      title: 'Mecanismo Lógico e Resolução',
      description: `${exercise.hints.concept} ${exercise.hints.example ? `Como vimos: "${exercise.hints.example}".` : ''}`,
    },
    {
      stepNumber: 3,
      title: 'Por Que Esse Caminho é o Correto',
      description: `${core}`,
    },
  ];

  // 3. Regra de Ouro do Koda Âmbar
  const goldenRule =
    lesson.practicalTip ||
    lesson.theoryCard?.keyTakeaway ||
    'Sempre analise o contexto e a causa raiz antes de tomar uma decisão no aparelho ou no código.';

  return {
    moduleContext: contextName,
    solutionTitle: `Compreensão Essencial: ${lesson.title}`,
    coreExplanation: core,
    stepByStepBreakdown,
    goldenRule,
  };
}
