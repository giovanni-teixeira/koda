import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getSocraticHint, getDidacticExplanation } from './kodaAmberTutor';
import { Lesson, LessonExercise } from '../data/coursesData';

const mockLesson: Lesson = {
  id: 'm1-l1',
  title: 'Segurança e Golpes no Pix',
  duration: '5 min',
  xp: 25,
  type: 'concept',
  description: 'Aprenda a identificar e evitar golpes digitais no dia a dia.',
  content: 'Teoria sobre verificação de transações financeiras.',
  theoryCard: {
    title: 'Segurança em Primeiro Lugar',
    explanation: 'Bancos e instituições sérias nunca pedem transferências de teste.',
    keyTakeaway: 'Desconfie de pedidos de dinheiro com urgência emocional.',
  },
  exercises: [],
  options: [],
  practicalTip: 'Nunca transfira dinheiro para cancelar outra transação.',
};

const mockExercise: LessonExercise = {
  id: 'ex-1',
  type: 'bug_hunter',
  title: 'Caça ao Golpe',
  instruction: 'Identifique na mensagem a linha que contém o golpe.',
  hints: {
    concept: 'Golpistas usam urgência para induzir a transferências imediatas.',
    example: 'Exemplo: "Faça um Pix de R$ 500 para cancelar o débito indevido".',
    detailed: 'A linha 3 pede um Pix de teste. Nenhum banco solicita dinheiro para estornar.',
  },
  bugData: {
    prompt: 'Qual linha é golpista?',
    buggyLineIndex: 2,
    bugExplanation: 'A linha 3 solicita Pix para cancelamento. Isso é um golpe clássico.',
    correctionOptions: [
      {
        id: 'c1',
        text: 'Bloquear o remetente e contatar o banco oficial',
        isCorrect: true,
        explanation: 'Bloquear o remetente impede que o golpista continue a tentativa de fraude.',
      },
    ],
  },
};

describe('Koda Âmbar Tutor Socrático (services/kodaAmberTutor.ts)', () => {
  it('1. Gera pista de Nível 1 contextualizada com o módulo sem repetir texto estático genérico', () => {
    const hint = getSocraticHint(1, {
      exercise: mockExercise,
      lesson: mockLesson,
      moduleTitle: 'Módulo 2: Golpes Digitais',
    });

    assert.ok(hint.tutorNote.includes('Módulo 2: Golpes Digitais'));
    assert.ok(hint.tutorNote.includes(mockExercise.hints.concept));
    assert.ok(hint.socraticQuestionLabel.includes('Segurança e Golpes no Pix'));
    // Não repete a instrução crua nem usa frase genérica sem sentido
    assert.ok(hint.socraticQuestionText.includes('Segurança e Golpes no Pix'));
    assert.ok(!hint.socraticQuestionText.includes('Se você comparar o estado atual'));
  });

  it('2. Gera pista de Nível 2 com raciocínio guiado para eliminação de alternativas', () => {
    const hint = getSocraticHint(2, {
      exercise: mockExercise,
      lesson: mockLesson,
      moduleTitle: 'Módulo 2: Golpes Digitais',
    });

    assert.ok(hint.tutorNote.includes(mockExercise.hints.example));
    assert.equal(hint.socraticQuestionLabel, 'Raciocínio Guiado & Eliminação:');
    assert.ok(hint.socraticQuestionText.includes('Compare a linha com erro'));
  });

  it('3. Gera pista de Nível 3 apontando o ponto decisivo da resolução', () => {
    const hint = getSocraticHint(3, {
      exercise: mockExercise,
      lesson: mockLesson,
      moduleTitle: 'Módulo 2: Golpes Digitais',
    });

    assert.ok(hint.tutorNote.includes(mockExercise.hints.detailed));
    assert.equal(hint.socraticQuestionLabel, 'Conclusão Lógica e Ponto Decisivo:');
    assert.ok(hint.socraticQuestionText.includes('desarmada'));
  });

  it('4. Gera Explicação Didática estruturada em 3 passos com a Regra de Ouro do Koda', () => {
    const explanation = getDidacticExplanation({
      exercise: mockExercise,
      lesson: mockLesson,
      moduleTitle: 'Módulo 2: Golpes Digitais',
    });

    assert.ok(explanation.moduleContext.includes('Módulo 2'));
    assert.ok(explanation.coreExplanation.includes('golpe clássico'));
    assert.equal(explanation.stepByStepBreakdown.length, 3);
    assert.ok(explanation.stepByStepBreakdown[0].title.includes('Cenário'));
    assert.ok(explanation.stepByStepBreakdown[1].title.includes('Mecanismo'));
    assert.ok(explanation.stepByStepBreakdown[2].title.includes('Por Que'));
    assert.equal(explanation.goldenRule, mockLesson.practicalTip);
  });

  it('5. Evita redundância "No módulo sobre Módulo" ao introduzir módulos e unidades', () => {
    const modHint = getSocraticHint(1, {
      exercise: mockExercise,
      lesson: mockLesson,
      moduleTitle: 'Módulo 1: Programação do Zero',
    });
    assert.equal(modHint.tutorNote.toLowerCase().includes('no módulo sobre módulo'), false);
    assert.ok(modHint.tutorNote.startsWith('Olá! No Módulo 1: Programação do Zero,'));

    const unitHint = getSocraticHint(1, {
      exercise: mockExercise,
      lesson: mockLesson,
      moduleTitle: 'Unidade 2: Estruturas de Controle',
    });
    assert.ok(unitHint.tutorNote.startsWith('Olá! Na Unidade 2: Estruturas de Controle,'));

    const plainHint = getSocraticHint(1, {
      exercise: mockExercise,
      lesson: mockLesson,
      courseTitle: 'Programação do Zero',
    });
    assert.ok(plainHint.tutorNote.startsWith('Olá! No conteúdo de "Programação do Zero",'));
  });
});
