import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialExerciseState,
  exerciseReducer,
  resolveOptionVisualState,
} from './exerciseStateMachine';

describe('Máquina de Estados de Exercícios (Sprint 1 §4)', () => {
  it('1. Estado inicial é idle, sem feedback e sem respostas', () => {
    const state = createInitialExerciseState(0, 3);
    assert.equal(state.status, 'idle');
    assert.equal(state.currentStepIndex, 0);
    assert.equal(state.totalSteps, 3);
    assert.equal(state.feedback, null);
    assert.equal(state.isCompleted, false);
  });

  it('2. Selecionar uma opção transita de idle para answered', () => {
    let state = createInitialExerciseState(0, 3);
    state = exerciseReducer(state, {
      type: 'SELECT_ANSWER',
      payload: { selectedOptionId: 'opt-2' },
    });
    assert.equal(state.status, 'answered');
    assert.equal(state.answerData.selectedOptionId, 'opt-2');
  });

  it('3. Limpar a seleção transita de answered de volta para idle', () => {
    let state = createInitialExerciseState(0, 3);
    state = exerciseReducer(state, {
      type: 'SELECT_ANSWER',
      payload: { selectedOptionId: 'opt-2' },
    });
    state = exerciseReducer(state, { type: 'CLEAR_SELECTION' });
    assert.equal(state.status, 'idle');
    assert.deepEqual(state.answerData, {});
  });

  it('4. Ignora CHECK_ANSWER se o estado ainda for idle', () => {
    let state = createInitialExerciseState(0, 3);
    state = exerciseReducer(state, {
      type: 'CHECK_ANSWER',
      evaluator: () => ({ isCorrect: true, message: 'Não deveria rodar' }),
    });
    assert.equal(state.status, 'idle');
    assert.equal(state.feedback, null);
  });

  it('5. CHECK_ANSWER com resposta correta transita para correct', () => {
    let state = createInitialExerciseState(0, 3);
    state = exerciseReducer(state, {
      type: 'SELECT_ANSWER',
      payload: { selectedOptionId: 'opt-correct' },
    });
    state = exerciseReducer(state, {
      type: 'CHECK_ANSWER',
      evaluator: () => ({ isCorrect: true, message: 'Resposta exata!' }),
    });
    assert.equal(state.status, 'correct');
    assert.equal(state.feedback?.isCorrect, true);
    assert.equal(state.feedback?.message, 'Resposta exata!');
  });

  it('6. CHECK_ANSWER com resposta incorreta transita para incorrect com whyWrong', () => {
    let state = createInitialExerciseState(0, 3);
    state = exerciseReducer(state, {
      type: 'SELECT_ANSWER',
      payload: { selectedOptionId: 'opt-wrong' },
    });
    state = exerciseReducer(state, {
      type: 'CHECK_ANSWER',
      evaluator: () => ({
        isCorrect: false,
        message: 'Tente novamente.',
        whyWrong: 'A tag div não possui significado semântico.',
      }),
    });
    assert.equal(state.status, 'incorrect');
    assert.equal(state.feedback?.isCorrect, false);
    assert.equal(state.feedback?.whyWrong, 'A tag div não possui significado semântico.');
  });

  it('7. Em incorrect, a ação RETRY limpa seleção e volta para idle do mesmo passo', () => {
    let state = createInitialExerciseState(0, 3);
    state = exerciseReducer(state, {
      type: 'SELECT_ANSWER',
      payload: { selectedOptionId: 'opt-wrong' },
    });
    state = exerciseReducer(state, {
      type: 'CHECK_ANSWER',
      evaluator: () => ({ isCorrect: false, message: 'Erro' }),
    });
    state = exerciseReducer(state, { type: 'RETRY' });
    assert.equal(state.status, 'idle');
    assert.equal(state.currentStepIndex, 0);
    assert.equal(state.feedback, null);
    assert.deepEqual(state.answerData, {});
  });

  it('8. Em correct, CONTINUE avança para o próximo passo em idle', () => {
    let state = createInitialExerciseState(0, 3);
    state = exerciseReducer(state, {
      type: 'SELECT_ANSWER',
      payload: { selectedOptionId: 'opt-correct' },
    });
    state = exerciseReducer(state, {
      type: 'CHECK_ANSWER',
      evaluator: () => ({ isCorrect: true, message: 'Correto!' }),
    });
    state = exerciseReducer(state, { type: 'CONTINUE' });
    assert.equal(state.status, 'idle');
    assert.equal(state.currentStepIndex, 1);
    assert.equal(state.feedback, null);
    assert.deepEqual(state.answerData, {});
  });

  it('9. No último passo, CONTINUE transita para isCompleted = true', () => {
    let state = createInitialExerciseState(2, 3); // Último passo (índice 2 de 3)
    state = exerciseReducer(state, {
      type: 'SELECT_ANSWER',
      payload: { selectedOptionId: 'opt-correct' },
    });
    state = exerciseReducer(state, {
      type: 'CHECK_ANSWER',
      evaluator: () => ({ isCorrect: true, message: 'Finalizado!' }),
    });
    state = exerciseReducer(state, { type: 'CONTINUE' });
    assert.equal(state.isCompleted, true);
  });

  it('10. REQUEST_HINT incrementa o nível de pistas progressivamente até 3', () => {
    let state = createInitialExerciseState(0, 3);
    assert.equal(state.unlockedHintLevel, 0);

    state = exerciseReducer(state, { type: 'REQUEST_HINT' });
    assert.equal(state.unlockedHintLevel, 1);

    state = exerciseReducer(state, { type: 'REQUEST_HINT' });
    assert.equal(state.unlockedHintLevel, 2);

    state = exerciseReducer(state, { type: 'REQUEST_HINT' });
    assert.equal(state.unlockedHintLevel, 3);

    // Tentativa extra não passa de 3
    state = exerciseReducer(state, { type: 'REQUEST_HINT' });
    assert.equal(state.unlockedHintLevel, 3);
  });

  it('11. Sem vidas/punições: permite errar mais de 5 vezes seguidas e continuar tentando até acertar', () => {
    let state = createInitialExerciseState(0, 3);

    for (let attempt = 1; attempt <= 7; attempt++) {
      state = exerciseReducer(state, {
        type: 'SELECT_ANSWER',
        payload: { selectedOptionId: `opt-wrong-${attempt}` },
      });
      state = exerciseReducer(state, {
        type: 'CHECK_ANSWER',
        evaluator: () => ({ isCorrect: false, message: 'Tente novamente.' }),
      });
      assert.equal(state.status, 'incorrect');

      state = exerciseReducer(state, { type: 'RETRY' });
      assert.equal(state.status, 'idle');
      assert.equal(state.currentStepIndex, 0);
    }

    state = exerciseReducer(state, {
      type: 'SELECT_ANSWER',
      payload: { selectedOptionId: 'opt-correct' },
    });
    state = exerciseReducer(state, {
      type: 'CHECK_ANSWER',
      evaluator: () => ({ isCorrect: true, message: 'Acertou!' }),
    });
    assert.equal(state.status, 'correct');
  });

  it('12. MELHORIA-001: ao errar alternativa de múltipla escolha, destaca apenas a errada e nunca revela o gabarito em verde', () => {
    // Usuário selecionou a opção B (errada) e verificou: opção A (certa) deve ficar neutra
    assert.equal(
      resolveOptionVisualState({
        isSelected: true,
        isOptionCorrect: false,
        isChecked: true,
        isAnswerCorrect: false,
      }),
      'incorrect'
    );
    assert.equal(
      resolveOptionVisualState({
        isSelected: false,
        isOptionCorrect: true,
        isChecked: true,
        isAnswerCorrect: false,
      }),
      'neutral'
    );
    assert.equal(
      resolveOptionVisualState({
        isSelected: false,
        isOptionCorrect: false,
        isChecked: true,
        isAnswerCorrect: false,
      }),
      'neutral'
    );

    // Somente quando o aluno acerta a alternativa correta fica verde ('correct')
    assert.equal(
      resolveOptionVisualState({
        isSelected: true,
        isOptionCorrect: true,
        isChecked: true,
        isAnswerCorrect: true,
      }),
      'correct'
    );
  });
});
