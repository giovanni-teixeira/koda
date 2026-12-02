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

import {
  CANONICAL_DICTIONARY_TERMS,
  getDictionaryTermsForLesson,
  searchDictionaryTerms,
  DictionaryTerm,
} from '../data/devDictionaryData';
import { useAppStore } from '../store/useAppStore';

describe('Dicionário Dev e Retenção de Aprendizado', () => {
  it('1. Possui catálogo canônico com termos categorizados e definições completas', () => {
    assert.ok(CANONICAL_DICTIONARY_TERMS.length >= 20, 'Dicionário deve conter no mínimo 20 termos canônicos');
    
    for (const item of CANONICAL_DICTIONARY_TERMS) {
      assert.ok(item.id, 'Termo deve ter um id único');
      assert.ok(item.term, `Termo ${item.id} deve ter um título`);
      assert.ok(item.definition.length > 15, `Termo ${item.term} deve ter uma definição didática`);
      assert.ok(item.category, `Termo ${item.term} deve ter uma categoria`);
      assert.ok(item.lessonId, `Termo ${item.term} deve ter a lição de origem`);
    }
  });

  it('2. Obtém termos correspondentes a uma lição com getDictionaryTermsForLesson', () => {
    const terms = getDictionaryTermsForLesson('ld-m1-l1');
    assert.ok(terms.length > 0, 'Lição ld-m1-l1 deve ter termos associados');
    
    const hasHardware = terms.some((t) => t.id === 'hardware');
    const hasSoftware = terms.some((t) => t.id === 'software');
    assert.equal(hasHardware, true, 'Deve conter Hardware');
    assert.equal(hasSoftware, true, 'Deve conter Software');
  });

  it('3. Desbloqueia termos no store useAppStore sem duplicar entradas', () => {
    const { unlockDictionaryTerms } = useAppStore.getState();

    const initialTerms: DictionaryTerm[] = [
      {
        id: 'termo-teste-1',
        term: 'Termo Teste 1',
        definition: 'Definição de teste 1',
        category: 'Programação',
        lessonId: 'test-lesson',
        unlockedAt: '10/11/2026',
      },
    ];

    unlockDictionaryTerms(initialTerms);

    let state = useAppStore.getState();
    assert.ok(state.unlockedDictionaryTerms.some((t) => t.id === 'termo-teste-1'));

    // Desbloquear o mesmo termo novamente não deve duplicá-lo
    unlockDictionaryTerms(initialTerms);
    state = useAppStore.getState();
    const count = state.unlockedDictionaryTerms.filter((t) => t.id === 'termo-teste-1').length;
    assert.equal(count, 1, 'Não deve duplicar termos já desbloqueados');
  });

  it('4. Adiciona notas no Caderno Digital mantendo persistência offline', () => {
    const { saveNotebookEntry } = useAppStore.getState();

    saveNotebookEntry({
      id: 'test-note-1',
      title: 'Resumo Automático: O que é Hardware e Software',
      content: 'Hardware são os componentes físicos. Software são os programas.',
      courseId: 'intro-comp',
      courseTitle: 'Fundamentos da Computação',
      lessonId: 'ld-m1-l1',
    });

    const state = useAppStore.getState();
    const found = state.notebookEntries.find((n) => n.id === 'test-note-1');
    assert.ok(found, 'Nota da lição deve existir no Caderno Digital');
    assert.equal(found?.courseTitle, 'Fundamentos da Computação');
  });

  it('5. Encontra termos de Redes (WLAN e 4G) na lição ld-m1-l4 e via searchDictionaryTerms', () => {
    const lessonTerms = getDictionaryTermsForLesson('ld-m1-l4');
    assert.ok(lessonTerms.some((t) => t.id === 'wlan-wifi'), 'Deve incluir Wi-Fi (WLAN)');
    assert.ok(lessonTerms.some((t) => t.id === 'dados-moveis'), 'Deve incluir Dados Móveis (4G/5G)');

    const wlanSearch = searchDictionaryTerms('WLAN');
    assert.ok(wlanSearch.some((t) => t.id === 'wlan-wifi'));

    const mobileSearch = searchDictionaryTerms('4G');
    assert.ok(mobileSearch.some((t) => t.id === 'dados-moveis'));
  });
});
