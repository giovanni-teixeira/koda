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

import { useAppStore } from '../store/useAppStore';
import {
  IDE_LANGUAGE_OPTIONS,
  buildStarterCodeForScript,
  formatScriptFilename,
} from './ideWorkspace';

describe('Koda IDE workspace multi-file & language options', () => {
  it('exposes selectable Python 3 and JavaScript language options', () => {
    assert.deepEqual(
      IDE_LANGUAGE_OPTIONS.map((o) => o.id),
      ['python', 'javascript']
    );
    assert.equal(IDE_LANGUAGE_OPTIONS[0].label, 'Python 3');
    assert.equal(IDE_LANGUAGE_OPTIONS[1].label, 'JavaScript');
  });

  it('formats script titles cleanly into .py and .js filenames without duplicate extensions', () => {
    assert.equal(formatScriptFilename('Minha Calculadora', 'python'), 'minha_calculadora.py');
    assert.equal(formatScriptFilename('Projeto.js', 'javascript'), 'projeto.js');
    assert.equal(formatScriptFilename('  ', 'python'), 'script.py');
  });

  it('creates and persists multiple isolated scripts without overwriting earlier files', () => {
    const store = useAppStore.getState();
    const initialCount = store.savedPlaygroundProjects.length;

    const pyId = `test-py-${Date.now()}`;
    const jsId = `test-js-${Date.now() + 1}`;

    store.savePlaygroundProject({
      id: pyId,
      title: 'Script Python Teste',
      lang: 'python',
      code: buildStarterCodeForScript('Script Python Teste', 'python'),
    });
    store.savePlaygroundProject({
      id: jsId,
      title: 'Script JS Teste',
      lang: 'javascript',
      code: buildStarterCodeForScript('Script JS Teste', 'javascript'),
    });

    const projects = useAppStore.getState().savedPlaygroundProjects;
    assert.equal(projects.length, initialCount + 2);
    assert.equal(projects.find((p) => p.id === pyId)?.lang, 'python');
    assert.equal(projects.find((p) => p.id === jsId)?.lang, 'javascript');

    store.deletePlaygroundProject(pyId);
    store.deletePlaygroundProject(jsId);
  });
});
