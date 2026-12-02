import { describe, it, beforeEach } from 'node:test';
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
  ALL_COURSES_FILTER_LABEL,
  FREE_NOTEBOOK_ID,
  FREE_NOTEBOOK_TITLE,
  GENERAL_MODULE_KEY,
  compileNotebooks,
  getNotebookFilterOptions,
  getNotebookSummaryStats,
  resolveCourseFilterDisplayLabel,
  resolveLessonNotebookMetadata,
} from './notebookOrganization';
import { COURSES_DATA } from '../data/coursesData';
import { NoteEntry, useAppStore } from '../store/useAppStore';

describe('Organização do Caderno por Curso, Módulo e Caderno Livre', () => {
  beforeEach(() => {
    useAppStore.getState().resetAllProgress();
  });

  it('1. Compila notas de lições em cadernos separados por curso e subdivididos por módulo', () => {
    const course0 = COURSES_DATA[0];
    const course1 = COURSES_DATA[1];
    const c0Mod0Lesson = course0.modules[0].lessons[0];
    const c0Mod1Lesson = course0.modules[1].lessons[0];
    const c1Mod0Lesson = course1.modules[0].lessons[0];

    const notes: NoteEntry[] = [
      {
        id: 'n1',
        title: `Resumo: ${c0Mod0Lesson.title}`,
        content: 'Conceito inicial do módulo 1.',
        courseId: course0.id,
        courseTitle: course0.shortTitle,
        lessonId: c0Mod0Lesson.id,
        updatedAt: 'Hoje',
        synced: true,
      },
      {
        id: 'n2',
        title: `Resumo: ${c0Mod1Lesson.title}`,
        content: 'Conceito do módulo 2.',
        courseId: course0.id,
        courseTitle: course0.shortTitle,
        lessonId: c0Mod1Lesson.id,
        updatedAt: 'Hoje',
        synced: true,
      },
      {
        id: 'n3',
        title: `Resumo: ${c1Mod0Lesson.title}`,
        content: 'Conceito de outro curso.',
        courseId: course1.id,
        courseTitle: course1.shortTitle,
        lessonId: c1Mod0Lesson.id,
        updatedAt: 'Hoje',
        synced: true,
      },
    ];

    const compiled = compileNotebooks(notes);
    assert.equal(compiled.length, 2, 'Deve gerar 2 cadernos distintos por curso');

    const nb0 = compiled.find((c) => c.notebookId === course0.id);
    assert.ok(nb0);
    assert.equal(nb0.totalNotes, 2);
    assert.equal(nb0.modules.length, 2, 'Deve separar automaticamente em 2 módulos');
    assert.equal(nb0.modules[0].moduleKey, course0.modules[0].id);
    assert.equal(nb0.modules[1].moduleKey, course0.modules[1].id);

    const nb1 = compiled.find((c) => c.notebookId === course1.id);
    assert.ok(nb1);
    assert.equal(nb1.totalNotes, 1);
    assert.equal(nb1.modules[0].moduleKey, course1.modules[0].id);
  });

  it('2. Mantém um espaço dedicado para Caderno Livre separado dos cursos', () => {
    const course0 = COURSES_DATA[0];
    const notes: NoteEntry[] = [
      {
        id: 'free-1',
        title: 'Ideia de projeto',
        content: 'Criar calculadora em Python.',
        courseId: FREE_NOTEBOOK_ID,
        courseTitle: FREE_NOTEBOOK_TITLE,
        updatedAt: 'Hoje',
        synced: true,
      },
      {
        id: 'course-general-1',
        title: 'Anotação extra do curso',
        content: 'Revisar exercício depois.',
        courseId: course0.id,
        courseTitle: course0.shortTitle,
        updatedAt: 'Hoje',
        synced: true,
      },
    ];

    const compiledAll = compileNotebooks(notes);
    assert.equal(compiledAll.length, 2);
    assert.equal(compiledAll[0].notebookId, course0.id);
    assert.equal(compiledAll[0].modules[0].moduleKey, GENERAL_MODULE_KEY);
    assert.equal(compiledAll[1].notebookId, FREE_NOTEBOOK_ID);
    assert.equal(compiledAll[1].isFreeNotebook, true);
    assert.equal(compiledAll[1].title, FREE_NOTEBOOK_TITLE);

    const onlyFree = compileNotebooks(notes, { filterId: FREE_NOTEBOOK_ID });
    assert.equal(onlyFree.length, 1);
    assert.equal(onlyFree[0].modules[0].notes[0].id, 'free-1');
  });

  it('3. Calcula corretamente os chips de filtro e estatísticas (incluindo Caderno Livre)', () => {
    const course0 = COURSES_DATA[0];
    const lessonId = course0.modules[0].lessons[0].id;
    const notes: NoteEntry[] = [
      {
        id: 'l1',
        title: 'Resumo Lição',
        content: 'Conteúdo sobre redes WLAN',
        courseId: course0.id,
        courseTitle: course0.shortTitle,
        lessonId,
        updatedAt: 'Hoje',
        synced: true,
      },
      {
        id: 'f1',
        title: 'Dica rápida',
        content: 'Lembrar de usar input()',
        courseId: FREE_NOTEBOOK_ID,
        courseTitle: FREE_NOTEBOOK_TITLE,
        updatedAt: 'Hoje',
        synced: true,
      },
    ];

    const stats = getNotebookSummaryStats(notes);
    assert.equal(stats.totalNotes, 2);
    assert.equal(stats.courseNotebooksCount, 1);
    assert.equal(stats.freeNotesCount, 1);

    const chips = getNotebookFilterOptions(notes);
    assert.equal(chips[0].id, 'all');
    assert.equal(chips[0].count, 2);
    assert.equal(chips[1].id, FREE_NOTEBOOK_ID);
    assert.equal(chips[1].count, 1);
    assert.equal(chips[2].id, course0.id);
    assert.equal(chips[2].count, 1);

    const searchInput = compileNotebooks(notes, { searchQuery: 'wlan' });
    assert.equal(searchInput.length, 1);
    assert.equal(searchInput[0].notebookId, course0.id);
  });

  it('4. saveNote em useAppStore preenche automaticamente curso e módulo reais a partir da lição', () => {
    const course0 = COURSES_DATA[0];
    const mod1 = course0.modules[1];
    const targetLesson = mod1.lessons[0];

    const store = useAppStore.getState();
    store.saveNote(targetLesson.id, 'Resumo salvo pela lição');

    const saved = useAppStore
      .getState()
      .notebookEntries.find((n) => n.id === targetLesson.id);
    const expectedMeta = resolveLessonNotebookMetadata(targetLesson.id);

    assert.ok(saved);
    assert.ok(expectedMeta);
    assert.equal(saved.courseId, expectedMeta.courseId);
    assert.equal(saved.moduleId, expectedMeta.moduleId);
    assert.equal(saved.moduleTitle, expectedMeta.moduleTitle);
  });

  it('5. Resolve o rótulo do filtro dropdown entre Todos os cursos, Caderno Livre e curso selecionado', () => {
    const course0 = COURSES_DATA[0];
    const options = getNotebookFilterOptions([]);

    assert.equal(resolveCourseFilterDisplayLabel('all', options), ALL_COURSES_FILTER_LABEL);
    assert.equal(resolveCourseFilterDisplayLabel(FREE_NOTEBOOK_ID, options), FREE_NOTEBOOK_TITLE);
    assert.equal(
      resolveCourseFilterDisplayLabel(course0.id, options),
      course0.shortTitle || course0.title
    );
    assert.equal(resolveCourseFilterDisplayLabel('inexistente', options), ALL_COURSES_FILTER_LABEL);
  });
});
