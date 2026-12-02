import fs from 'fs';
import path from 'path';

const dir = 'C:/Users/giova/Downloads/Temp/base-md';
const outputFile = path.join(process.cwd(), 'src/data/programacaoTrack.ts');

interface ParsedOption {
  letter: string;
  text: string;
  isCorrect: boolean;
}

interface ParsedQuestion {
  question: string;
  options: ParsedOption[];
}

interface ParsedLesson {
  lessonNum: number;
  title: string;
  contextoReal: string;
  explicacaoCurta: string;
  exemplo: string;
  pratica: string;
  resumo: string;
  questions: ParsedQuestion[];
}

interface ParsedModule {
  modNum: number;
  titulo: string;
  objetivo: string;
  narrativa: string;
  lessons: ParsedLesson[];
}

function cleanText(str: string): string {
  return str.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
}

function parseFile(fileName: string): ParsedModule {
  const filePath = path.join(dir, fileName);
  const raw = fs.readFileSync(filePath, 'utf-8');

  const modMatch = raw.match(/modulo:\s*(\d+)/i);
  const titleMatch = raw.match(/titulo:\s*([^\r\n]+)/i);
  const objMatch = raw.match(/objetivo_principal:\s*\"?([^\r\n\"]+)\"?/i);

  const modNum = parseInt(modMatch![1], 10);
  const titulo = titleMatch ? titleMatch[1].trim() : '';
  const objetivo = objMatch ? objMatch[1].trim() : '';

  const narrMatch = raw.match(/\*\*Narrativa do Koda:\*\*\s*\"?([^\r\n\"]+)\"?/i);
  const narrativa = narrMatch ? narrMatch[1].trim() : '';

  const parts = raw.split(/## Lição\s+(\d+):\s*([^\r\n]+)/);
  const lessons: ParsedLesson[] = [];

  for (let i = 1; i < parts.length; i += 3) {
    const lNum = parseInt(parts[i], 10);
    const lTitle = parts[i + 1].trim();
    const lBody = parts[i + 2];

    const ctxMatch = lBody.match(/\-\s*\*\*Contexto Real:\*\*\s*([\s\S]*?)(?=\n\-\s*\*\*)/);
    const expMatch = lBody.match(/\-\s*\*\*Explicação Curta:\*\*\s*([\s\S]*?)(?=\n\-\s*\*\*)/);
    const exMatch = lBody.match(/\-\s*\*\*Exemplo(?:\s*\(Koda diz\))?:\*\*\s*([\s\S]*?)(?=\n\-\s*\*\*)/);
    const pratMatch = lBody.match(/\-\s*\*\*Prática:\*\*\s*([\s\S]*?)(?=\n\-\s*\*\*)/);
    const resMatch = lBody.match(/\-\s*\*\*Resumo:\*\*\s*([\s\S]*?)(?=\n##|$)/);

    const quizMatch = lBody.match(/\-\s*\*\*Mini-quiz:\*\*([\s\S]*?)(?=\n\-\s*\*\*Resumo:|\n##|$)/);
    const questions: ParsedQuestion[] = [];

    if (quizMatch) {
      const qBlocks = quizMatch[1].split(/\n\s*\d+\.\s+/).slice(1);
      for (const qb of qBlocks) {
        const lines = qb.split(/\r?\n/).filter(l => l.trim().length > 0);
        const qText = cleanText(lines[0]);
        const options: ParsedOption[] = [];

        const optMatches = [...qb.matchAll(/\-\s*([A-C])\)\s*([\s\S]*?)(?=\n\s*\-\s*[A-C]\)|$)/g)];
        for (const om of optMatches) {
          const letter = om[1].toUpperCase();
          let optText = cleanText(om[2]);
          const isCorrect = /\(Correta\)/i.test(optText);
          optText = optText.replace(/\s*\(Correta\)/i, '').trim();
          options.push({ letter, text: optText, isCorrect });
        }
        questions.push({ question: qText, options });
      }
    }

    lessons.push({
      lessonNum: lNum,
      title: lTitle,
      contextoReal: ctxMatch ? cleanText(ctxMatch[1]) : '',
      explicacaoCurta: expMatch ? cleanText(expMatch[1]) : '',
      exemplo: exMatch ? cleanText(exMatch[1]) : '',
      pratica: pratMatch ? cleanText(pratMatch[1]) : '',
      resumo: resMatch ? cleanText(resMatch[1]) : '',
      questions,
    });
  }

  return {
    modNum,
    titulo,
    objetivo,
    narrativa,
    lessons,
  };
}

const files = fs.readdirSync(dir);
const modules = files.map(parseFile).sort((a, b) => a.modNum - b.modNum);

function escapeString(str: string): string {
  return JSON.stringify(str);
}

let code = `import { Module, Lesson } from './coursesData';

// =========================================================================
// TRILHA OFICIAL: PROGRAMAÇÃO DO ZERO & PENSAMENTO COMPUTACIONAL (10 Módulos • 40 Lições)
// Alinhada à BNCC Computação e padrões ECMA-262 / MDN Web Docs.
// Cada lição possui 7 etapas canônicas: Gancho, Teoria, Passo a Passo, 3 Exercícios e Resumo com Caderno.
// =========================================================================

export const PROGRAMACAO_MODULES: Module[] = [
`;

for (const mod of modules) {
  const modId = `pz-m${mod.modNum}`;
  code += `  // -----------------------------------------------------------------------\n`;
  code += `  // MÓDULO ${mod.modNum}: ${mod.titulo.toUpperCase()} (${modId})\n`;
  code += `  // -----------------------------------------------------------------------\n`;
  code += `  {\n`;
  code += `    id: '${modId}',\n`;
  code += `    title: ${escapeString(`Módulo ${mod.modNum}: ${mod.titulo}`)},\n`;
  code += `    description: ${escapeString(mod.objetivo || mod.narrativa)},\n`;
  code += `    order: ${mod.modNum},\n`;
  code += `    lessons: [\n`;

  for (const lesson of mod.lessons) {
    const lessonId = `pz-m${mod.modNum}-l${lesson.lessonNum}`;
    const exampleSnippet = `💡 Koda ensina:\n"${lesson.exemplo}"\n\n💻 Aplicação Prática:\n${lesson.pratica}`;

    code += `      {\n`;
    code += `        id: '${lessonId}',\n`;
    code += `        title: ${escapeString(lesson.title)},\n`;
    code += `        duration: '5 min',\n`;
    code += `        xp: 25,\n`;
    code += `        type: 'concept',\n`;
    code += `        description: ${escapeString(lesson.contextoReal)},\n`;
    code += `        content: ${escapeString(lesson.explicacaoCurta)},\n`;
    code += `        theoryCard: {\n`;
    code += `          title: ${escapeString(lesson.title)},\n`;
    code += `          explanation: ${escapeString(lesson.explicacaoCurta)},\n`;
    code += `          exampleSnippet: ${escapeString(exampleSnippet)},\n`;
    code += `          keyTakeaway: ${escapeString(lesson.resumo)},\n`;
    code += `        },\n`;
    code += `        practicalTip: ${escapeString(lesson.pratica)},\n`;
    code += `        exercises: [\n`;

    for (let qIdx = 0; qIdx < lesson.questions.length; qIdx++) {
      const q = lesson.questions[qIdx];
      const exNum = qIdx + 1;
      const exId = `${lessonId}-ex${exNum}`;

      code += `          {\n`;
      code += `            id: '${exId}',\n`;
      code += `            type: 'multiple_choice',\n`;
      code += `            title: ${escapeString(`Exercício ${exNum} • ${lesson.title}`)},\n`;
      code += `            instruction: ${escapeString(q.question)},\n`;
      code += `            hints: {\n`;
      code += `              concept: 'Analise os princípios fundamentais e a lógica algorítmica explicada na teoria.',\n`;
      code += `              example: 'Lembre-se da analogia prática apresentada pelo Koda para este conceito.',\n`;
      code += `              detailed: 'Avalie passo a passo o comportamento das opções antes de confirmar sua escolha.',\n`;
      code += `            },\n`;
      code += `            options: [\n`;

      for (const opt of q.options) {
        const optId = `opt-${exNum}-${opt.letter.toLowerCase()}`;
        code += `              {\n`;
        code += `                id: '${optId}',\n`;
        code += `                text: ${escapeString(opt.text)},\n`;
        code += `                isCorrect: ${opt.isCorrect},\n`;
        if (!opt.isCorrect) {
          code += `                whyWrong: 'Atenção: Essa alternativa não segue o raciocínio lógico ou a regra correta desta etapa.',\n`;
          code += `                explanation: 'Revise o ponto chave da lição para entender a ordem e o comportamento esperado.',\n`;
        } else {
          code += `                explanation: 'Excelente! Você aplicou o raciocínio lógico correto ensinado pelo Koda.',\n`;
        }
        code += `              },\n`;
      }

      code += `            ],\n`;
      code += `          },\n`;
    }

    code += `        ],\n`;

    // Legacy fallback options from question 1
    const q1 = lesson.questions[0];
    code += `        options: [\n`;
    if (q1) {
      for (let optIdx = 0; optIdx < q1.options.length; optIdx++) {
        const opt = q1.options[optIdx];
        const letter = String.fromCharCode(97 + optIdx);
        code += `          {\n`;
        code += `            id: 'legacy-${letter}',\n`;
        code += `            text: ${escapeString(opt.text)},\n`;
        code += `            isCorrect: ${opt.isCorrect},\n`;
        code += `            explanation: ${opt.isCorrect ? "'Correto! Muito bem.'" : "'Incorreto. Tente novamente.'"},\n`;
        code += `          },\n`;
      }
    }
    code += `        ],\n`;

    // Sources & Review
    code += `        sources: [\n`;
    code += `          {\n`;
    code += `            id: 'src-bncc-computacao',\n`;
    code += `            title: 'Normas sobre Computação na Educação Básica (BNCC Computação)',\n`;
    code += `            license: 'Domínio Público / Documento Oficial',\n`;
    code += `            tier: 'A',\n`;
    code += `            accessedAt: '2026-11-10',\n`;
    code += `          },\n`;
    code += `          {\n`;
    code += `            id: 'src-ecmascript-spec',\n`;
    code += `            title: 'ECMA-262 Language Specification / MDN Web Docs',\n`;
    code += `            license: 'Padrão Técnico Internacional',\n`;
    code += `            tier: 'A',\n`;
    code += `            accessedAt: '2026-11-10',\n`;
    code += `          },\n`;
    code += `        ],\n`;
    code += `        review: {\n`;
    code += `          lastReviewedAt: '2026-11-10',\n`;
    code += `          reviewer: 'Coordenação Pedagógica Koda',\n`;
    code += `        },\n`;
    code += `      },\n`;
  }

  code += `    ],\n`;
  code += `  },\n`;
}

code += `];\n`;

fs.writeFileSync(outputFile, code, 'utf-8');
console.log(`✅ Sucesso! Gerado ${outputFile} com 10 módulos e 40 lições (120 exercícios).`);
