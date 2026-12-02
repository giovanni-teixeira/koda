import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { executeIdeCode } from './ideRuntime';
import { IDE_ONBOARDING_SNIPPETS } from '../data/ideSnippetsData';

function makeInputFeeder(values: (string | null)[]) {
  let idx = 0;
  const prompts: string[] = [];
  return {
    prompts,
    onRequestInput: async (promptText: string) => {
      prompts.push(promptText);
      const next = idx < values.length ? values[idx] : '';
      idx++;
      return next;
    },
  };
}

describe('Runtime Interativo da Koda IDE (src/services/ideRuntime.ts)', () => {
  it('1. Executa calculadora interativa em Python com múltiplas entradas via input() e if/elif/else aninhados', async () => {
    const code = `
print("=== Calculadora ===")
a = float(input("Digite o 1º número: "))
b = float(input("Digite o 2º número: "))
op = input("Operação (+, -, *, /): ")

if op == "+":
    print("Resultado:", a + b)
elif op == "/":
    if b == 0:
        print("Divisão por zero!")
    else:
        print("Resultado:", a / b)
else:
    print("Outra operação")
`;

    const feeder = makeInputFeeder(['12,5', '2.5', '+']);
    const streamedLogs: string[] = [];

    const res = await executeIdeCode('python', code, {
      onLog: (line) => streamedLogs.push(line),
      onRequestInput: feeder.onRequestInput,
    });

    assert.equal(res.success, true, res.errorMessage ?? '');
    assert.deepEqual(feeder.prompts, [
      'Digite o 1º número: ',
      'Digite o 2º número: ',
      'Operação (+, -, *, /): ',
    ]);
    assert.deepEqual(streamedLogs, ['=== Calculadora ===', 'Resultado: 15']);
    assert.deepEqual(res.logs, streamedLogs);
  });

  it('2. Suporta f-strings, laços for, divisão inteira (//) e funções def com input() em Python', async () => {
    const code = `
def ler_dobro():
    valor = int(input("Valor inteiro: "))
    return valor * 2

dobro = ler_dobro()
metade_int = 11 // 2
print(f"Dobro={dobro}, Metade={metade_int}")
for i in range(1, 3):
    print("Passo", i)
`;

    const feeder = makeInputFeeder(['7']);
    const res = await executeIdeCode('python', code, {
      onRequestInput: feeder.onRequestInput,
    });

    assert.equal(res.success, true, res.errorMessage ?? '');
    assert.deepEqual(feeder.prompts, ['Valor inteiro: ']);
    assert.deepEqual(res.logs, ['Dobro=14, Metade=5', 'Passo 1', 'Passo 2']);
  });

  it('3. Executa calculadora interativa em JavaScript com prompt(), métodos encadeados e funções auxiliares', async () => {
    const code = `
function pedirOperacao() {
  return prompt("Operação:").trim();
}
const x = Number(prompt("Primeiro número:"));
const y = Number(prompt("Segundo número:"));
const op = pedirOperacao();
if (op === "*") {
  console.log("Produto:", x * y);
} else {
  console.log("Soma:", x + y);
}
`;

    const feeder = makeInputFeeder(['6', '7', ' * ']);
    const res = await executeIdeCode('javascript', code, {
      onRequestInput: feeder.onRequestInput,
    });

    assert.equal(res.success, true, res.errorMessage ?? '');
    assert.deepEqual(feeder.prompts, ['Primeiro número:', 'Segundo número:', 'Operação:']);
    assert.deepEqual(res.logs, ['Produto: 42']);
  });

  it('4. Preserva # , True, input() e prompt() literais dentro de strings sem corromper o código', async () => {
    const pyCode = `msg = "Texto com # e True e input()"\nprint(msg)`;
    const pyRes = await executeIdeCode('python', pyCode);
    assert.equal(pyRes.success, true, pyRes.errorMessage ?? '');
    assert.deepEqual(pyRes.logs, ['Texto com # e True e input()']);

    const jsCode = `const s = "prompt('falso') // comentario";\nconsole.log(s);`;
    const jsRes = await executeIdeCode('javascript', jsCode);
    assert.equal(jsRes.success, true, jsRes.errorMessage ?? '');
    assert.deepEqual(jsRes.logs, ["prompt('falso') // comentario"]);
  });

  it('5. Interrompe a execução imediatamente com cancelled=true quando o usuário cancela o prompt', async () => {
    const code = `
a = input("Primeiro valor: ")
b = input("Segundo valor: ")
print("Nunca deve imprimir", a, b)
`;
    const feeder = makeInputFeeder(['10', null]);
    const res = await executeIdeCode('python', code, {
      onRequestInput: feeder.onRequestInput,
    });

    assert.equal(res.success, false);
    assert.equal(res.cancelled, true);
    assert.deepEqual(res.logs, []);
  });

  it('6. Retorna erro amigável em conversão numérica inválida e protege contra loop infinito', async () => {
    const invalidRes = await executeIdeCode('python', 'x = int(input("N:"))', {
      onRequestInput: async () => 'abc',
    });
    assert.equal(invalidRes.success, false);
    assert.match(invalidRes.errorMessage || '', /ValueError/);

    const loopRes = await executeIdeCode('python', 'while True:\n    pass');
    assert.equal(loopRes.success, false);
    assert.match(loopRes.errorMessage || '', /loop/i);
  });

  it('7. Todos os snippets iniciais da Koda IDE executam sem erros em Python e JavaScript', async () => {
    for (const snippet of IDE_ONBOARDING_SNIPPETS) {
      const pyRes = await executeIdeCode('python', snippet.pythonCode, {
        onRequestInput: async () => '5',
      });
      assert.equal(
        pyRes.success,
        true,
        `Snippet Python "${snippet.id}" falhou: ${pyRes.errorMessage}`
      );
      assert.ok(pyRes.logs.length > 0, `Snippet Python "${snippet.id}" deve gerar saída`);

      const jsRes = await executeIdeCode('javascript', snippet.jsCode, {
        onRequestInput: async () => '5',
      });
      assert.equal(
        jsRes.success,
        true,
        `Snippet JS "${snippet.id}" falhou: ${jsRes.errorMessage}`
      );
      assert.ok(jsRes.logs.length > 0, `Snippet JS "${snippet.id}" deve gerar saída`);
    }
  });
});
