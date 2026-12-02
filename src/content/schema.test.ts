import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CanonicalLessonSchema,
  validateHintDoesNotContainAnswer,
} from './schema';

describe('Schema de Conteúdo e Regras de Validação (Sprint 3 §2)', () => {
  it('1. Valida lição canônica estruturada corretamente', () => {
    const validLesson = {
      id: 'ld-m1-l1',
      moduleId: 'ld-m1',
      title: 'O que tem dentro do celular?',
      estimatedMinutes: 6 as const,
      objective: 'Diferenciar hardware de software.',
      steps: [
        {
          type: 'theory' as const,
          title: 'Introdução',
          body: 'Todo celular é composto por peças e programas.',
          callout: {
            kind: 'tip' as const,
            text: 'Pense no celular como um corpo humano.',
          },
        },
        {
          type: 'theory' as const,
          title: 'O Hardware',
          body: 'Hardware são os componentes físicos que podemos tocar.',
        },
        {
          type: 'multiple_choice' as const,
          id: 'ex-1',
          question: 'A tela do celular é um exemplo de:',
          options: [
            { id: '1', text: 'Hardware', isCorrect: true },
            { id: '2', text: 'Software', isCorrect: false, whyWrong: 'Software são os aplicativos.' },
          ],
          correctId: '1',
          hints: ['Pense se a tela é algo físico que você pode tocar.', 'É um componente de vidro.'],
          explanation: 'A tela é uma peça física de vidro e circuitos.',
        },
      ],
      summary: {
        bullets: ['Hardware é a parte física.', 'Software são os programas.'],
        notebookText: 'Hardware = peças físicas. Software = aplicativos.',
      },
    };

    const parsed = CanonicalLessonSchema.safeParse(validLesson);
    assert.equal(parsed.success, true);
  });

  it('2. Rejeita lição com menos de 3 passos', () => {
    const invalidLesson = {
      id: 'ld-m1-l1',
      moduleId: 'ld-m1',
      title: 'Título',
      estimatedMinutes: 5 as const,
      objective: 'Objetivo',
      steps: [
        {
          type: 'theory' as const,
          body: 'Apenas um passo.',
        },
      ],
      summary: {
        bullets: ['Ponto 1', 'Ponto 2'],
        notebookText: 'Resumo',
      },
    };

    const parsed = CanonicalLessonSchema.safeParse(invalidLesson);
    assert.equal(parsed.success, false);
  });

  it('3. Regra de Pistas: Rejeita pista que contém a resposta literal', () => {
    const hintWithAnswer = 'A resposta certa é Hardware, que você toca.';
    const answer = 'Hardware';
    const isValid = validateHintDoesNotContainAnswer(hintWithAnswer, answer);
    assert.equal(isValid, false, 'Dica contendo a resposta literal deve ser rejeitada');
  });

  it('4. Regra de Pistas: Aceita pista didática sem citar a resposta', () => {
    const didacticHint = 'Pense no que você pode segurar com a sua mão física.';
    const answer = 'Hardware';
    const isValid = validateHintDoesNotContainAnswer(didacticHint, answer);
    assert.equal(isValid, true, 'Dica sem a resposta literal deve ser aceita');
  });
});
