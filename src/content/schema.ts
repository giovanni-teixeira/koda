import { z } from 'zod';

// ========================================================================
// 1. SCHEMAS DE PASSOS TEÓRICOS E EXERCÍCIOS (SPRINT 3 §2)
// ========================================================================

export const CalloutSchema = z.object({
  kind: z.enum(['tip', 'warning', 'jargon']), // 'jargon' = "Palavra nova"
  text: z.string().min(1, 'Texto do callout não pode ser vazio'),
});

export const CodeAnnotationSchema = z.object({
  line: z.number().int().positive(),
  note: z.string().min(1),
});

export const CodeExampleSchema = z.object({
  code: z.string().min(1),
  output: z.string().optional(),
  annotations: z.array(CodeAnnotationSchema).optional(),
});

export const TheoryStepSchema = z.object({
  type: z.literal('theory'),
  title: z.string().optional(),
  body: z.string().min(1, 'Texto da teoria não pode ser vazio'),
  image: z.string().optional(),
  callout: CalloutSchema.optional(),
  codeExample: CodeExampleSchema.optional(),
});

export const OptionSchema = z.object({
  id: z.string().min(1, 'ID da opção não pode ser vazio'),
  text: z.string().min(1, 'Texto da opção não pode ser vazio').max(80, 'Opção deve ter no máximo 80 caracteres'),
  isCorrect: z.boolean().optional(),
  whyWrong: z.string().optional(), // Obrigatório para alternativas erradas
  explanation: z.string().optional(),
});

export const MultipleChoiceStepSchema = z.object({
  type: z.literal('multiple_choice'),
  id: z.string().min(1),
  question: z.string().min(1),
  options: z.array(OptionSchema).min(2).max(4, 'No máximo 4 opções por questão'),
  correctId: z.string().min(1),
  hints: z.tuple([z.string().min(1)]).rest(z.string()), // hints[0] obrigatório, [1] e [2] opcionais
  explanation: z.string().min(1),
});

export const TrueFalseStepSchema = z.object({
  type: z.literal('true_false'),
  id: z.string().min(1),
  statement: z.string().min(1),
  answer: z.boolean(),
  hints: z.tuple([z.string().min(1)]).rest(z.string()),
  explanation: z.string().min(1),
});

export const OrderStepSchema = z.object({
  type: z.literal('order'),
  id: z.string().min(1),
  prompt: z.string().min(1),
  items: z.array(z.string().min(1)).min(2),
  correctOrder: z.array(z.number().int().nonnegative()),
  hints: z.tuple([z.string().min(1)]).rest(z.string()),
  explanation: z.string().min(1),
});

export const MatchStepSchema = z.object({
  type: z.literal('match'),
  id: z.string().min(1),
  prompt: z.string().min(1),
  pairs: z.array(
    z.object({
      left: z.string().min(1),
      right: z.string().min(1),
    })
  ).min(2),
  hints: z.tuple([z.string().min(1)]).rest(z.string()),
  explanation: z.string().min(1),
});

export const FillBlankStepSchema = z.object({
  type: z.literal('fill_blank'),
  id: z.string().min(1),
  prompt: z.string().min(1),
  template: z.string().min(1), // Ex: "Uma variável armazena um {0} na memória {1}."
  blanks: z.array(z.array(z.string().min(1))),
  correctAnswers: z.array(z.string().min(1)),
  hints: z.tuple([z.string().min(1)]).rest(z.string()),
  explanation: z.string().min(1),
});

export const CodePredictStepSchema = z.object({
  type: z.literal('code_predict'),
  id: z.string().min(1),
  code: z.string().min(1),
  question: z.string().min(1),
  options: z.array(OptionSchema).min(2).max(4),
  correctId: z.string().min(1),
  hints: z.tuple([z.string().min(1)]).rest(z.string()),
  explanation: z.string().min(1),
});

export const CodeChallengeStepSchema = z.object({
  type: z.literal('code_challenge'),
  id: z.string().min(1),
  prompt: z.string().min(1),
  starterCode: z.string().min(1),
  solution: z.string().min(1),
  tests: z.array(
    z.object({
      description: z.string().min(1),
      run: z.string().min(1),
      expect: z.any(),
    })
  ).min(1),
  hints: z.tuple([z.string().min(1)]).rest(z.string()),
  explanation: z.string().min(1),
});

export const ExerciseStepSchema = z.discriminatedUnion('type', [
  MultipleChoiceStepSchema,
  TrueFalseStepSchema,
  OrderStepSchema,
  MatchStepSchema,
  FillBlankStepSchema,
  CodePredictStepSchema,
  CodeChallengeStepSchema,
]);

export const StepSchema = z.discriminatedUnion('type', [
  TheoryStepSchema,
  MultipleChoiceStepSchema,
  TrueFalseStepSchema,
  OrderStepSchema,
  MatchStepSchema,
  FillBlankStepSchema,
  CodePredictStepSchema,
  CodeChallengeStepSchema,
]);

export const SummarySchema = z.object({
  bullets: z.array(z.string().min(1)).min(2).max(5),
  notebookText: z.string().min(1),
});

export const SourceSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  url: z.string().optional(),
  license: z.string().min(1),
  tier: z.enum(['A', 'B', 'C']),
  accessedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de acesso deve ser AAAA-MM-DD'),
});

export const ReviewSchema = z.object({
  lastReviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de revisão deve ser AAAA-MM-DD'),
  reviewer: z.string().min(1),
  nextReviewAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Próxima revisão deve ser AAAA-MM-DD').optional(),
});

export const CanonicalLessonSchema = z.object({
  id: z.string().min(1),
  moduleId: z.string().min(1),
  title: z.string().min(1),
  estimatedMinutes: z.union([
    z.literal(5),
    z.literal(6),
    z.literal(7),
    z.literal(8),
    z.literal(9),
    z.literal(10),
  ]),
  objective: z.string().min(1),
  steps: z.array(StepSchema).min(3, 'Toda lição deve ter no mínimo 3 passos (teoria + prática + resumo)'),
  summary: SummarySchema,
  sources: z.array(SourceSchema).optional(),
  review: ReviewSchema.optional(),
});

// ========================================================================
// 2. REGRAS EXTRAS DE VALIDAÇÃO (SPRINT 3 §2.2)
// ========================================================================

/**
 * Normaliza texto para comparação (minúsculas, sem pontuação ou acentos).
 */
export function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, '')
    .trim();
}

/**
 * Valida se alguma pista contém a resposta correta literal.
 * Retorna true se a pista for válida (não contém a resposta literal).
 */
export function validateHintDoesNotContainAnswer(hint: string, answerText: string): boolean {
  const normHint = normalizeText(hint);
  const normAnswer = normalizeText(answerText);

  // Se a resposta for muito curta (1 ou 2 caracteres, ex: "0" ou "if"), ignora falso-positivo de substring
  if (normAnswer.length < 3) {
    return true;
  }

  // Se a pista contiver a resposta exata como palavra ou frase inteira, é uma infração
  const regex = new RegExp(`\\b${normAnswer}\\b`, 'i');
  return !regex.test(normHint);
}

// ========================================================================
// 3. COMPATIBILIDADE COM O DATA LAKE ATUAL (Legacy Schema)
// ========================================================================

export const LegacyTheorySchema = z.object({
  title: z.string().optional(),
  explanation: z.string().min(1),
  keyTakeaway: z.string().optional(),
  image: z.string().optional(),
});

export const LegacyExerciseSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  title: z.string().optional(),
  instruction: z.string().optional(),
  question: z.string().optional(),
  prompt: z.string().optional(),
  hints: z.any().optional(),
  options: z.array(OptionSchema).optional(),
  correctId: z.string().optional(),
  explanation: z.string().optional(),
  codeSlotData: z.object({
    prompt: z.string().optional(),
    beforeSlot: z.string().optional(),
    afterSlot: z.string().optional(),
    expectedAnswer: z.string(),
    placeholder: z.string().optional(),
  }).optional(),
  tokenData: z.object({
    targetTokens: z.array(z.string()),
    availableTokens: z.array(z.string()),
  }).optional(),
  bugData: z.object({
    codeLines: z.array(z.string()),
    buggyLineIndex: z.number(),
    correctionOptions: z.array(OptionSchema),
  }).optional(),
  compilerData: z.object({
    codeSnippet: z.string(),
    outputOptions: z.array(OptionSchema),
  }).optional(),
  solution: z.string().optional(),
  starterCode: z.string().optional(),
  tests: z.array(
    z.object({
      description: z.string(),
      run: z.string(),
      expect: z.any(),
    })
  ).optional(),
});

export const LessonSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  duration: z.string().optional(),
  xp: z.number().int().nonnegative().default(10),
  description: z.string().optional(),
  content: z.string().optional(),
  theoryCard: LegacyTheorySchema.optional(),
  exercises: z.array(LegacyExerciseSchema).default([]),
  options: z.array(OptionSchema).optional(),
  summary: z.object({
    bullets: z.array(z.string()),
    notebookText: z.string(),
  }).optional(),
  steps: z.array(StepSchema).optional(),
});

export const ModuleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  order: z.number().int().optional(),
  lessons: z.array(LessonSchema).min(1),
});

export const TrackSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  shortTitle: z.string().optional(),
  description: z.string().optional(),
  color: z.string(),
  secondaryColor: z.string().optional(),
  iconName: z.string().optional(),
  modules: z.array(ModuleSchema).min(1),
});

export type LessonValid = z.infer<typeof LessonSchema>;
export type ModuleValid = z.infer<typeof ModuleSchema>;
export type TrackValid = z.infer<typeof TrackSchema>;
export type StepValid = z.infer<typeof StepSchema>;
export type TheoryStepValid = z.infer<typeof TheoryStepSchema>;
export type ExerciseStepValid = z.infer<typeof ExerciseStepSchema>;
