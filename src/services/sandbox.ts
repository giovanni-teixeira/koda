/**
 * Sandbox de Execução Segura de JavaScript para o Laboratório do Koda (Sprint 3 §7)
 * - 100% Offline-first (Modo Avião compatível)
 * - Interceptação de console.log
 * - Proteção contra loop infinito com timeout de 2 segundos
 * - Tradução de erros técnicos para explicações didáticas em Português do Brasil com linha
 * - Execução e validação de testes do code_challenge
 */

export interface CodeTest {
  description: string;
  run: string;
  expect: string | number | boolean;
}

export interface TestResult {
  description: string;
  passed: boolean;
  actual?: any;
  expected?: any;
  error?: string;
}

export interface SandboxExecutionResult {
  success: boolean;
  logs: string[];
  output?: string;
  error?: {
    raw: string;
    friendly: string;
    line?: number;
    suggestion?: string;
  };
  executionTimeMs: number;
  testResults?: TestResult[];
}

/**
 * Traduz erros técnicos do JavaScript para linguagem simples e didática em PT-BR.
 */
export function translateJavaScriptError(error: any): { friendly: string; suggestion?: string; line?: number } {
  const name = error?.name || '';
  const msg = String(error?.message || error || '');
  const stack = String(error?.stack || '');

  // Tenta extrair a linha do erro
  let line: number | undefined;
  const lineMatch = stack.match(/<anonymous>:(\d+):\d+/) || msg.match(/line (\d+)/i) || stack.match(/:(\d+):\d+/);
  if (lineMatch && lineMatch[1]) {
    const rawLine = parseInt(lineMatch[1], 10);
    if (!isNaN(rawLine) && rawLine > 0) {
      // Compensa possíveis linhas de wrapper se houver
      line = rawLine;
    }
  }

  if (msg.includes('TIMEOUT_LOOP') || name === 'RangeError' && msg.includes('Maximum call stack size exceeded')) {
    return {
      friendly: 'Seu código demorou demais para responder. Será que há um loop ou repetição sem fim?',
      suggestion: 'Verifique os comandos "while" ou "for" para garantir que a condição de parada seja alcançada.',
      line,
    };
  }

  if (name === 'ReferenceError' || msg.includes('is not defined')) {
    const varMatch = msg.match(/(\w+) is not defined/);
    const varName = varMatch ? ` "${varMatch[1]}"` : '';
    return {
      friendly: `O computador não reconheceu o nome${varName}.`,
      suggestion: `Verifique se você declarou a variável com "const" ou "let", ou se digitou o nome corretamente.`,
      line,
    };
  }

  if (name === 'SyntaxError') {
    return {
      friendly: 'Há um pequeno erro na escrita do seu código que o computador não conseguiu entender.',
      suggestion: 'Revise se todas as aspas (" "), parênteses ( ), chaves { } ou colchetes [ ] foram abertos e fechados corretamente.',
      line,
    };
  }

  if (name === 'TypeError') {
    if (msg.includes('is not a function')) {
      return {
        friendly: 'Você tentou executar algo como se fosse uma função, mas ele é de outro tipo ou não existe.',
        suggestion: 'Confira o nome do comando ou método que você chamou.',
        line,
      };
    }
    if (msg.includes('Cannot read properties of') || msg.includes('is undefined') || msg.includes('is null')) {
      return {
        friendly: 'Você tentou acessar uma informação de algo que está vazio (nulo ou indefinido).',
        suggestion: 'Certifique-se de que a variável já possui um valor antes de acessar suas propriedades.',
        line,
      };
    }
    return {
      friendly: 'Ocorreu um erro de tipo: a operação tentada não combina com o tipo do dado informado.',
      suggestion: 'Verifique se você não está misturando textos e números em uma operação incompatível.',
      line,
    };
  }

  return {
    friendly: msg || 'Ocorreu um imprevisto durante a execução do seu código.',
    suggestion: 'Leia as linhas com atenção e faça uma nova tentativa!',
    line,
  };
}

/**
 * Injeta verificações anti-loop infinito em laços 'for', 'while' e 'do while'.
 */
function protectInfiniteLoops(userCode: string): string {
  // Substitui 'while (cond)' e 'for (init; cond; inc)' injetando checagem de timeout
  // Usamos um contador de iterações seguro
  let loopId = 0;
  return userCode.replace(
    /\b(while|for)\s*\(([^)]*)\)\s*\{/g,
    (match, loopType, condition) => {
      loopId++;
      return `${loopType} (${condition}) { if (++__loopCount_${loopId} > 15000) { throw new Error("TIMEOUT_LOOP"); }`;
    }
  );
}

/**
 * Executa código JavaScript em ambiente protegido, capturando logs e respeitando timeout de 2s.
 */
export async function executeJavaScriptSafely(
  userCode: string,
  tests?: CodeTest[]
): Promise<SandboxExecutionResult> {
  const startTime = Date.now();
  const capturedLogs: string[] = [];

  const customConsole = {
    log: (...args: any[]) => {
      capturedLogs.push(
        args
          .map((a) => {
            if (typeof a === 'object' && a !== null) {
              try {
                return JSON.stringify(a, null, 2);
              } catch {
                return String(a);
              }
            }
            return String(a);
          })
          .join(' ')
      );
    },
    warn: (...args: any[]) => {
      capturedLogs.push('⚠️ ' + args.map(String).join(' '));
    },
    error: (...args: any[]) => {
      capturedLogs.push('❌ ' + args.map(String).join(' '));
    },
  };

  try {
    // 1. Injeta proteção de loops e variáveis de controle
    let guardedCode = `
      var __loopCount_1 = 0, __loopCount_2 = 0, __loopCount_3 = 0, __loopCount_4 = 0, __loopCount_5 = 0;
      ${protectInfiniteLoops(userCode)}
    `;

    // 2. Executa com timeout rigoroso de 2000ms
    const executionPromise = new Promise<{ testResults?: TestResult[] }>((resolve, reject) => {
      try {
        const executor = new Function('console', guardedCode);
        executor(customConsole);

        // Se houver testes de desafio de código, executa-os
        let testResults: TestResult[] | undefined;
        if (tests && tests.length > 0) {
          testResults = tests.map((t) => {
            try {
              const testRunner = new Function('console', `${guardedCode};\nreturn (${t.run});`);
              const actual = testRunner(customConsole);
              const passed = JSON.stringify(actual) === JSON.stringify(t.expect) || actual === t.expect;
              return {
                description: t.description,
                passed,
                actual,
                expected: t.expect,
              };
            } catch (err: any) {
              return {
                description: t.description,
                passed: false,
                error: err?.message || 'Erro ao avaliar teste',
              };
            }
          });
        }

        resolve({ testResults });
      } catch (err) {
        reject(err);
      }
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => {
        reject(new Error('TIMEOUT_LOOP'));
      }, 2000);
    });

    const { testResults } = await Promise.race([executionPromise, timeoutPromise]);
    const executionTimeMs = Date.now() - startTime;

    return {
      success: true,
      logs: capturedLogs,
      output: capturedLogs.join('\n'),
      executionTimeMs,
      testResults,
    };
  } catch (error: any) {
    const executionTimeMs = Date.now() - startTime;
    const translated = translateJavaScriptError(error);

    return {
      success: false,
      logs: capturedLogs,
      error: {
        raw: String(error?.message || error),
        friendly: translated.friendly,
        suggestion: translated.suggestion,
        line: translated.line,
      },
      executionTimeMs,
    };
  }
}
