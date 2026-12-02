import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLessonStatus,
  getModuleStatus,
  isModuleCompleted,
  calculateModuleProgress,
  calculateTrackProgress,
  LessonProgress,
  MinimalModule,
} from './progress';

const mockModules: MinimalModule[] = [
  {
    id: 'mod-1',
    lessons: [{ id: 'l1' }, { id: 'l2' }, { id: 'l3' }],
  },
  {
    id: 'mod-2',
    lessons: [{ id: 'l4' }, { id: 'l5' }],
  },
];

describe('Regras de Desbloqueio e Progresso (services/progress.ts)', () => {
  it('1. Primeira lição do primeiro módulo está sempre disponível (available) no estado inicial', () => {
    const progress: Record<string, LessonProgress> = {};
    const status = computeLessonStatus('l1', 0, 0, mockModules, progress);
    assert.equal(status, 'available');
  });

  it('2. Segunda lição do primeiro módulo está bloqueada (locked) se a primeira não foi concluída', () => {
    const progress: Record<string, LessonProgress> = {};
    const status = computeLessonStatus('l2', 0, 1, mockModules, progress);
    assert.equal(status, 'locked');
  });

  it('3. Segunda lição desbloqueia (available) imediatamente após a primeira ser concluída', () => {
    const progress: Record<string, LessonProgress> = {
      l1: { status: 'completed', bestScore: 1.0, completedAt: 1700000000 },
    };
    const status = computeLessonStatus('l2', 0, 1, mockModules, progress);
    assert.equal(status, 'available');
  });

  it('4. Módulo 1 só é considerado completed quando todas as suas lições forem completed', () => {
    const partialProgress: Record<string, LessonProgress> = {
      l1: { status: 'completed' },
      l2: { status: 'completed' },
    };
    assert.equal(isModuleCompleted(mockModules[0], partialProgress), false);
    assert.equal(getModuleStatus(0, mockModules, partialProgress), 'available');

    const fullProgress: Record<string, LessonProgress> = {
      l1: { status: 'completed' },
      l2: { status: 'completed' },
      l3: { status: 'completed' },
    };
    assert.equal(isModuleCompleted(mockModules[0], fullProgress), true);
    assert.equal(getModuleStatus(0, mockModules, fullProgress), 'completed');
  });

  it('5. Primeira lição do Módulo 2 está bloqueada se o Módulo 1 não estiver completo', () => {
    const progress: Record<string, LessonProgress> = {
      l1: { status: 'completed' },
      l2: { status: 'completed' },
      // l3 não completada
    };
    const mod2Status = getModuleStatus(1, mockModules, progress);
    assert.equal(mod2Status, 'locked');

    const l4Status = computeLessonStatus('l4', 1, 0, mockModules, progress);
    assert.equal(l4Status, 'locked');
  });

  it('6. Primeira lição do Módulo 2 é desbloqueada quando o Módulo 1 fica completo', () => {
    const progress: Record<string, LessonProgress> = {
      l1: { status: 'completed' },
      l2: { status: 'completed' },
      l3: { status: 'completed' },
    };
    const mod2Status = getModuleStatus(1, mockModules, progress);
    assert.equal(mod2Status, 'available');

    const l4Status = computeLessonStatus('l4', 1, 0, mockModules, progress);
    assert.equal(l4Status, 'available');
  });

  it('7. Lição concluída mantém status completed mesmo se reavaliada', () => {
    const progress: Record<string, LessonProgress> = {
      l1: { status: 'completed', bestScore: 0.9, completedAt: 1700000000 },
    };
    const status = computeLessonStatus('l1', 0, 0, mockModules, progress);
    assert.equal(status, 'completed');
  });

  it('8. Calcula métricas de porcentagem de conclusão corretamente', () => {
    const progress: Record<string, LessonProgress> = {
      l1: { status: 'completed' },
      l2: { status: 'completed' },
    };
    const mod1Metrics = calculateModuleProgress(mockModules[0].lessons, progress);
    assert.equal(mod1Metrics.completed, 2);
    assert.equal(mod1Metrics.total, 3);
    assert.equal(mod1Metrics.percentage, 67); // Math.round(2/3 * 100)

    const trackMetrics = calculateTrackProgress(mockModules, progress);
    assert.equal(trackMetrics.completed, 2);
    assert.equal(trackMetrics.total, 5);
    assert.equal(trackMetrics.percentage, 40); // 2/5 * 100
  });

  it('9. Lição pausada preserva status in_progress e passo salvo sem ser marcada como completed', () => {
    const progress: Record<string, LessonProgress> = {
      l1: { status: 'in_progress', lastStepIndex: 2 },
    };
    const status = computeLessonStatus('l1', 0, 0, mockModules, progress);
    assert.equal(status, 'in_progress');
    assert.equal(progress.l1.lastStepIndex, 2);
    assert.equal(isModuleCompleted(mockModules[0], progress), false);
  });

  it('10. Barra de progresso da lição avança monotonicamente sem retroceder ao clicar em Continuar', () => {
    const { computeLessonProgressRatio } = require('./progress');
    const step0 = computeLessonProgressRatio({
      currentStepIndex: 0,
      totalStepsCount: 4,
      isSummaryStep: false,
      isChecked: false,
      isCurrentCorrect: false,
    });
    const step1 = computeLessonProgressRatio({
      currentStepIndex: 1,
      totalStepsCount: 4,
      isSummaryStep: false,
      isChecked: false,
      isCurrentCorrect: false,
    });
    const step1Answered = computeLessonProgressRatio({
      currentStepIndex: 1,
      totalStepsCount: 4,
      isSummaryStep: false,
      isChecked: true,
      isCurrentCorrect: true,
    });
    const step2Clean = computeLessonProgressRatio({
      currentStepIndex: 2,
      totalStepsCount: 4,
      isSummaryStep: false,
      isChecked: false,
      isCurrentCorrect: false,
    });
    const summary = computeLessonProgressRatio({
      currentStepIndex: 3,
      totalStepsCount: 4,
      isSummaryStep: true,
      isChecked: false,
      isCurrentCorrect: false,
    });

    assert.ok(step1 >= step0);
    assert.ok(step1Answered >= step1);
    assert.equal(step2Clean, step1Answered);
    assert.equal(summary, 1);
  });
});
