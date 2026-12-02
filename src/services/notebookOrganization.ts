import { COURSES_DATA, Course } from '../data/coursesData';
import type { NoteEntry } from '../store/useAppStore';

export const FREE_NOTEBOOK_ID = 'caderno-livre';
export const FREE_NOTEBOOK_TITLE = 'Caderno Livre';
export const ALL_COURSES_FILTER_LABEL = 'Todos os cursos';
export const GENERAL_MODULE_KEY = 'geral';
export const GENERAL_MODULE_TITLE = 'Anotações Gerais';

export interface ResolvedNoteCategory {
  notebookId: string;
  notebookTitle: string;
  isFreeNotebook: boolean;
  courseOrder: number;
  moduleKey: string;
  moduleTitle: string;
  moduleOrder: number;
}

export interface NotebookModuleGroup {
  moduleKey: string;
  moduleTitle: string;
  moduleOrder: number;
  notes: NoteEntry[];
}

export interface NotebookCompilation {
  notebookId: string;
  title: string;
  isFreeNotebook: boolean;
  courseOrder: number;
  totalNotes: number;
  modules: NotebookModuleGroup[];
}

export interface NotebookFilterChip {
  id: string;
  title: string;
  count: number;
  isFreeNotebook: boolean;
}

export interface NotebookSummaryStats {
  totalNotes: number;
  courseNotebooksCount: number;
  freeNotesCount: number;
}

/**
 * Localiza curso e módulo reais de uma lição no catálogo estático.
 */
export function resolveLessonNotebookMetadata(
  lessonId: string | undefined,
  courses: Course[] = COURSES_DATA
): {
  courseId: string;
  courseTitle: string;
  courseOrder: number;
  moduleId: string;
  moduleTitle: string;
  moduleOrder: number;
} | null {
  if (!lessonId) return null;

  for (let cIdx = 0; cIdx < courses.length; cIdx++) {
    const course = courses[cIdx];
    for (let mIdx = 0; mIdx < course.modules.length; mIdx++) {
      const mod = course.modules[mIdx];
      if (mod.lessons.some((l) => l.id === lessonId)) {
        return {
          courseId: course.id,
          courseTitle: course.shortTitle || course.title,
          courseOrder: cIdx,
          moduleId: mod.id,
          moduleTitle: mod.title,
          moduleOrder: mIdx,
        };
      }
    }
  }
  return null;
}

/**
 * Determina automaticamente o caderno (curso ou Caderno Livre) e o módulo de uma anotação.
 */
export function resolveNoteCategory(
  note: NoteEntry,
  courses: Course[] = COURSES_DATA
): ResolvedNoteCategory {
  if (note.courseId === FREE_NOTEBOOK_ID) {
    return {
      notebookId: FREE_NOTEBOOK_ID,
      notebookTitle: FREE_NOTEBOOK_TITLE,
      isFreeNotebook: true,
      courseOrder: 9999,
      moduleKey: FREE_NOTEBOOK_ID,
      moduleTitle: 'Espaço de anotações livres',
      moduleOrder: 0,
    };
  }

  const lessonMeta = resolveLessonNotebookMetadata(note.lessonId, courses);
  if (lessonMeta) {
    // Caso a anotação tenha sido editada manualmente para outro curso explícito diferente de padrão legado,
    // prioriza curso correspondente à lição para manter agrupamento coerente por módulo.
    const matchedCourseById = courses.findIndex((c) => c.id === note.courseId);
    if (matchedCourseById === -1 || note.courseId === lessonMeta.courseId) {
      return {
        notebookId: lessonMeta.courseId,
        notebookTitle: lessonMeta.courseTitle,
        isFreeNotebook: false,
        courseOrder: lessonMeta.courseOrder,
        moduleKey: note.moduleId || lessonMeta.moduleId,
        moduleTitle: note.moduleTitle || lessonMeta.moduleTitle,
        moduleOrder: lessonMeta.moduleOrder,
      };
    }
  }

  const courseIdx = courses.findIndex(
    (c) =>
      c.id === note.courseId ||
      c.shortTitle === note.courseTitle ||
      c.title === note.courseTitle
  );

  if (courseIdx >= 0) {
    const course = courses[courseIdx];
    const modIdx = note.moduleId
      ? course.modules.findIndex((m) => m.id === note.moduleId)
      : -1;

    return {
      notebookId: course.id,
      notebookTitle: course.shortTitle || course.title,
      isFreeNotebook: false,
      courseOrder: courseIdx,
      moduleKey: note.moduleId || GENERAL_MODULE_KEY,
      moduleTitle: note.moduleTitle || GENERAL_MODULE_TITLE,
      moduleOrder: modIdx >= 0 ? modIdx : 9999,
    };
  }

  if (!note.courseId || note.courseId === 'autonomous' || note.courseTitle === 'Estudo Autônomo') {
    return {
      notebookId: FREE_NOTEBOOK_ID,
      notebookTitle: FREE_NOTEBOOK_TITLE,
      isFreeNotebook: true,
      courseOrder: 9999,
      moduleKey: FREE_NOTEBOOK_ID,
      moduleTitle: 'Espaço de anotações livres',
      moduleOrder: 0,
    };
  }

  return {
    notebookId: note.courseId,
    notebookTitle: note.courseTitle || 'Outro Curso',
    isFreeNotebook: false,
    courseOrder: 9000,
    moduleKey: note.moduleId || GENERAL_MODULE_KEY,
    moduleTitle: note.moduleTitle || GENERAL_MODULE_TITLE,
    moduleOrder: 9999,
  };
}

/**
 * Retorna os chips de filtro de cadernos: Todos, Caderno Livre e cadernos por curso (com contagem).
 */
export function getNotebookFilterOptions(
  notes: NoteEntry[],
  courses: Course[] = COURSES_DATA
): NotebookFilterChip[] {
  const counts = new Map<string, number>();
  const customTitles = new Map<string, string>();

  for (const note of notes) {
    const resolved = resolveNoteCategory(note, courses);
    counts.set(resolved.notebookId, (counts.get(resolved.notebookId) || 0) + 1);
    if (!resolved.isFreeNotebook) {
      customTitles.set(resolved.notebookId, resolved.notebookTitle);
    }
  }

  const courseChips: NotebookFilterChip[] = courses.map((c) => ({
    id: c.id,
    title: c.shortTitle || c.title,
    count: counts.get(c.id) || 0,
    isFreeNotebook: false,
  }));

  // Inclui eventuais cursos personalizados presentes nas notas que não estão no catálogo principal
  for (const [id, count] of counts.entries()) {
    if (id !== FREE_NOTEBOOK_ID && !courses.some((c) => c.id === id)) {
      courseChips.push({
        id,
        title: customTitles.get(id) || id,
        count,
        isFreeNotebook: false,
      });
    }
  }

  // Exibe primeiro os cadernos de cursos que já têm anotações
  courseChips.sort((a, b) => {
    if (a.count > 0 && b.count === 0) return -1;
    if (a.count === 0 && b.count > 0) return 1;
    return 0;
  });

  return [
    {
      id: 'all',
      title: 'Todos',
      count: notes.length,
      isFreeNotebook: false,
    },
    {
      id: FREE_NOTEBOOK_ID,
      title: FREE_NOTEBOOK_TITLE,
      count: counts.get(FREE_NOTEBOOK_ID) || 0,
      isFreeNotebook: true,
    },
    ...courseChips,
  ];
}

/**
 * Compila anotações em Cadernos por Curso (subdivididos automaticamente por módulo) + Caderno Livre.
 */
export function compileNotebooks(
  notes: NoteEntry[],
  options: {
    filterId?: string;
    searchQuery?: string;
    courses?: Course[];
  } = {}
): NotebookCompilation[] {
  const { filterId = 'all', searchQuery = '', courses = COURSES_DATA } = options;
  const query = searchQuery.trim().toLowerCase();

  const notebookMap = new Map<
    string,
    {
      notebookId: string;
      title: string;
      isFreeNotebook: boolean;
      courseOrder: number;
      totalNotes: number;
      moduleMap: Map<string, NotebookModuleGroup>;
    }
  >();

  for (const note of notes) {
    const resolved = resolveNoteCategory(note, courses);

    if (filterId !== 'all' && resolved.notebookId !== filterId) {
      continue;
    }

    if (query) {
      const haystacks = [
        note.title,
        note.content,
        resolved.notebookTitle,
        resolved.moduleTitle,
      ]
        .filter(Boolean)
        .map((s) => s.toLowerCase());
      if (!haystacks.some((h) => h.includes(query))) {
        continue;
      }
    }

    let nb = notebookMap.get(resolved.notebookId);
    if (!nb) {
      nb = {
        notebookId: resolved.notebookId,
        title: resolved.notebookTitle,
        isFreeNotebook: resolved.isFreeNotebook,
        courseOrder: resolved.courseOrder,
        totalNotes: 0,
        moduleMap: new Map(),
      };
      notebookMap.set(resolved.notebookId, nb);
    }

    nb.totalNotes += 1;

    let modGroup = nb.moduleMap.get(resolved.moduleKey);
    if (!modGroup) {
      modGroup = {
        moduleKey: resolved.moduleKey,
        moduleTitle: resolved.moduleTitle,
        moduleOrder: resolved.moduleOrder,
        notes: [],
      };
      nb.moduleMap.set(resolved.moduleKey, modGroup);
    }

    modGroup.notes.push(note);
  }

  return Array.from(notebookMap.values())
    .sort((a, b) => {
      if (a.isFreeNotebook !== b.isFreeNotebook) {
        return a.isFreeNotebook ? 1 : -1;
      }
      return a.courseOrder - b.courseOrder;
    })
    .map((nb) => ({
      notebookId: nb.notebookId,
      title: nb.title,
      isFreeNotebook: nb.isFreeNotebook,
      courseOrder: nb.courseOrder,
      totalNotes: nb.totalNotes,
      modules: Array.from(nb.moduleMap.values()).sort((a, b) => a.moduleOrder - b.moduleOrder),
    }));
}

export function getNotebookSummaryStats(
  notes: NoteEntry[],
  courses: Course[] = COURSES_DATA
): NotebookSummaryStats {
  const courseIds = new Set<string>();
  let freeNotesCount = 0;

  for (const note of notes) {
    const resolved = resolveNoteCategory(note, courses);
    if (resolved.isFreeNotebook) {
      freeNotesCount += 1;
    } else {
      courseIds.add(resolved.notebookId);
    }
  }

  return {
    totalNotes: notes.length,
    courseNotebooksCount: courseIds.size,
    freeNotesCount,
  };
}

/**
 * Retorna o rótulo exibido no botão dropdown de filtro de cursos no Meu Caderno.
 */
export function resolveCourseFilterDisplayLabel(
  filterId: string,
  options: NotebookFilterChip[]
): string {
  if (!filterId || filterId === 'all') {
    return ALL_COURSES_FILTER_LABEL;
  }
  return options.find((opt) => opt.id === filterId)?.title || ALL_COURSES_FILTER_LABEL;
}
