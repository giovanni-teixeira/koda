import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

if (typeof window === 'undefined') {
  (global as any).window = {
    localStorage: {
      getItem: () => null,
      setItem: () => null,
      removeItem: () => null,
      clear: () => null,
    },
  };
}

import { COURSES_DATA } from '../data/coursesData';
import { useProgressStore } from '../state/progress';
import { useAppStore } from '../store/useAppStore';
import { getSocraticHint, getDidacticExplanation } from './kodaAmberTutor';
import { computeLessonStatus, getModuleStatus } from './progress';
import { executeJavaScriptSafely } from './sandbox';
import { syncUserToCloud } from './dbService';

describe('Validação de Funcionamento 100% Offline do Curso e Módulos (Melhoria 1)', () => {
  it('1. Catálogo de cursos e módulos está 100% embutido localmente sem dependência de rede', () => {
    assert.ok(COURSES_DATA.length >= 2, 'COURSES_DATA deve conter pelo menos 2 cursos canônicos');
    const letramento = COURSES_DATA.find((c) => c.id === 'track-letramento');
    assert.ok(letramento, 'Curso de Letramento Digital deve existir no catálogo estático');
    assert.ok(letramento.modules.length >= 4, 'Letramento Digital deve ter no mínimo 4 módulos');

    for (const mod of letramento.modules) {
      assert.ok(mod.id, 'Módulo deve possuir ID');
      assert.ok(mod.title, 'Módulo deve possuir título');
      assert.ok(mod.lessons.length > 0, `Módulo ${mod.id} deve conter lições`);
      for (const lesson of mod.lessons) {
        assert.ok(lesson.id, `Lição no módulo ${mod.id} deve ter ID`);
        assert.ok(lesson.title, `Lição ${lesson.id} deve ter título`);
      }
    }
  });

  it('2. Gerenciamento de download offline é estritamente POR MÓDULO e não por curso', async () => {
    const store = useAppStore.getState();
    const mod1Id = 'mod-1-aparelho-bateria';
    const mod2Id = 'mod-2-toques-gestos';

    // Garante estado inicial limpo
    await store.removeModuleDownload(mod1Id);
    await store.removeModuleDownload(mod2Id);

    // Baixa apenas o Módulo 1
    await store.downloadModule(mod1Id);

    const updatedState = useAppStore.getState();
    assert.equal(
      updatedState.downloadedModules[mod1Id],
      true,
      'Módulo 1 deve estar registrado como baixado/offline'
    );
    assert.equal(
      Boolean(updatedState.downloadedModules[mod2Id]),
      false,
      'Módulo 2 NÃO deve ser afetado pelo download do Módulo 1'
    );

    // Baixa Módulo 2 e depois remove apenas Módulo 1
    await store.downloadModule(mod2Id);
    await store.removeModuleDownload(mod1Id);

    const finalState = useAppStore.getState();
    assert.equal(
      Boolean(finalState.downloadedModules[mod1Id]),
      false,
      'Módulo 1 deve ter sido removido do armazenamento local'
    );
    assert.equal(
      finalState.downloadedModules[mod2Id],
      true,
      'Módulo 2 deve continuar salvo offline de forma independente'
    );
  });

  it('3. Execução, progresso e pontuação de lições funcionam 100% offline no dispositivo', () => {
    const progressStore = useProgressStore.getState();
    const appStore = useAppStore.getState();

    const testLessonId = 'lesson-offline-test-1';
    progressStore.startLesson(testLessonId);
    progressStore.saveStep(testLessonId, 2);

    const currentProg = useProgressStore.getState().lessons[testLessonId];
    assert.equal(currentProg.status, 'in_progress');
    assert.equal(currentProg.lastStepIndex, 2);

    // Conclusão offline da lição
    progressStore.completeLesson(testLessonId, 1.0);
    appStore.completeLesson(testLessonId, 25);

    const completedProg = useProgressStore.getState().lessons[testLessonId];
    assert.equal(completedProg.status, 'completed');
    assert.equal(completedProg.bestScore, 1.0);
  });

  it('4. Koda Âmbar Tutor e Explicação Didática funcionam offline sem conexão com IA externa', () => {
    const sampleExercise = {
      id: 'ex-off-1',
      question: 'Como conectar a uma rede Wi-Fi com segurança?',
      type: 'multiple_choice',
      hints: {
        concept: 'Wi-Fi precisa de senha e rede confiável.',
        example: 'Nas configurações, procure o nome do seu roteador.',
        detailed: 'Redes públicas desprotegidas podem expor suas informações.',
      },
      options: [
        { id: '1', text: 'Entrar nas Configurações, selecionar Wi-Fi e digitar a senha', isCorrect: true, explanation: 'Perfeito!' },
        { id: '2', text: 'Desligar o aparelho e ligar novamente', isCorrect: false },
      ],
    };

    const sampleLesson = {
      id: 'l-off-1',
      title: 'Conexões e Redes',
      xp: 20,
      steps: [],
    };

    const hint1 = getSocraticHint(1, {
      exercise: sampleExercise as any,
      lesson: sampleLesson as any,
      moduleTitle: 'Redes e Wi-Fi',
    });

    const hint2 = getSocraticHint(2, {
      exercise: sampleExercise as any,
      lesson: sampleLesson as any,
      moduleTitle: 'Redes e Wi-Fi',
    });

    const explanation = getDidacticExplanation({
      exercise: sampleExercise as any,
      lesson: sampleLesson as any,
      moduleTitle: 'Redes e Wi-Fi',
    });

    assert.ok(hint1.socraticQuestionText.length > 10, 'Dica de Nível 1 deve ser gerada localmente');
    assert.ok(hint2.socraticQuestionText.length > 10, 'Dica de Nível 2 deve ser gerada localmente');
    assert.ok(explanation.goldenRule.length > 10, 'Explicação didática deve conter Regra de Ouro gerada localmente');
  });

  it('5. Sandbox de código executa localmente sem servidor', async () => {
    const code = 'const x = 10; const y = 20; console.log(x + y);';
    const result = await executeJavaScriptSafely(code);

    assert.equal(result.success, true);
    assert.equal(result.logs[0], '30');
  });

  it('6. Falha total de rede na sincronização em nuvem é silenciosa e não quebra a experiência do aluno', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => {
      throw new Error('Network offline');
    }) as typeof fetch;

    try {
      // Simula ambiente offline sem poluir o Firestore de produção
      const syncResult = await syncUserToCloud({
        email: 'offline.student@local.koda',
        name: 'Aluno Offline',
        xp: 200,
        streak: 1,
      });

      assert.equal(syncResult, false);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('7. Permite pré-download offline de módulos futuros mesmo mantendo as lições bloqueadas na progressão', async () => {
    const course = COURSES_DATA.find((c) => c.id === 'track-letramento');
    assert.ok(course && course.modules.length >= 3);

    const futureMod = course.modules[2];
    const store = useAppStore.getState();
    await store.removeModuleDownload(futureMod.id);

    // Sem progresso prévio, o módulo futuro permanece bloqueado para jogar...
    assert.equal(getModuleStatus(2, course.modules, {}), 'locked');
    assert.equal(
      computeLessonStatus(futureMod.lessons[0].id, 2, 0, course.modules, {}),
      'locked'
    );

    // ...mas o pré-download offline deve concluir com sucesso normalmente
    await store.downloadModule(futureMod.id);
    assert.equal(useAppStore.getState().downloadedModules[futureMod.id], true);

    await store.removeModuleDownload(futureMod.id);
  });
});
