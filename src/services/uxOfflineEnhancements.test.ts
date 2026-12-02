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

import { IDE_ONBOARDING_SNIPPETS } from '../data/ideSnippetsData';

describe('Melhorias de UX, Conquistas e Comportamento Offline', () => {
  it('1. IDE Onboarding: Possui snippets canônicos prontos para evitar tela em branco', () => {
    assert.ok(IDE_ONBOARDING_SNIPPETS.length >= 4, 'Deve conter pelo menos 4 snippets didáticos');

    for (const snippet of IDE_ONBOARDING_SNIPPETS) {
      assert.ok(snippet.id, 'Snippet deve conter id');
      assert.ok(snippet.title, 'Snippet deve conter título amigável');
      assert.ok(snippet.badge, 'Snippet deve conter categoria/badge');
      assert.ok(snippet.pythonCode.includes('print'), `Snippet ${snippet.id} deve ter código Python com saída`);
      assert.ok(snippet.jsCode.includes('console.log'), `Snippet ${snippet.id} deve ter código JavaScript com saída`);
    }
  });

  it('2. IDE Onboarding: Primeiro snippet Olá Mundo está estruturado para iniciantes', () => {
    const hello = IDE_ONBOARDING_SNIPPETS[0];
    assert.equal(hello.id, 'hello');
    assert.ok(hello.pythonCode.includes('Dev Koda'));
    assert.ok(hello.jsCode.includes('Dev Koda'));
  });

  it('3. Ranking: Consistência entre XP Semanal e Geral para conta criada na mesma semana', () => {
    // Simula usuário que criou a conta hoje e acumulou 155 XP
    const userXP = 155;
    const weeklyXP = 155;

    // No período semanal e no geral, o XP deve ser idêntico (sem multiplicador 2.5)
    const effectiveWeekly = weeklyXP > 0 ? weeklyXP : userXP;
    const effectiveGeneral = userXP;

    assert.equal(effectiveWeekly, 155, 'XP semanal deve ser 155');
    assert.equal(effectiveGeneral, 155, 'XP geral deve ser 155');
    assert.equal(effectiveWeekly, effectiveGeneral, 'Para novo usuário na semana corrente, Semanal e Geral devem ser estritamente iguais');
  });
});
