export type ExerciseStateStatus =
  | 'idle'
  | 'answered'
  | 'checking'
  | 'correct'
  | 'incorrect';

export interface ExerciseAnswerData {
  type?: string;
  selectedOptionId?: string | null;
  selectedTokens?: string[];
  buggyLineIndex?: number | null;
  correctionId?: string | null;
  typedText?: string;
  orderIndices?: number[];
  pairsMatched?: Record<string, string>;
}

export interface ExerciseFeedback {
  isCorrect: boolean;
  title: string;
  message: string;
  whyWrong?: string;
}

export interface ExerciseMachineState {
  status: ExerciseStateStatus;
  currentStepIndex: number;
  totalSteps: number;
  answerData: ExerciseAnswerData;
  feedback: ExerciseFeedback | null;
  unlockedHintLevel: number; // 0..3
  isCompleted: boolean;
}

export type ExerciseAction =
  | { type: 'SELECT_ANSWER'; payload: Partial<ExerciseAnswerData> }
  | { type: 'CLEAR_SELECTION' }
  | { type: 'CHECK_ANSWER'; evaluator: () => { isCorrect: boolean; message: string; whyWrong?: string } }
  | { type: 'RETRY' }
  | { type: 'CONTINUE' }
  | { type: 'REQUEST_HINT' }
  | { type: 'INIT_STEP'; stepIndex: number; totalSteps: number };

export function createInitialExerciseState(
  stepIndex = 0,
  totalSteps = 1
): ExerciseMachineState {
  return {
    status: 'idle',
    currentStepIndex: stepIndex,
    totalSteps,
    answerData: {},
    feedback: null,
    unlockedHintLevel: 0,
    isCompleted: false,
  };
}

/**
 * Reducer da Máquina de Estados de Exercícios (Sprint 1 §4.4)
 * idle -> answered -> checking -> correct | incorrect -> (continuar | tentar de novo) -> idle(próximo)
 */
export function exerciseReducer(
  state: ExerciseMachineState,
  action: ExerciseAction
): ExerciseMachineState {
  switch (action.type) {
    case 'INIT_STEP': {
      return {
        ...state,
        status: 'idle',
        currentStepIndex: action.stepIndex,
        totalSteps: action.totalSteps,
        answerData: {},
        feedback: null,
        unlockedHintLevel: 0,
        isCompleted: false,
      };
    }

    case 'SELECT_ANSWER': {
      // Só aceita seleção em idle, answered ou incorreto (permitindo nova tentativa direta)
      if (state.status !== 'idle' && state.status !== 'answered' && state.status !== 'incorrect') {
        return state;
      }
      const updatedData: ExerciseAnswerData = {
        ...state.answerData,
        ...action.payload,
      };

      // Avalia se há dados válidos de resposta
      const hasContent = Boolean(
        updatedData.selectedOptionId ||
        (updatedData.selectedTokens && updatedData.selectedTokens.length > 0) ||
        (updatedData.buggyLineIndex !== null && updatedData.buggyLineIndex !== undefined) ||
        (updatedData.typedText && updatedData.typedText.trim().length > 0) ||
        (updatedData.orderIndices && updatedData.orderIndices.length > 0)
      );

      return {
        ...state,
        status: hasContent ? 'answered' : 'idle',
        answerData: updatedData,
        // Limpa feedback anterior se estiver selecionando novamente
        feedback: state.status === 'incorrect' ? null : state.feedback,
      };
    }

    case 'CLEAR_SELECTION': {
      if (state.status === 'correct' || state.status === 'checking') {
        return state;
      }
      return {
        ...state,
        status: 'idle',
        answerData: {},
        feedback: null,
      };
    }

    case 'CHECK_ANSWER': {
      // Só é permitido verificar quando há resposta preenchida
      if (state.status !== 'answered') {
        return state;
      }

      // Execução síncrona e local (Sprint 1 §4.5)
      const result = action.evaluator();
      if (result.isCorrect) {
        return {
          ...state,
          status: 'correct',
          feedback: {
            isCorrect: true,
            title: 'Excelente!',
            message: result.message,
          },
        };
      } else {
        return {
          ...state,
          status: 'incorrect',
          feedback: {
            isCorrect: false,
            title: 'Quase lá!',
            message: result.message,
            whyWrong: result.whyWrong,
          },
        };
      }
    }

    case 'RETRY': {
      // "Tentar novamente" volta ao estado idle do MESMO exercício limpando resposta e feedback (§4.6)
      if (state.status !== 'incorrect') {
        return state;
      }
      return {
        ...state,
        status: 'idle',
        answerData: {},
        feedback: null,
      };
    }

    case 'CONTINUE': {
      // Só pode avançar se acertou (§4.7)
      if (state.status !== 'correct') {
        return state;
      }
      const nextIndex = state.currentStepIndex + 1;
      if (nextIndex < state.totalSteps) {
        return {
          ...state,
          status: 'idle',
          currentStepIndex: nextIndex,
          answerData: {},
          feedback: null,
          unlockedHintLevel: 0,
        };
      } else {
        return {
          ...state,
          isCompleted: true,
        };
      }
    }

    case 'REQUEST_HINT': {
      // Revela próximo nível de pista (até o nível 3)
      if (state.unlockedHintLevel >= 3) {
        return state;
      }
      return {
        ...state,
        unlockedHintLevel: state.unlockedHintLevel + 1,
      };
    }

    default:
      return state;
  }
}

export type OptionVisualState = 'neutral' | 'selected' | 'correct' | 'incorrect';

export interface ResolveOptionVisualStateParams {
  isSelected: boolean;
  isOptionCorrect: boolean;
  isChecked: boolean;
  isAnswerCorrect: boolean;
}

/**
 * Resolve o destaque visual de uma alternativa sem revelar o gabarito após erro.
 * Quando o aluno erra (`isChecked && !isAnswerCorrect`), apenas a alternativa
 * incorreta selecionada recebe `'incorrect'`; a correta permanece `'neutral'`.
 */
export function resolveOptionVisualState({
  isSelected,
  isOptionCorrect,
  isChecked,
  isAnswerCorrect,
}: ResolveOptionVisualStateParams): OptionVisualState {
  if (!isChecked) {
    return isSelected ? 'selected' : 'neutral';
  }
  if (isAnswerCorrect && isOptionCorrect) {
    return 'correct';
  }
  if (!isAnswerCorrect && isSelected && !isOptionCorrect) {
    return 'incorrect';
  }
  return 'neutral';
}
