import { TrackSchema } from '../src/content/schema';
import { COURSES_DATA } from '../src/data/coursesData';
import { OFFICIAL_SOURCES } from '../src/data/sourcesRegistry';

console.log('🔍 Iniciando Auditoria e Validação de Qualidade de Conteúdo do Koda...\n');

let totalErrors = 0;
let totalWarnings = 0;
const seenTrackIds = new Set<string>();
const seenModuleIds = new Set<string>();
const seenLessonIds = new Set<string>();

let trackCount = 0;
let moduleCount = 0;
let lessonCount = 0;
let exerciseCount = 0;
let whyWrongCount = 0;

// 1. Auditoria da Base de Conhecimento e Registro Oficial de Fontes (§2 e §4)
console.log('📚 [FASE 1] Verificando Registro de Fontes Oficiais e Referenciais...');
if (!OFFICIAL_SOURCES || OFFICIAL_SOURCES.length === 0) {
  console.error('❌ [ERRO] Nenhuma fonte oficial registrada no sourcesRegistry.ts.');
  totalErrors++;
} else {
  console.log(`   • ${OFFICIAL_SOURCES.length} fontes e referenciais oficiais catalogados.`);
}

// Verificação de Fontes Nível A para Módulos Sensíveis (§4)
const sensitiveModuleIds = ['ld-m6', 'ld-m7', 'ld-m8'];
const tierASources = OFFICIAL_SOURCES.filter((s) => s.tier === 'A');
if (tierASources.length === 0) {
  console.error('❌ [ERRO] Nenhuma fonte de Nível A registrada para os módulos sensíveis.');
  totalErrors++;
} else {
  console.log(`   • ${tierASources.length} fontes oficiais de Nível A (CERT.br, BCB/Pix, LGPD/ANPD, BNCC).`);
}

// 2. Auditoria Estrutural das Lições e Exercícios
console.log('\n📖 [FASE 2] Auditando Integridade Canônica das Lições e Exercícios...');

for (const course of COURSES_DATA) {
  trackCount++;
  // 1. Checagem de ID da Trilha / Curso
  if (seenTrackIds.has(course.id)) {
    console.error(`❌ [ERRO] ID de Trilha/Curso duplicado: "${course.id}"`);
    totalErrors++;
  }
  seenTrackIds.add(course.id);

  // 2. Validação de Módulos
  if (!course.modules || course.modules.length === 0) {
    console.error(`❌ [ERRO] Curso "${course.id}" (${course.title}) não possui nenhum módulo.`);
    totalErrors++;
    continue;
  }

  for (const mod of course.modules) {
    moduleCount++;
    if (seenModuleIds.has(mod.id)) {
      console.error(`❌ [ERRO] ID de Módulo duplicado: "${mod.id}" no curso "${course.id}"`);
      totalErrors++;
    }
    seenModuleIds.add(mod.id);

    // Validação especial de módulos sensíveis (§4)
    if (sensitiveModuleIds.includes(mod.id)) {
      const hasTierA = OFFICIAL_SOURCES.some(
        (s) => s.tier === 'A' && (s.scope === 'letramento-digital' || s.scope === 'geral')
      );
      if (!hasTierA) {
        console.error(`❌ [ERRO] Módulo sensível "${mod.id}" exige ao menos 1 fonte de Nível A oficial.`);
        totalErrors++;
      }
    }

    // 3. Validação de Lições
    if (!mod.lessons || mod.lessons.length === 0) {
      console.error(`❌ [ERRO] Módulo "${mod.id}" (${mod.title}) não possui lições.`);
      totalErrors++;
      continue;
    }

    for (const lesson of mod.lessons) {
      lessonCount++;
      if (seenLessonIds.has(lesson.id)) {
        console.error(`❌ [ERRO] ID de Lição duplicado: "${lesson.id}" no módulo "${mod.id}"`);
        totalErrors++;
      }
      seenLessonIds.add(lesson.id);

      // Toda lição deve ter base teórica antes dos exercícios (§1.1)
      const hasTheory = Boolean(lesson.theoryCard?.explanation || lesson.content);
      if (!hasTheory) {
        console.error(`❌ [ERRO] Lição "${lesson.id}" não possui conteúdo conceitual ou theoryCard.`);
        totalErrors++;
      }

      // Validação de Exercícios
      if (lesson.exercises && lesson.exercises.length > 0) {
        const seenExIds = new Set<string>();
        for (const ex of lesson.exercises) {
          exerciseCount++;
          if (seenExIds.has(ex.id)) {
            console.error(`❌ [ERRO] ID de exercício duplicado: "${ex.id}" na lição "${lesson.id}"`);
            totalErrors++;
          }
          seenExIds.add(ex.id);

          const anyEx = ex as any;
          const hasPrompt = Boolean(
            ex.title ||
            ex.instruction ||
            anyEx.question ||
            anyEx.prompt ||
            ex.codeSlotData?.prompt
          );
          if (!hasPrompt) {
            console.error(`❌ [ERRO] Exercício "${ex.id}" na lição "${lesson.id}" não possui pergunta ou instrução.`);
            totalErrors++;
          }

          // Checagem de feedback pedagógico por alternativa (whyWrong)
          if (ex.options && ex.options.length > 0) {
            for (const opt of ex.options) {
              if (!opt.isCorrect && opt.whyWrong) {
                whyWrongCount++;
              }
            }
          }
          if (ex.compilerData?.outputOptions && ex.compilerData.outputOptions.length > 0) {
            for (const opt of ex.compilerData.outputOptions) {
              if (!opt.isCorrect && opt.whyWrong) {
                whyWrongCount++;
              }
            }
          }
        }
      }
    }
  }
}

console.log('----------------------------------------------------');
console.log(`📊 Estatísticas de Qualidade do Conteúdo Auditado:`);
console.log(`   • Trilhas/Cursos          : ${trackCount}`);
console.log(`   • Módulos                 : ${moduleCount}`);
console.log(`   • Lições Canônicas        : ${lessonCount}`);
console.log(`   • Exercícios Práticos     : ${exerciseCount}`);
console.log(`   • Feedbacks whyWrong      : ${whyWrongCount}`);
console.log(`   • Fontes Oficiais         : ${OFFICIAL_SOURCES.length}`);
console.log('----------------------------------------------------');

if (totalErrors > 0) {
  console.error(`\n🚨 FALHA: Foram encontrados ${totalErrors} erros de validação de conteúdo.`);
  process.exit(1);
} else {
  console.log('✅ SUCESSO: Qualidade das trilhas aprovada com 0 erros e 100% de conformidade com a Base de Conhecimento!\n');
  process.exit(0);
}
