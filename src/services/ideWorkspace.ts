export type IdeWorkspaceLanguage = 'python' | 'javascript';

export interface IdeLanguageOption {
  id: IdeWorkspaceLanguage;
  label: string;
  extension: string;
  description: string;
  badgeText: string;
}

export const IDE_LANGUAGE_OPTIONS: IdeLanguageOption[] = [
  {
    id: 'python',
    label: 'Python 3',
    extension: '.py',
    badgeText: 'PY',
    description: 'Ideal para lógica, variáveis, laços for/while, funções e input().',
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    extension: '.js',
    badgeText: 'JS',
    description: 'Ideal para funções, arrays, objetos, console.log() e prompt().',
  },
];

/**
 * Converte o título amigável de um script em nome de arquivo de IDE (.py ou .js).
 */
export function formatScriptFilename(
  title: string,
  lang: IdeWorkspaceLanguage
): string {
  const ext = lang === 'python' ? '.py' : '.js';
  const trimmed = title.trim();
  if (!trimmed) {
    return `script${ext}`;
  }

  const normalized = trimmed
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\.(py|js)$/i, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  return `${normalized || 'script'}${ext}`;
}

/**
 * Gera código inicial para um novo arquivo/script criado na Koda IDE.
 */
export function buildStarterCodeForScript(
  title: string,
  lang: IdeWorkspaceLanguage
): string {
  const cleanTitle = title.trim() || 'Novo script';
  if (lang === 'python') {
    return `# ${cleanTitle}\nprint("Olá mundo!")\n`;
  }
  return `// ${cleanTitle}\nconsole.log("Olá mundo!");\n`;
}
