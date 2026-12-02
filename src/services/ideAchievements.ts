import { IDE_ONBOARDING_SNIPPETS } from '../data/ideSnippetsData';

export type IdeLanguage = 'python' | 'javascript';

export const DEFAULT_SEED_CODES: readonly string[] = [
  '// Mini Calculadora Offline\nfunction somar(a, b) {\n  return a + b;\n}\n\nconst resultado = somar(40, 2);\nconsole.log("Resultado: " + resultado);\n',
  '# Gerador de Identidades Dev\nimport random\n\nprefixes = ["Mega", "Cyber", "Dev", "Alpha", "Pixel"]\nsuffixes = ["Coder", "Master", "Hero", "Wizard", "Ninja"]\n\nnome = random.choice(prefixes) + random.choice(suffixes)\nprint(f"Seu codinome hacker: {nome}")\n',
];

const NEW_SCRIPT_BOILERPLATE_RE =
  /^(?:#|\/\/)\s+[^\n]+\n(?:print\("Olá mundo!"\)|console\.log\("Olá mundo!"\);)$/;

function normalizeCode(code: string): string {
  return (code || '').replace(/\r\n/g, '\n').trim();
}

const PREBUILT_NORMALIZED_SET: ReadonlySet<string> = new Set([
  ...IDE_ONBOARDING_SNIPPETS.flatMap((snippet) => [
    normalizeCode(snippet.pythonCode),
    normalizeCode(snippet.jsCode),
  ]),
  ...DEFAULT_SEED_CODES.map(normalizeCode),
]);

/**
 * Retorna true quando o código está vazio ou corresponde exatamente
 * a um modelo/snippet pré-fabricado ou script de exemplo inicial da Koda IDE.
 */
export function isPrebuiltTemplateCode(code: string): boolean {
  const normalized = normalizeCode(code);
  if (!normalized) return true;
  if (PREBUILT_NORMALIZED_SET.has(normalized)) return true;
  if (NEW_SCRIPT_BOILERPLATE_RE.test(normalized)) return true;
  return false;
}

export interface ProgrammingMasterProgress {
  isUnlocked: boolean;
  current: number;
  target: number;
  progressText: string;
}

/**
 * Avalia a conquista "Mestre da Programação":
 * só contabiliza linguagens nas quais o usuário escreveu/personalizou código
 * (não apenas abriu/salvou exemplo pronto) e o executou com sucesso.
 */
export function evaluateProgrammingMasterAchievement(
  executedIdeLanguages: readonly IdeLanguage[] = []
): ProgrammingMasterProgress {
  const uniqueExecuted = Array.from(
    new Set(
      (executedIdeLanguages || []).filter(
        (lang): lang is IdeLanguage => lang === 'python' || lang === 'javascript'
      )
    )
  );
  const current = Math.min(uniqueExecuted.length, 2);
  const target = 2;

  return {
    isUnlocked: uniqueExecuted.includes('python') && uniqueExecuted.includes('javascript'),
    current,
    target,
    progressText: `${current} / ${target} linguagens`,
  };
}
