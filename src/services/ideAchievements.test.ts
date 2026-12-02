import { describe, it, beforeEach } from 'node:test';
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

import { IDE_ONBOARDING_SNIPPETS } from '../data/ideSnippetsData';
import {
  DEFAULT_SEED_CODES,
  evaluateProgrammingMasterAchievement,
  isPrebuiltTemplateCode,
} from './ideAchievements';
import { useAppStore } from '../store/useAppStore';

describe('Conquista Mestre da Programação (Koda IDE)', () => {
  beforeEach(() => {
    useAppStore.getState().resetAllProgress();
  });

  it('1. Identifica corretamente códigos prontos, vazios e boilerplate inicial como templates', () => {
    assert.equal(isPrebuiltTemplateCode(''), true);
    assert.equal(isPrebuiltTemplateCode('   \n  '), true);

    for (const snippet of IDE_ONBOARDING_SNIPPETS) {
      assert.equal(isPrebuiltTemplateCode(snippet.pythonCode), true);
      assert.equal(isPrebuiltTemplateCode(snippet.jsCode), true);
    }

    for (const seed of DEFAULT_SEED_CODES) {
      assert.equal(isPrebuiltTemplateCode(seed), true);
    }

    assert.equal(isPrebuiltTemplateCode('# Meu Script\nprint("Olá mundo!")\n'), true);
    assert.equal(isPrebuiltTemplateCode('// Meu Script\nconsole.log("Olá mundo!");\n'), true);
    assert.equal(isPrebuiltTemplateCode('print("Meu próprio cálculo:", 2 + 2)'), false);
    assert.equal(isPrebuiltTemplateCode('console.log("Teste próprio", 10 * 5);'), false);
  });

  it('2. Salvar exemplos prontos em Python e JavaScript sem executar código próprio não desbloqueia a conquista', () => {
    const store = useAppStore.getState();
    store.savePlaygroundProject({
      id: 'sample-py',
      title: 'Exemplo Python',
      lang: 'python',
      code: IDE_ONBOARDING_SNIPPETS[0].pythonCode,
    });
    store.savePlaygroundProject({
      id: 'sample-js',
      title: 'Exemplo JS',
      lang: 'javascript',
      code: IDE_ONBOARDING_SNIPPETS[1].jsCode,
    });

    assert.equal(store.recordIdeExecution('python', IDE_ONBOARDING_SNIPPETS[0].pythonCode), false);
    assert.equal(store.recordIdeExecution('javascript', IDE_ONBOARDING_SNIPPETS[1].jsCode), false);

    const progress = evaluateProgrammingMasterAchievement(useAppStore.getState().executedIdeLanguages);
    assert.equal(progress.isUnlocked, false);
    assert.equal(progress.current, 0);
    assert.equal(progress.progressText, '0 / 2 linguagens');
  });

  it('3. Desbloqueia apenas após executar código próprio válido em Python e JavaScript', () => {
    const store = useAppStore.getState();

    assert.equal(store.recordIdeExecution('python', 'nome = "Ana"\nprint("Oi", nome)'), true);
    let progress = evaluateProgrammingMasterAchievement(useAppStore.getState().executedIdeLanguages);
    assert.equal(progress.isUnlocked, false);
    assert.equal(progress.current, 1);
    assert.equal(progress.progressText, '1 / 2 linguagens');

    assert.equal(store.recordIdeExecution('javascript', 'const total = 7 * 6;\nconsole.log(total);'), true);
    progress = evaluateProgrammingMasterAchievement(useAppStore.getState().executedIdeLanguages);
    assert.equal(progress.isUnlocked, true);
    assert.equal(progress.current, 2);
    assert.equal(progress.progressText, '2 / 2 linguagens');
  });

  it('4. Reseta o progresso de execução da IDE ao fazer logout ou resetAllProgress', () => {
    const store = useAppStore.getState();
    store.recordIdeExecution('python', 'print(123)');
    store.recordIdeExecution('javascript', 'console.log(123)');
    assert.equal(useAppStore.getState().executedIdeLanguages.length, 2);

    store.logout();
    assert.deepEqual(useAppStore.getState().executedIdeLanguages, []);

    const progressAfterLogout = evaluateProgrammingMasterAchievement(
      useAppStore.getState().executedIdeLanguages
    );
    assert.equal(progressAfterLogout.isUnlocked, false);
    assert.equal(progressAfterLogout.current, 0);
  });
});
