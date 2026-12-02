export type LessonStatus = 'locked' | 'available' | 'in_progress' | 'completed';

export interface LessonProgress {
  status: LessonStatus;
  bestScore?: number;        // 0..1
  completedAt?: number;      // timestamp (ms)
  lastStepIndex?: number;    // índice do passo para retomar
}

export interface MinimalLesson {
  id: string;
}

export interface MinimalModule {
  id: string;
  lessons: MinimalLesson[];
}

/**
 * Verifica se um módulo específico está completado (todas as lições têm status 'completed').
 */
export function isModuleCompleted(
  module: MinimalModule,
  lessonsProgress: Record<string, LessonProgress>
): boolean {
  if (!module.lessons || module.lessons.length === 0) return false;
  return module.lessons.every((lesson) => lessonsProgress[lesson.id]?.status === 'completed');
}

/**
 * Retorna o status de um módulo: 'locked' | 'available' | 'completed'.
 */
export function getModuleStatus(
  moduleIndex: number,
  allModules: MinimalModule[],
  lessonsProgress: Record<string, LessonProgress>
): 'locked' | 'available' | 'completed' {
  const currentModule = allModules[moduleIndex];
  if (!currentModule) return 'locked';

  if (isModuleCompleted(currentModule, lessonsProgress)) {
    return 'completed';
  }

  // O primeiro módulo está sempre disponível
  if (moduleIndex === 0) {
    return 'available';
  }

  // Módulos subsequentes dependem da conclusão do módulo anterior
  const prevModule = allModules[moduleIndex - 1];
  if (prevModule && isModuleCompleted(prevModule, lessonsProgress)) {
    return 'available';
  }

  return 'locked';
}

/**
 * Determina o status calculado de uma lição específica respeitando a hierarquia:
 * 1. Se já possui progresso persistido ('completed' ou 'in_progress'), preserva.
 * 2. Se for a 1ª lição do 1º módulo: 'available'.
 * 3. Se for a 1ª lição de um módulo posterior: 'available' se o módulo anterior estiver completo; senão 'locked'.
 * 4. Se for a lição K+1 no mesmo módulo: 'available' se a lição K for 'completed'; senão 'locked'.
 */
export function computeLessonStatus(
  lessonId: string,
  moduleIndex: number,
  lessonIndex: number,
  allModules: MinimalModule[],
  lessonsProgress: Record<string, LessonProgress>
): LessonStatus {
  const existing = lessonsProgress[lessonId];
  if (existing?.status === 'completed') {
    return 'completed';
  }
  if (existing?.status === 'in_progress') {
    return 'in_progress';
  }

  const moduleStatus = getModuleStatus(moduleIndex, allModules, lessonsProgress);
  if (moduleStatus === 'locked') {
    return 'locked';
  }

  // Se o módulo está disponível ou completado:
  if (lessonIndex === 0) {
    return 'available';
  }

  const currentModule = allModules[moduleIndex];
  const prevLesson = currentModule?.lessons[lessonIndex - 1];
  if (prevLesson && lessonsProgress[prevLesson.id]?.status === 'completed') {
    return 'available';
  }

  return 'locked';
}

/**
 * Calcula métricas de conclusão de um módulo.
 */
export function calculateModuleProgress(
  moduleLessons: MinimalLesson[],
  lessonsProgress: Record<string, LessonProgress>
): { completed: number; total: number; percentage: number } {
  const total = moduleLessons.length;
  if (total === 0) return { completed: 0, total: 0, percentage: 0 };

  const completed = moduleLessons.filter(
    (l) => lessonsProgress[l.id]?.status === 'completed'
  ).length;

  return {
    completed,
    total,
    percentage: Math.round((completed / total) * 100),
  };
}

/**
 * Calcula métricas de conclusão de uma trilha completa.
 */
export function calculateTrackProgress(
  modules: MinimalModule[],
  lessonsProgress: Record<string, LessonProgress>
): { completed: number; total: number; percentage: number } {
  const allLessons = modules.flatMap((m) => m.lessons);
  return calculateModuleProgress(allLessons, lessonsProgress);
}

/**
 * Calcula a razão de preenchimento da barra de progresso dentro de uma lição (0.05..1).
 * Garante progressão monotônica da esquerda para a direita ao avançar entre passos.
 */
export function computeLessonProgressRatio({
  currentStepIndex,
  totalStepsCount,
  isSummaryStep,
  isChecked,
  isCurrentCorrect,
}: {
  currentStepIndex: number;
  totalStepsCount: number;
  isSummaryStep: boolean;
  isChecked: boolean;
  isCurrentCorrect: boolean;
}): number {
  if (isSummaryStep) return 1;
  if (totalStepsCount <= 0) return 0.05;
  const completedInStep = isChecked && isCurrentCorrect ? 1 : 0;
  return Math.min(1, Math.max(0.05, (currentStepIndex + completedInStep) / totalStepsCount));
}
