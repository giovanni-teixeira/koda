import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { executeJavaScriptSafely, translateJavaScriptError } from './sandbox';

describe('Sandbox de Execução de Código (Sprint 3 §7)', () => {
  it('1. Executa console.log com sucesso e captura a saída', async () => {
    const code = `
      const a = 10;
      const b = 20;
      console.log("Resultado:", a + b);
    `;
    const res = await executeJavaScriptSafely(code);
    assert.equal(res.success, true);
    assert.equal(res.logs.length, 1);
    assert.equal(res.logs[0], 'Resultado: 30');
  });

  it('2. Interrompe loop infinito com mensagem amigável sem travar', async () => {
    const infiniteLoopCode = `
      let i = 0;
      while (true) {
        i++;
      }
    `;
    const res = await executeJavaScriptSafely(infiniteLoopCode);
    assert.equal(res.success, false);
    assert.ok(res.error);
    assert.match(res.error.friendly, /loop ou repetição sem fim/i);
  });

  it('3. Traduz ReferenceError para PT-BR didático', async () => {
    const code = `
      const x = 5;
      console.log(variavelInexistente);
    `;
    const res = await executeJavaScriptSafely(code);
    assert.equal(res.success, false);
    assert.ok(res.error);
    assert.match(res.error.friendly, /não reconheceu o nome/i);
  });

  it('4. Traduz TypeError para PT-BR didático', async () => {
    const code = `
      const num = 42;
      num();
    `;
    const res = await executeJavaScriptSafely(code);
    assert.equal(res.success, false);
    assert.ok(res.error);
    assert.match(res.error.friendly, /função/i);
  });

  it('5. Avalia testes de code_challenge corretamente', async () => {
    const code = `
      function somar(a, b) {
        return a + b;
      }
    `;
    const tests = [
      { description: 'Soma 2 + 3 = 5', run: 'somar(2, 3)', expect: 5 },
      { description: 'Soma 10 + 20 = 30', run: 'somar(10, 20)', expect: 30 },
      { description: 'Soma 1 + 1 = 2', run: 'somar(1, 1)', expect: 2 },
    ];
    const res = await executeJavaScriptSafely(code, tests);
    assert.equal(res.success, true);
    assert.ok(res.testResults);
    assert.equal(res.testResults.length, 3);
    assert.equal(res.testResults.every((t) => t.passed), true);
  });
});
