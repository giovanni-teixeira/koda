import { translateJavaScriptError } from './sandbox';

export type IdeLanguage = 'python' | 'javascript';

export interface IdeRuntimeCallbacks {
  /** Chamado imediatamente a cada saída produzida por print() ou console.log(). */
  onLog?: (line: string) => void;
  /**
   * Chamado quando o código solicita entrada dinâmica via input() (Python) ou prompt() (JS).
   * Deve resolver com o texto digitado pelo usuário, ou null caso a execução seja cancelada.
   */
  onRequestInput?: (promptText: string, defaultValue?: string) => Promise<string | null>;
  /** Sinal opcional para verificar se o usuário interrompeu a execução. */
  isCancelled?: () => boolean;
}

export interface IdeExecutionResult {
  success: boolean;
  cancelled?: boolean;
  logs: string[];
  errorMessage?: string;
}

class IdeExecutionCancelledError extends Error {
  constructor() {
    super('__IDE_EXECUTION_CANCELLED__');
    this.name = 'IdeExecutionCancelledError';
  }
}

class PythonSyntaxOrIndentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PythonSyntaxError';
  }
}

function formatValueForConsole(value: any): string {
  if (value === null) return 'None';
  if (value === undefined) return '';
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

function formatJsValueForConsole(value: any): string {
  if (typeof value === 'object' && value !== null) {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

/**
 * Converte uma f-string de Python (conteúdo interno sem as aspas externas) em template literal JS.
 */
function compilePythonFStringBody(body: string, userFnNames: Set<string>): string {
  let out = '`';
  let i = 0;

  while (i < body.length) {
    const ch = body[i];

    if (ch === '\\' && i + 1 < body.length) {
      out += body[i] + body[i + 1];
      i += 2;
      continue;
    }

    // {{ -> {  e  }} -> }
    if (ch === '{' && body[i + 1] === '{') {
      out += '{';
      i += 2;
      continue;
    }
    if (ch === '}' && body[i + 1] === '}') {
      out += '}';
      i += 2;
      continue;
    }

    if (ch === '{') {
      // Extrai expressão balanceada até '}'
      let depth = 1;
      let j = i + 1;
      let quote: string | null = null;
      while (j < body.length && depth > 0) {
        const c = body[j];
        if (quote) {
          if (c === '\\') {
            j += 2;
            continue;
          }
          if (c === quote) quote = null;
        } else {
          if (c === '"' || c === "'") {
            quote = c;
          } else if (c === '{') {
            depth++;
          } else if (c === '}') {
            depth--;
            if (depth === 0) break;
          }
        }
        j++;
      }

      const rawInner = body.slice(i + 1, j).trim();
      const formatMatch = rawInner.match(/^([\s\S]+?):\.(\d+)f$/);
      if (formatMatch) {
        const exprCompiled = compilePythonExpression(formatMatch[1].trim(), userFnNames);
        const decimals = parseInt(formatMatch[2], 10);
        out += `\${Number(${exprCompiled}).toFixed(${decimals})}`;
      } else {
        const exprCompiled = compilePythonExpression(rawInner, userFnNames);
        out += `\${${exprCompiled}}`;
      }
      i = j + 1;
      continue;
    }

    if (ch === '`' || ch === '$') {
      out += '\\' + ch;
    } else {
      out += ch;
    }
    i++;
  }

  out += '`';
  return out;
}

/**
 * Extrai literais de string (simples, duplas, triplas e f-strings) de um trecho Python,
 * substituindo-os por placeholders __KSTR_n__ para que transformações de operadores/comentários
 * nunca corrompam texto dentro de strings.
 */
function extractPythonStringsAndStripComments(
  code: string,
  userFnNames: Set<string>
): { sanitized: string; literals: string[] } {
  const literals: string[] = [];
  let sanitized = '';
  let i = 0;

  while (i < code.length) {
    const ch = code[i];

    // Comentário Python fora de string: descarta até o fim da linha
    if (ch === '#') {
      while (i < code.length && code[i] !== '\n') {
        i++;
      }
      continue;
    }

    // Detecta prefixo de f-string (f"..." / f'...' / F"..." / F'...')
    const isFPrefix =
      (ch === 'f' || ch === 'F') &&
      (code[i + 1] === '"' || code[i + 1] === "'") &&
      (i === 0 || !/[a-zA-Z0-9_]/.test(code[i - 1]));

    if (isFPrefix || ch === '"' || ch === "'") {
      const startQuoteIdx = isFPrefix ? i + 1 : i;
      const quoteChar = code[startQuoteIdx];
      const isTriple = code.slice(startQuoteIdx, startQuoteIdx + 3) === quoteChar.repeat(3);
      const delimLen = isTriple ? 3 : 1;

      let j = startQuoteIdx + delimLen;
      let rawBody = '';

      while (j < code.length) {
        if (code[j] === '\\' && j + 1 < code.length) {
          rawBody += code[j] + code[j + 1];
          j += 2;
          continue;
        }
        if (isTriple) {
          if (code.slice(j, j + 3) === quoteChar.repeat(3)) {
            j += 3;
            break;
          }
        } else {
          if (code[j] === quoteChar || code[j] === '\n') {
            if (code[j] === quoteChar) j += 1;
            break;
          }
        }
        rawBody += code[j];
        j++;
      }

      let compiledLiteral: string;
      if (isFPrefix) {
        compiledLiteral = compilePythonFStringBody(rawBody, userFnNames);
      } else if (isTriple) {
        compiledLiteral = '`' + rawBody.replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`';
      } else {
        compiledLiteral = `${quoteChar}${rawBody}${quoteChar}`;
      }

      const token = `__KSTR_${literals.length}__`;
      literals.push(compiledLiteral);
      sanitized += token;
      i = j;
      continue;
    }

    sanitized += ch;
    i++;
  }

  return { sanitized, literals };
}

function restoreLiterals(text: string, literals: string[]): string {
  return text.replace(/__KSTR_(\d+)__/g, (_, idxStr) => literals[Number(idxStr)] ?? '');
}

/**
 * Converte divisão inteira Python (a // b) em __pyFloorDiv(a, b) preservando parênteses.
 */
function replacePythonFloorDivision(expr: string): string {
  let result = expr;
  let safety = 0;

  while (result.includes('//') && safety++ < 30) {
    const idx = result.indexOf('//');
    // Não confundir com //= (tratado antes)
    if (result[idx + 2] === '=') break;

    // Encontra operando à esquerda
    let leftStart = idx - 1;
    while (leftStart >= 0 && /\s/.test(result[leftStart])) leftStart--;
    const leftEnd = leftStart + 1;
    if (leftStart >= 0 && result[leftStart] === ')') {
      let depth = 1;
      leftStart--;
      while (leftStart >= 0 && depth > 0) {
        if (result[leftStart] === ')') depth++;
        else if (result[leftStart] === '(') depth--;
        leftStart--;
      }
      // Inclui nome de função se houver, ex: int(a) // 2
      while (leftStart >= 0 && /[a-zA-Z0-9_.]/.test(result[leftStart])) leftStart--;
      leftStart++;
    } else {
      while (leftStart >= 0 && /[a-zA-Z0-9_.]/.test(result[leftStart])) leftStart--;
      leftStart++;
    }

    // Encontra operando à direita
    let rightStart = idx + 2;
    while (rightStart < result.length && /\s/.test(result[rightStart])) rightStart++;
    let rightEnd = rightStart;
    if (result[rightEnd] === '-' || result[rightEnd] === '+') rightEnd++;
    if (result[rightEnd] === '(') {
      let depth = 1;
      rightEnd++;
      while (rightEnd < result.length && depth > 0) {
        if (result[rightEnd] === '(') depth++;
        else if (result[rightEnd] === ')') depth--;
        rightEnd++;
      }
    } else {
      while (rightEnd < result.length && /[a-zA-Z0-9_.]/.test(result[rightEnd])) rightEnd++;
      if (result[rightEnd] === '(') {
        let depth = 1;
        rightEnd++;
        while (rightEnd < result.length && depth > 0) {
          if (result[rightEnd] === '(') depth++;
          else if (result[rightEnd] === ')') depth--;
          rightEnd++;
        }
      }
    }

    const lhs = result.slice(leftStart, leftEnd).trim();
    const rhs = result.slice(rightStart, rightEnd).trim();
    if (!lhs || !rhs) break;

    result =
      result.slice(0, leftStart) +
      `__pyFloorDiv(${lhs}, ${rhs})` +
      result.slice(rightEnd);
  }

  return result;
}

/**
 * Envolve chamadas standalone `sourceName(args)` em `(await targetName(args))` com parênteses balanceados,
 * garantindo que cadeias como `prompt("x").trim()` funcionem após o `await`.
 */
function wrapCallWithAwait(code: string, sourceName: string, targetName: string): string {
  const escaped = sourceName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`\\b${escaped}\\s*\\(`, 'g');

  let result = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(code)) !== null) {
    const start = match.index;
    const prev = start > 0 ? code[start - 1] : '';
    const beforeSlice = code.slice(Math.max(0, start - 16), start);

    // Ignora acesso de método (obj.fn()) ou declaração (`async function fn(` / `function fn(`)
    if (prev === '.' || /[a-zA-Z0-9_$]/.test(prev) || /\bfunction\s+$/.test(beforeSlice)) {
      continue;
    }

    const openParenIdx = code.indexOf('(', start + sourceName.length);
    if (openParenIdx === -1) continue;

    let depth = 1;
    let cursor = openParenIdx + 1;
    while (cursor < code.length && depth > 0) {
      if (code[cursor] === '(') depth++;
      else if (code[cursor] === ')') depth--;
      cursor++;
    }

    if (depth !== 0) continue;

    const closeParenIdx = cursor - 1;
    const rawArgs = code.slice(openParenIdx + 1, closeParenIdx);
    const transformedArgs = wrapCallWithAwait(rawArgs, sourceName, targetName);

    result += code.slice(lastIndex, start);
    result += `(await ${targetName}(${transformedArgs}))`;
    lastIndex = cursor;
    pattern.lastIndex = cursor;
  }

  result += code.slice(lastIndex);
  return result;
}

function transformSanitizedPythonCode(segment: string, userFnNames: Set<string>): string {
  let out = replacePythonFloorDivision(segment);

  out = out
    .replace(/\bTrue\b/g, 'true')
    .replace(/\bFalse\b/g, 'false')
    .replace(/\bNone\b/g, 'null')
    .replace(/\band\b/g, '&&')
    .replace(/\bor\b/g, '||')
    .replace(/\bnot\b/g, '!');

  out = wrapCallWithAwait(out, 'input', '__pyInput');
  out = out.replace(/\bprint\s*\(/g, (m, offset, full) => {
    const prev = offset > 0 ? full[offset - 1] : '';
    if (prev === '.' || /[a-zA-Z0-9_]/.test(prev)) return m;
    return '__pyPrint(';
  });

  for (const fnName of userFnNames) {
    out = wrapCallWithAwait(out, fnName, fnName);
  }

  return out;
}

function compilePythonExpression(expr: string, userFnNames: Set<string>): string {
  const { sanitized, literals } = extractPythonStringsAndStripComments(expr, userFnNames);
  const transformed = transformSanitizedPythonCode(sanitized, userFnNames);
  return restoreLiterals(transformed, literals);
}

/**
 * Une linhas físicas quando há parênteses/colchetes/chaves abertos.
 */
function joinContinuationLines(rawSanitized: string): { indent: number; text: string }[] {
  const physicalLines = rawSanitized.replace(/\r\n/g, '\n').split('\n');
  const logicalLines: { indent: number; text: string }[] = [];

  let buffer = '';
  let currentIndent = 0;
  let openDepth = 0;

  for (const rawLine of physicalLines) {
    const expanded = rawLine.replace(/\t/g, '    ');
    const trimmed = expanded.trim();

    if (openDepth === 0) {
      if (!trimmed) continue;
      currentIndent = expanded.length - expanded.trimStart().length;
      buffer = trimmed;
    } else {
      if (trimmed) {
        buffer += ' ' + trimmed;
      }
    }

    for (const ch of trimmed) {
      if (ch === '(' || ch === '[' || ch === '{') openDepth++;
      else if (ch === ')' || ch === ']' || ch === '}') openDepth = Math.max(0, openDepth - 1);
    }

    if (openDepth === 0 && buffer) {
      logicalLines.push({ indent: currentIndent, text: buffer });
      buffer = '';
    }
  }

  if (buffer) {
    logicalLines.push({ indent: currentIndent, text: buffer });
  }

  return logicalLines;
}

/**
 * Compila um script Python didático para código assíncrono JavaScript com suporte a:
 * - input() / int(input()) / float(input()) interativos com await
 * - print(), f-strings, variáveis, if / elif / else, for / while, def / return
 */
export function transpilePythonToAsyncJs(sourceCode: string): string {
  // Descobre funções definidas pelo usuário primeiro
  const userFnNames = new Set<string>();
  const rawNormalized = sourceCode.replace(/\r\n/g, '\n');
  for (const line of rawNormalized.split('\n')) {
    const fnMatch = line.match(/^\s*def\s+([a-zA-Z_]\w*)\s*\(/);
    if (fnMatch) {
      userFnNames.add(fnMatch[1]);
    }
  }

  const { sanitized, literals } = extractPythonStringsAndStripComments(rawNormalized, userFnNames);
  const logicalLines = joinContinuationLines(sanitized);

  interface BlockFrame {
    indent: number;
    kind: 'root' | 'block' | 'fn';
    params: Set<string>;
    assignedVars: Set<string>;
    lines: string[];
  }

  const rootFrame: BlockFrame = {
    indent: 0,
    kind: 'root',
    params: new Set(),
    assignedVars: new Set(),
    lines: [],
  };

  const frameStack: BlockFrame[] = [rootFrame];

  const getCurrentVarTargetScope = (): BlockFrame => {
    for (let i = frameStack.length - 1; i >= 0; i--) {
      if (frameStack[i].kind === 'fn' || frameStack[i].kind === 'root') {
        return frameStack[i];
      }
    }
    return rootFrame;
  };

  const emitLine = (codeLine: string) => {
    frameStack[frameStack.length - 1].lines.push(codeLine);
  };

  const closeTopBlock = () => {
    const popped = frameStack.pop();
    if (!popped) return;
    if (popped.kind === 'fn') {
      const varsToDeclare = [...popped.assignedVars].filter((v) => !popped.params.has(v));
      if (varsToDeclare.length > 0) {
        popped.lines.unshift(`let ${varsToDeclare.join(', ')};`);
      }
    }
    const parent = frameStack[frameStack.length - 1];
    parent.lines.push(...popped.lines, '}');
  };

  for (let idx = 0; idx < logicalLines.length; idx++) {
    const { indent, text } = logicalLines[idx];

    // Fecha blocos cujo nível de indentação encerrou
    while (frameStack.length > 1 && indent < frameStack[frameStack.length - 1].indent) {
      closeTopBlock();
    }

    const activeScope = getCurrentVarTargetScope();

    // def nome(param1, param2):
    const defMatch = text.match(/^def\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*:$/);
    if (defMatch) {
      const fnName = defMatch[1];
      const rawParams = defMatch[2]
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      const paramNames = rawParams.map((p) => p.split('=')[0].trim());

      emitLine(`async function ${fnName}(${rawParams.map((p) => transformSanitizedPythonCode(p, userFnNames)).join(', ')}) {`);
      const nextIndent =
        idx + 1 < logicalLines.length && logicalLines[idx + 1].indent > indent
          ? logicalLines[idx + 1].indent
          : indent + 4;
      frameStack.push({
        indent: nextIndent,
        kind: 'fn',
        params: new Set(paramNames),
        assignedVars: new Set(),
        lines: [],
      });
      continue;
    }

    // if cond:
    const ifMatch = text.match(/^if\s+([\s\S]+):$/);
    if (ifMatch) {
      const cond = transformSanitizedPythonCode(ifMatch[1].trim(), userFnNames);
      emitLine(`if (__pyBool(${cond})) {`);
      const nextIndent =
        idx + 1 < logicalLines.length && logicalLines[idx + 1].indent > indent
          ? logicalLines[idx + 1].indent
          : indent + 4;
      frameStack.push({
        indent: nextIndent,
        kind: 'block',
        params: new Set(),
        assignedVars: new Set(),
        lines: [],
      });
      continue;
    }

    // elif cond:
    const elifMatch = text.match(/^elif\s+([\s\S]+):$/);
    if (elifMatch) {
      const lastParentLines = frameStack[frameStack.length - 1].lines;
      const cond = transformSanitizedPythonCode(elifMatch[1].trim(), userFnNames);
      if (lastParentLines[lastParentLines.length - 1] === '}') {
        lastParentLines[lastParentLines.length - 1] = `} else if (__pyBool(${cond})) {`;
      } else {
        emitLine(`else if (__pyBool(${cond})) {`);
      }
      const nextIndent =
        idx + 1 < logicalLines.length && logicalLines[idx + 1].indent > indent
          ? logicalLines[idx + 1].indent
          : indent + 4;
      frameStack.push({
        indent: nextIndent,
        kind: 'block',
        params: new Set(),
        assignedVars: new Set(),
        lines: [],
      });
      continue;
    }

    // else:
    if (/^else\s*:$/.test(text)) {
      const lastParentLines = frameStack[frameStack.length - 1].lines;
      if (lastParentLines[lastParentLines.length - 1] === '}') {
        lastParentLines[lastParentLines.length - 1] = '} else {';
      } else {
        emitLine('else {');
      }
      const nextIndent =
        idx + 1 < logicalLines.length && logicalLines[idx + 1].indent > indent
          ? logicalLines[idx + 1].indent
          : indent + 4;
      frameStack.push({
        indent: nextIndent,
        kind: 'block',
        params: new Set(),
        assignedVars: new Set(),
        lines: [],
      });
      continue;
    }

    // while cond:
    const whileMatch = text.match(/^while\s+([\s\S]+):$/);
    if (whileMatch) {
      const cond = transformSanitizedPythonCode(whileMatch[1].trim(), userFnNames);
      emitLine(`while (__pyBool(${cond})) {`);
      emitLine(`if (++__loopCount > 15000) throw new Error("TIMEOUT_LOOP");`);
      emitLine(`if (__isCancelled()) throw new __IdeCancelledError();`);
      const nextIndent =
        idx + 1 < logicalLines.length && logicalLines[idx + 1].indent > indent
          ? logicalLines[idx + 1].indent
          : indent + 4;
      frameStack.push({
        indent: nextIndent,
        kind: 'block',
        params: new Set(),
        assignedVars: new Set(),
        lines: [],
      });
      continue;
    }

    // for var in iterable:
    const forMatch = text.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+([\s\S]+):$/);
    if (forMatch) {
      const loopVar = forMatch[1];
      activeScope.assignedVars.add(loopVar);
      const iterable = transformSanitizedPythonCode(forMatch[2].trim(), userFnNames);
      emitLine(`for (${loopVar} of __pyIterable(${iterable})) {`);
      emitLine(`if (++__loopCount > 15000) throw new Error("TIMEOUT_LOOP");`);
      emitLine(`if (__isCancelled()) throw new __IdeCancelledError();`);
      const nextIndent =
        idx + 1 < logicalLines.length && logicalLines[idx + 1].indent > indent
          ? logicalLines[idx + 1].indent
          : indent + 4;
      frameStack.push({
        indent: nextIndent,
        kind: 'block',
        params: new Set(),
        assignedVars: new Set(),
        lines: [],
      });
      continue;
    }

    // pass / break / continue / return
    if (text === 'pass') {
      emitLine('/* pass */');
      continue;
    }
    if (text === 'break') {
      emitLine('break;');
      continue;
    }
    if (text === 'continue') {
      emitLine('continue;');
      continue;
    }
    if (text === 'return') {
      emitLine('return;');
      continue;
    }
    const returnMatch = text.match(/^return\s+([\s\S]+)$/);
    if (returnMatch) {
      emitLine(`return ${transformSanitizedPythonCode(returnMatch[1].trim(), userFnNames)};`);
      continue;
    }

    // Atribuição composta com //=
    const floorAssignMatch = text.match(/^([a-zA-Z_]\w*)\s*\/\/=\s*([\s\S]+)$/);
    if (floorAssignMatch) {
      const varName = floorAssignMatch[1];
      activeScope.assignedVars.add(varName);
      const rhs = transformSanitizedPythonCode(floorAssignMatch[2].trim(), userFnNames);
      emitLine(`${varName} = __pyFloorDiv(${varName}, ${rhs});`);
      continue;
    }

    // Atribuição simples ou composta (+=, -=, *=, /=, %=)
    const assignMatch = text.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=|\/=|%=|=(?!=))\s*([\s\S]+)$/);
    if (assignMatch) {
      const varName = assignMatch[1];
      const op = assignMatch[2];
      activeScope.assignedVars.add(varName);
      const rhs = transformSanitizedPythonCode(assignMatch[3].trim(), userFnNames);
      emitLine(`${varName} ${op} ${rhs};`);
      continue;
    }

    // Expressão avulsa (print(...), chamada de função, input(), etc.)
    emitLine(`${transformSanitizedPythonCode(text, userFnNames)};`);
  }

  while (frameStack.length > 1) {
    closeTopBlock();
  }

  const rootVars = [...rootFrame.assignedVars];
  const header = [
    'var __loopCount = 0;',
    ...(rootVars.length > 0 ? [`let ${rootVars.join(', ')};`] : []),
  ];

  const compiledSanitized = [...header, ...rootFrame.lines].join('\n');
  return restoreLiterals(compiledSanitized, literals);
}

/**
 * Extrai strings ('...', "...", `...`) e comentários JS para transformação segura de prompt() e loops.
 */
function prepareJavaScriptForAsyncExecution(sourceCode: string): string {
  const literals: string[] = [];
  let sanitized = '';
  let i = 0;

  while (i < sourceCode.length) {
    const ch = sourceCode[i];

    // Comentário de linha
    if (ch === '/' && sourceCode[i + 1] === '/') {
      const start = i;
      while (i < sourceCode.length && sourceCode[i] !== '\n') i++;
      const token = `__KSTR_${literals.length}__`;
      literals.push(sourceCode.slice(start, i));
      sanitized += token;
      continue;
    }

    // Comentário de bloco
    if (ch === '/' && sourceCode[i + 1] === '*') {
      const start = i;
      i += 2;
      while (i < sourceCode.length && !(sourceCode[i] === '*' && sourceCode[i + 1] === '/')) i++;
      if (i < sourceCode.length) i += 2;
      const token = `__KSTR_${literals.length}__`;
      literals.push(sourceCode.slice(start, i));
      sanitized += token;
      continue;
    }

    // String / Template literal
    if (ch === '"' || ch === "'" || ch === '`') {
      const start = i;
      const quote = ch;
      i++;
      while (i < sourceCode.length) {
        if (sourceCode[i] === '\\' && i + 1 < sourceCode.length) {
          i += 2;
          continue;
        }
        if (sourceCode[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      const token = `__KSTR_${literals.length}__`;
      literals.push(sourceCode.slice(start, i));
      sanitized += token;
      continue;
    }

    sanitized += ch;
    i++;
  }

  // Descobre funções nomeadas que podem chamar prompt()
  const declaredFunctions = new Set<string>();
  const fnRegex = /\bfunction\s+([a-zA-Z_$][\w$]*)\s*\(/g;
  let match: RegExpExecArray | null;
  while ((match = fnRegex.exec(sanitized)) !== null) {
    declaredFunctions.add(match[1]);
  }

  let out = sanitized.replace(
    /\b(while|for)\s*\(([^)]*)\)\s*\{/g,
    (_, loopType, cond) =>
      `${loopType} (${cond}) { if (++__loopCount > 15000) throw new Error("TIMEOUT_LOOP"); if (__isCancelled()) throw new __IdeCancelledError();`
  );

  const hasStandalonePrompt = (() => {
    const promptRe = /\bprompt\s*\(/g;
    let pm: RegExpExecArray | null;
    while ((pm = promptRe.exec(out)) !== null) {
      const prev = pm.index > 0 ? out[pm.index - 1] : '';
      if (prev !== '.' && !/[a-zA-Z0-9_$]/.test(prev)) {
        return true;
      }
    }
    return false;
  })();

  // Transforma function declaradas em async function caso o script use prompt
  if (hasStandalonePrompt) {
    out = out.replace(/\bfunction\s+([a-zA-Z_$][\w$]*)\s*\(/g, (m, fnName, offset, full) => {
      const beforeSlice = full.slice(Math.max(0, offset - 8), offset);
      if (/\basync\s+$/.test(beforeSlice)) return m;
      return `async function ${fnName}(`;
    });
    for (const fnName of declaredFunctions) {
      out = wrapCallWithAwait(out, fnName, fnName);
    }
  }

  // Transforma prompt(...) em (await __jsPrompt(...))
  out = wrapCallWithAwait(out, 'prompt', '__jsPrompt');

  const wrapped = `var __loopCount = 0;\n${out}`;
  return restoreLiterals(wrapped, literals);
}

/**
 * Executa código Python ou JavaScript de forma assíncrona na Koda IDE com suporte a entrada interativa.
 */
export async function executeIdeCode(
  language: IdeLanguage,
  code: string,
  callbacks: IdeRuntimeCallbacks = {}
): Promise<IdeExecutionResult> {
  const logs: string[] = [];
  const checkCancelled = () => Boolean(callbacks.isCancelled?.());

  const emitLog = (line: string) => {
    logs.push(line);
    callbacks.onLog?.(line);
  };

  const requestInput = async (promptText: string, defaultValue?: string): Promise<string> => {
    if (checkCancelled()) {
      throw new IdeExecutionCancelledError();
    }
    if (!callbacks.onRequestInput) {
      return defaultValue ?? '';
    }
    const response = await callbacks.onRequestInput(promptText, defaultValue);
    if (response === null || checkCancelled()) {
      throw new IdeExecutionCancelledError();
    }
    return response;
  };

  try {
    if (language === 'python') {
      const compiledBody = transpilePythonToAsyncJs(code);

      const __pyPrint = (...args: any[]) => {
        emitLog(args.map(formatValueForConsole).join(' '));
      };

      const __pyInput = async (promptMsg: any = ''): Promise<string> => {
        const msg = promptMsg === undefined || promptMsg === null ? '' : String(promptMsg);
        return requestInput(msg);
      };

      const __pyInt = (val: any): number => {
        if (typeof val === 'boolean') return val ? 1 : 0;
        if (typeof val === 'number' && !Number.isNaN(val)) return Math.trunc(val);
        const s = String(val ?? '').trim();
        if (!/^[-+]?\d+$/.test(s)) {
          throw new Error(`ValueError: não foi possível converter "${val}" em número inteiro (int).`);
        }
        return parseInt(s, 10);
      };

      const __pyFloat = (val: any): number => {
        if (typeof val === 'boolean') return val ? 1 : 0;
        if (typeof val === 'number' && !Number.isNaN(val)) return val;
        const normalized = String(val ?? '').trim().replace(',', '.');
        if (!normalized || Number.isNaN(Number(normalized))) {
          throw new Error(`ValueError: não foi possível converter "${val}" em número decimal (float).`);
        }
        return Number(normalized);
      };

      const __pyStr = (val: any): string => formatValueForConsole(val);

      const __pyBool = (val: any): boolean => {
        if (Array.isArray(val)) return val.length > 0;
        if (val && typeof val === 'object') return Object.keys(val).length > 0;
        return Boolean(val);
      };

      const __pyLen = (val: any): number => {
        if (typeof val === 'string' || Array.isArray(val)) return val.length;
        if (val && typeof val === 'object') return Object.keys(val).length;
        throw new Error('TypeError: len() exige um texto, lista ou coleção.');
      };

      const __pyRange = (start: number, stop?: number, step: number = 1): number[] => {
        let s = start;
        let e = stop;
        if (e === undefined) {
          e = s;
          s = 0;
        }
        if (step === 0) throw new Error('ValueError: step de range() não pode ser zero.');
        const out: number[] = [];
        if (step > 0) {
          for (let cur = s; cur < e; cur += step) {
            out.push(cur);
            if (out.length > 20000) throw new Error('TIMEOUT_LOOP');
          }
        } else {
          for (let cur = s; cur > e; cur += step) {
            out.push(cur);
            if (out.length > 20000) throw new Error('TIMEOUT_LOOP');
          }
        }
        return out;
      };

      const __pyIterable = (val: any): Iterable<any> => {
        if (Array.isArray(val) || typeof val === 'string') return val;
        throw new Error('TypeError: objeto não é iterável em laço for.');
      };

      const __pyFloorDiv = (a: number, b: number): number => {
        if (b === 0) throw new Error('ZeroDivisionError: divisão inteira por zero.');
        return Math.floor(a / b);
      };

      const __pySum = (arr: number[]): number => arr.reduce((acc, n) => acc + Number(n), 0);

      const __pyType = (val: any): string => {
        if (val === null) return "<class 'NoneType'>";
        if (typeof val === 'boolean') return "<class 'bool'>";
        if (typeof val === 'number') return Number.isInteger(val) ? "<class 'int'>" : "<class 'float'>";
        if (typeof val === 'string') return "<class 'str'>";
        if (Array.isArray(val)) return "<class 'list'>";
        return `<class '${typeof val}'>`;
      };

      const runnerFactory = new Function(
        '__pyPrint',
        '__pyInput',
        '__pyBool',
        '__pyIterable',
        '__pyFloorDiv',
        '__isCancelled',
        '__IdeCancelledError',
        'int',
        'float',
        'str',
        'bool',
        'len',
        'range',
        'abs',
        'round',
        'min',
        'max',
        'sum',
        'type',
        `return (async () => {\n${compiledBody}\n})();`
      );

      await runnerFactory(
        __pyPrint,
        __pyInput,
        __pyBool,
        __pyIterable,
        __pyFloorDiv,
        checkCancelled,
        IdeExecutionCancelledError,
        __pyInt,
        __pyFloat,
        __pyStr,
        __pyBool,
        __pyLen,
        __pyRange,
        Math.abs,
        (n: number, digits = 0) => {
          const factor = Math.pow(10, digits);
          return Math.round(n * factor) / factor;
        },
        Math.min,
        Math.max,
        __pySum,
        __pyType
      );
    } else {
      const preparedBody = prepareJavaScriptForAsyncExecution(code);

      const customConsole = {
        log: (...args: any[]) => emitLog(args.map(formatJsValueForConsole).join(' ')),
        info: (...args: any[]) => emitLog(args.map(formatJsValueForConsole).join(' ')),
        warn: (...args: any[]) => emitLog('⚠️ ' + args.map(formatJsValueForConsole).join(' ')),
        error: (...args: any[]) => emitLog('❌ ' + args.map(formatJsValueForConsole).join(' ')),
      };

      const __jsPrompt = async (promptMsg: any = '', defaultValue?: any): Promise<string> => {
        const msg = promptMsg === undefined || promptMsg === null ? '' : String(promptMsg);
        const def = defaultValue === undefined || defaultValue === null ? undefined : String(defaultValue);
        return requestInput(msg, def);
      };

      const runnerFactory = new Function(
        'console',
        'prompt',
        '__jsPrompt',
        'alert',
        '__isCancelled',
        '__IdeCancelledError',
        `return (async () => {\n${preparedBody}\n})();`
      );

      await runnerFactory(
        customConsole,
        __jsPrompt,
        __jsPrompt,
        (...args: any[]) => emitLog(args.map(formatJsValueForConsole).join(' ')),
        checkCancelled,
        IdeExecutionCancelledError
      );
    }

    return {
      success: true,
      logs,
    };
  } catch (err: any) {
    if (err instanceof IdeExecutionCancelledError || err?.message === '__IDE_EXECUTION_CANCELLED__') {
      return {
        success: false,
        cancelled: true,
        logs,
      };
    }

    const msg = String(err?.message || err || '');
    if (
      msg.startsWith('ValueError:') ||
      msg.startsWith('ZeroDivisionError:') ||
      msg.startsWith('TypeError:') ||
      err instanceof PythonSyntaxOrIndentError
    ) {
      return {
        success: false,
        logs,
        errorMessage: msg,
      };
    }

    const translated = translateJavaScriptError(err);
    return {
      success: false,
      logs,
      errorMessage: translated.friendly,
    };
  }
}
