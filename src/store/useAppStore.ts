import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { syncUserToCloud, fetchUserFromCloud } from '../services/dbService';
import { COURSES_DATA } from '../data/coursesData';
import { useProgressStore } from '../state/progress';
import { LessonProgress } from '../services/progress';
import { DictionaryTerm, CANONICAL_DICTIONARY_TERMS } from '../data/devDictionaryData';
import { IdeLanguage, isPrebuiltTemplateCode } from '../services/ideAchievements';
import {
  FREE_NOTEBOOK_ID,
  FREE_NOTEBOOK_TITLE,
  resolveLessonNotebookMetadata,
} from '../services/notebookOrganization';
export type { DictionaryTerm };

export function getLocalDateKey(d = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentWeekId(d = new Date()): string {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  const day = date.getDay(); // 0 = Domingo
  const sunday = new Date(date.setDate(date.getDate() - day));
  return getLocalDateKey(sunday);
}

function parseDateKeyToUtcMs(dateKey: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) return null;
  const [, year, month, day] = match;
  return Date.UTC(Number(year), Number(month) - 1, Number(day));
}

export interface StreakUpdateInput {
  currentStreak: number;
  lastCompletedDate: string;
  todayDateKey: string;
  streakShields: number;
}

export interface StreakUpdateResult {
  nextStreak: number;
  nextLastCompletedDate: string;
  shieldsConsumed: number;
}

/**
 * Computes daily streak transitions using calendar-day keys so multiple
 * lessons completed on the same local day never inflate the streak.
 */
export function computeStreakUpdate({
  currentStreak,
  lastCompletedDate,
  todayDateKey,
  streakShields,
}: StreakUpdateInput): StreakUpdateResult {
  const normalizedStreak = Math.max(currentStreak || 0, 0);

  if (!lastCompletedDate) {
    return {
      nextStreak: Math.max(normalizedStreak, 1),
      nextLastCompletedDate: todayDateKey,
      shieldsConsumed: 0,
    };
  }

  if (lastCompletedDate === todayDateKey) {
    return {
      nextStreak: Math.max(normalizedStreak, 1),
      nextLastCompletedDate: todayDateKey,
      shieldsConsumed: 0,
    };
  }

  const todayMs = parseDateKeyToUtcMs(todayDateKey);
  const prevMs = parseDateKeyToUtcMs(lastCompletedDate);
  if (todayMs === null || prevMs === null) {
    return {
      nextStreak: Math.max(normalizedStreak, 1),
      nextLastCompletedDate: todayDateKey,
      shieldsConsumed: 0,
    };
  }

  const diffDays = Math.round((todayMs - prevMs) / (1000 * 60 * 60 * 24));

  // Evita punir ou inflar se o relógio retroceder ou na virada UTC -> horário local
  if (diffDays <= 0) {
    return {
      nextStreak: Math.max(normalizedStreak, 1),
      nextLastCompletedDate: lastCompletedDate > todayDateKey ? lastCompletedDate : todayDateKey,
      shieldsConsumed: 0,
    };
  }

  if (diffDays === 1) {
    return {
      nextStreak: normalizedStreak + 1,
      nextLastCompletedDate: todayDateKey,
      shieldsConsumed: 0,
    };
  }

  if (streakShields > 0) {
    return {
      nextStreak: normalizedStreak + 1,
      nextLastCompletedDate: todayDateKey,
      shieldsConsumed: 1,
    };
  }

  return {
    nextStreak: 1,
    nextLastCompletedDate: todayDateKey,
    shieldsConsumed: 0,
  };
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  username?: string;
  avatarColor?: string; // 'green' | 'blue' | 'coral' | 'purple' | 'amber' | 'night'
  avatarBackground?: string; // 'mint' | 'sky' | 'peach' | 'lilac' | 'night' | 'gold'
  avatarAccessory?: string; // 'none' | 'glasses' | 'headphones' | 'graduation' | 'crown' | 'backpack'
  statusOnline?: boolean;
  joinedAt: string;
  phoneNumber?: string;
  recommendedCourseId?: string;
  hasCompletedDiagnostic: boolean;
  isAdmin?: boolean;
  role?: 'admin' | 'student';
}

export interface NoteEntry {
  id: string;
  title: string;
  content: string;
  courseId: string;
  courseTitle: string;
  moduleId?: string;
  moduleTitle?: string;
  lessonId?: string;
  updatedAt: string;
  synced: boolean;
}

export interface AccountProgressSnapshot {
  name: string;
  avatar: string;
  avatarColor?: string;
  avatarAccessory?: string;
  avatarBackground?: string;
  recommendedCourseId?: string;
  joinedAt: string;
  isAdmin?: boolean;
  role?: 'admin' | 'student';
  streak: number;
  streakLastCompletedDate: string;
  xp: number;
  weeklyXP: number;
  weeklyXPStartDate: string;
  completedLessons: string[];
  lessonProgressMap: Record<string, LessonProgress>;
  hintsUsedCount: Record<string, number>;
  dailyPracticeDate: string;
  dailyPracticeXP: number;
  dailyAnsweredQuestionIds: string[];
  notes: Record<string, string>;
  notebookEntries: NoteEntry[];
  savedPlaygroundProjects: Array<{ id: string; title: string; lang: 'javascript' | 'python'; code: string; updatedAt: string }>;
  executedIdeLanguages: IdeLanguage[];
  unlockedDictionaryTerms: DictionaryTerm[];
}

function mergeLessonIds(a?: string[], b?: string[]): string[] {
  return Array.from(
    new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])].filter((id) => typeof id === 'string' && id.trim().length > 0))
  );
}

function buildCloudSyncPayload(
  user: UserProfile,
  xp: number,
  weeklyXP: number,
  streak: number,
  streakLastCompletedDate: string,
  completedLessons: string[]
) {
  return {
    email: user.email,
    name: user.name,
    xp,
    weeklyXP: weeklyXP > 0 ? weeklyXP : xp,
    streak,
    streakLastCompletedDate,
    completedLessons,
    avatarColor: user.avatarColor || 'green',
    avatarAccessory: user.avatarAccessory || 'none',
    avatarBackground: user.avatarBackground || '#e9f8ef',
    isAdmin: user.isAdmin,
    role: user.role,
  };
}

interface AppState {
  // Auth & Session
  user: UserProfile | null;
  isLoggedIn: boolean;
  accountProgressByEmail: Record<string, AccountProgressSnapshot>;
  login: (name: string, email: string, avatar?: string, phoneNumber?: string) => boolean;
  logout: () => void;
  updateUserAvatar: (avatar: string) => void;
  updateUserPhone: (phoneNumber: string) => void;
  updateUserProfile: (data: Partial<UserProfile>) => void;
  updateAvatarCustomization: (config: { color?: string; background?: string; accessory?: string }) => void;
  toggleUserStatus: (online: boolean) => void;
  completeDiagnostic: (recommendedCourseId: string) => void;

  // Connectivity
  isOfflineSimulated: boolean;
  toggleOfflineMode: () => void;

  // Gamification (Sem vidas - Decisão D5: Foco em Ofensiva, XP e Selos)
  streak: number;
  streakLastCompletedDate: string;
  xp: number;
  weeklyXP: number;
  weeklyXPStartDate: string;
  isPracticeMode: boolean;
  setPracticeMode: (active: boolean) => void;
  completedLessons: string[]; // List of lesson IDs completed
  addXP: (amount: number) => void;
  completeLesson: (lessonId: string, xpEarned: number) => void;
  hintsUsedCount: Record<string, number>;
  recordHintUsed: (exerciseId: string) => void;

  // Prática Diária (Limite de 200 XP e Sem Repetição no Mesmo Dia)
  dailyPracticeDate: string;
  dailyPracticeXP: number;
  dailyAnsweredQuestionIds: string[];
  recordPracticeAnswer: (questionId: string, xpReward: number) => {
    success: boolean;
    earnedXP: number;
    reason?: 'already_answered_today' | 'daily_limit_reached' | 'ok';
  };
  syncCloud: () => Promise<void>;
  hydrateUserFromCloud: (emailOverride?: string) => Promise<void>;

  // Courses & Offline Download Manager
  activeCourseId: string;
  activeCareerPathId: string;
  setActiveCareerPath: (pathId: string) => void;
  downloadedCourses: Record<string, boolean>; // courseId -> downloaded status
  downloadCourse: (courseId: string) => Promise<void>;
  removeCourseDownload: (courseId: string) => Promise<void>;
  downloadedModules: Record<string, boolean>; // moduleId -> downloaded status
  downloadModule: (moduleId: string) => Promise<void>;
  removeModuleDownload: (moduleId: string) => Promise<void>;
  setActiveCourse: (courseId: string) => void;

  // Accessibility & Theme
  fontSize: 'normal' | 'large';
  toggleFontSize: () => void;
  themeMode: 'system' | 'light' | 'dark';
  setThemeMode: (mode: 'system' | 'light' | 'dark') => void;

  // Notebook (Caderno Digital Offline)
  notes: Record<string, string>; // lessonId -> note text
  saveNote: (lessonId: string, content: string) => void;
  notebookEntries: NoteEntry[];
  saveNotebookEntry: (entry: Partial<NoteEntry> & { id: string; content: string }) => void;
  deleteNotebookEntry: (id: string) => void;

  // Continuous Career Levels (Aprendizado Contínuo sem fim)
  careerPathLevels: Record<string, number>;
  advanceCareerLevel: (pathId: string) => void;

  // Daily Streak & Goals (Mimo Style)
  dailyGoalMinutes: number;
  setDailyGoalMinutes: (mins: number) => void;
  streakShields: number;
  buyStreakShield: () => boolean;

  // Leaderboard League
  currentLeague: 'bronze' | 'silver' | 'gold' | 'sapphire' | 'ruby' | 'diamond';
  setLeague: (league: 'bronze' | 'silver' | 'gold' | 'sapphire' | 'ruby' | 'diamond') => void;

  // Mobile IDE Playground Projects
  savedPlaygroundProjects: Array<{ id: string; title: string; lang: 'javascript' | 'python'; code: string; updatedAt: string }>;
  savePlaygroundProject: (proj: { id: string; title: string; lang: 'javascript' | 'python'; code: string }) => void;
  deletePlaygroundProject: (id: string) => void;
  executedIdeLanguages: IdeLanguage[];
  recordIdeExecution: (lang: IdeLanguage, code: string) => boolean;

  // Dicionário Dev (Glossário de Palavras Novas)
  unlockedDictionaryTerms: DictionaryTerm[];
  unlockDictionaryTerms: (terms: DictionaryTerm[]) => void;

  // Zerar dados locais e progresso
  resetAllProgress: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial Auth
      user: null,
      isLoggedIn: false,
      accountProgressByEmail: {},
      login: (name: string, email: string, avatar = 'koda-green', phoneNumber?: string) => {
        const cleanEmail = (email || '').trim().toLowerCase();
        const cleanPhone = (phoneNumber || '').replace(/\D/g, '');
        const isEmailValid = cleanEmail.length >= 5 && cleanEmail.includes('@') && cleanEmail.includes('.');
        const isPhoneValid = cleanEmail.replace(/\D/g, '').length >= 10 || cleanPhone.length >= 10;

        // REGRA DE SEGURANÇA: Bloqueia sessões falsas sem e-mail ou telefone válido
        if (!isEmailValid && !isPhoneValid) {
          console.error('[SECURITY BLOCK] Tentativa de login sem e-mail ou telefone válido rejeitada:', email, phoneNumber);
          return false;
        }

        const effectiveEmail = cleanEmail || (cleanPhone ? `${cleanPhone}@koda.app` : '');
        const accountKey = effectiveEmail.toLowerCase();
        const state = get();
        const existingUser = state.user;
        const isSameActiveUser =
          Boolean(existingUser?.email) && existingUser!.email.toLowerCase() === accountKey;
        const savedSnapshot = !isSameActiveUser ? state.accountProgressByEmail?.[accountKey] : undefined;

        const currentStreak = isSameActiveUser ? (state.streak || 0) : (savedSnapshot?.streak || 0);
        const currentXP = isSameActiveUser ? (state.xp || 0) : (savedSnapshot?.xp || 0);
        const currentWeeklyXP = isSameActiveUser ? (state.weeklyXP || 0) : (savedSnapshot?.weeklyXP || 0);
        const currentWeeklyStart = isSameActiveUser ? (state.weeklyXPStartDate || '') : (savedSnapshot?.weeklyXPStartDate || '');
        const nextCompletedLessons = isSameActiveUser
          ? (state.completedLessons || [])
          : mergeLessonIds(savedSnapshot?.completedLessons, savedSnapshot ? Object.keys(savedSnapshot.lessonProgressMap || {}).filter((id) => savedSnapshot.lessonProgressMap[id]?.status === 'completed') : []);
        const isAdmin =
          accountKey === 'admin@koda.app' ||
          Boolean(existingUser?.isAdmin) ||
          Boolean(savedSnapshot?.isAdmin);

        // Restaura useProgressStore do snapshot local da conta (ou limpa se conta for realmente nova)
        if (savedSnapshot?.lessonProgressMap && Object.keys(savedSnapshot.lessonProgressMap).length > 0) {
          useProgressStore.setState({ lessons: { ...savedSnapshot.lessonProgressMap } });
          if (nextCompletedLessons.length > 0) {
            useProgressStore.getState().migrateFromLegacy(nextCompletedLessons);
          }
        } else if (nextCompletedLessons.length > 0) {
          useProgressStore.getState().migrateFromLegacy(nextCompletedLessons);
        } else {
          useProgressStore.getState().resetAll();
        }

        set({
          isLoggedIn: true,
          user: {
            name:
              name.trim() ||
              (isSameActiveUser ? existingUser?.name : savedSnapshot?.name) ||
              'Estudante Koda',
            email: effectiveEmail,
            phoneNumber: phoneNumber || (isSameActiveUser ? existingUser?.phoneNumber : undefined),
            avatar: avatar || (isSameActiveUser ? existingUser?.avatar : savedSnapshot?.avatar) || 'koda-green',
            avatarColor: isSameActiveUser ? existingUser?.avatarColor : savedSnapshot?.avatarColor,
            avatarAccessory: isSameActiveUser ? existingUser?.avatarAccessory : savedSnapshot?.avatarAccessory,
            avatarBackground: isSameActiveUser ? existingUser?.avatarBackground : savedSnapshot?.avatarBackground,
            joinedAt:
              (isSameActiveUser ? existingUser?.joinedAt : savedSnapshot?.joinedAt) ||
              new Date().toLocaleDateString('pt-BR'),
            hasCompletedDiagnostic: true,
            recommendedCourseId:
              (isSameActiveUser ? existingUser?.recommendedCourseId : savedSnapshot?.recommendedCourseId) ||
              'letramento-digital',
            isAdmin,
            role: isAdmin ? 'admin' : 'student',
          },
          streak: currentStreak,
          streakLastCompletedDate: isSameActiveUser
            ? (state.streakLastCompletedDate || '')
            : (savedSnapshot?.streakLastCompletedDate || ''),
          xp: currentXP,
          weeklyXP: currentWeeklyXP,
          weeklyXPStartDate: currentWeeklyStart,
          completedLessons: nextCompletedLessons,
          hintsUsedCount: isSameActiveUser ? (state.hintsUsedCount || {}) : (savedSnapshot?.hintsUsedCount || {}),
          dailyPracticeDate: isSameActiveUser ? (state.dailyPracticeDate || '') : (savedSnapshot?.dailyPracticeDate || ''),
          dailyPracticeXP: isSameActiveUser ? (state.dailyPracticeXP || 0) : (savedSnapshot?.dailyPracticeXP || 0),
          dailyAnsweredQuestionIds: isSameActiveUser
            ? (state.dailyAnsweredQuestionIds || [])
            : (savedSnapshot?.dailyAnsweredQuestionIds || []),
          notes: isSameActiveUser ? (state.notes || {}) : (savedSnapshot?.notes || {}),
          notebookEntries: isSameActiveUser ? (state.notebookEntries || []) : (savedSnapshot?.notebookEntries || []),
          savedPlaygroundProjects: isSameActiveUser
            ? (state.savedPlaygroundProjects || [])
            : (savedSnapshot?.savedPlaygroundProjects || []),
          executedIdeLanguages: isSameActiveUser
            ? (state.executedIdeLanguages || [])
            : (savedSnapshot?.executedIdeLanguages || []),
          unlockedDictionaryTerms: isSameActiveUser
            ? state.unlockedDictionaryTerms
            : (savedSnapshot?.unlockedDictionaryTerms?.length
                ? savedSnapshot.unlockedDictionaryTerms
                : CANONICAL_DICTIONARY_TERMS.slice(0, 5)),
        });

        // Restaura XP/ofensiva/lições existentes na nuvem antes de sincronizar (evita sobrescrever com 0 XP após login)
        get().hydrateUserFromCloud(effectiveEmail).catch(() => {});

        return true;
      },
      resetAllProgress: () => {
        const state = get();
        const activeEmail = state.user?.email?.trim().toLowerCase();
        const nextSnapshots = activeEmail ? { ...(state.accountProgressByEmail || {}) } : {};
        if (activeEmail) {
          delete nextSnapshots[activeEmail];
        }

        useProgressStore.getState().resetAll();
        set({
          accountProgressByEmail: nextSnapshots,
          streak: 0,
          streakLastCompletedDate: '',
          xp: 0,
          weeklyXP: 0,
          weeklyXPStartDate: '',
          completedLessons: [],
          hintsUsedCount: {},
          dailyPracticeXP: 0,
          dailyAnsweredQuestionIds: [],
          notes: {},
          notebookEntries: [],
          savedPlaygroundProjects: [],
          executedIdeLanguages: [],
          unlockedDictionaryTerms: CANONICAL_DICTIONARY_TERMS.slice(0, 5),
        });
      },
      logout: () => {
        const state = get();
        const activeEmail = state.user?.email?.trim().toLowerCase();
        const currentLessonsMap = { ...(useProgressStore.getState().lessons || {}) };
        const nextSnapshots = { ...(state.accountProgressByEmail || {}) };

        if (activeEmail && state.user) {
          nextSnapshots[activeEmail] = {
            name: state.user.name,
            avatar: state.user.avatar,
            avatarColor: state.user.avatarColor,
            avatarAccessory: state.user.avatarAccessory,
            avatarBackground: state.user.avatarBackground,
            recommendedCourseId: state.user.recommendedCourseId,
            joinedAt: state.user.joinedAt,
            isAdmin: state.user.isAdmin,
            role: state.user.role,
            streak: state.streak || 0,
            streakLastCompletedDate: state.streakLastCompletedDate || '',
            xp: state.xp || 0,
            weeklyXP: state.weeklyXP || 0,
            weeklyXPStartDate: state.weeklyXPStartDate || '',
            completedLessons: [...(state.completedLessons || [])],
            lessonProgressMap: currentLessonsMap,
            hintsUsedCount: { ...(state.hintsUsedCount || {}) },
            dailyPracticeDate: state.dailyPracticeDate || '',
            dailyPracticeXP: state.dailyPracticeXP || 0,
            dailyAnsweredQuestionIds: [...(state.dailyAnsweredQuestionIds || [])],
            notes: { ...(state.notes || {}) },
            notebookEntries: [...(state.notebookEntries || [])],
            savedPlaygroundProjects: [...(state.savedPlaygroundProjects || [])],
            executedIdeLanguages: [...(state.executedIdeLanguages || [])],
            unlockedDictionaryTerms: [...(state.unlockedDictionaryTerms || [])],
          };
        }

        useProgressStore.getState().resetAll();
        set({
          accountProgressByEmail: nextSnapshots,
          isLoggedIn: false,
          user: null,
          xp: 0,
          weeklyXP: 0,
          weeklyXPStartDate: '',
          streak: 0,
          streakLastCompletedDate: '',
          completedLessons: [],
          hintsUsedCount: {},
          dailyPracticeDate: '',
          dailyPracticeXP: 0,
          dailyAnsweredQuestionIds: [],
          notes: {},
          notebookEntries: [],
          savedPlaygroundProjects: [],
          executedIdeLanguages: [],
          unlockedDictionaryTerms: CANONICAL_DICTIONARY_TERMS.slice(0, 5),
        });
      },
      updateUserAvatar: (avatar: string) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: {
              ...currentUser,
              avatar,
            },
          });
        }
      },
      updateUserPhone: (phoneNumber: string) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: {
              ...currentUser,
              phoneNumber: phoneNumber.trim(),
            },
          });
        }
      },
      updateUserProfile: (data: Partial<UserProfile>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: {
              ...currentUser,
              ...data,
            },
          });
        }
      },
      updateAvatarCustomization: (config: { color?: string; background?: string; accessory?: string }) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: {
              ...currentUser,
              avatarColor: config.color !== undefined ? config.color : currentUser.avatarColor,
              avatarBackground: config.background !== undefined ? config.background : currentUser.avatarBackground,
              avatarAccessory: config.accessory !== undefined ? config.accessory : currentUser.avatarAccessory,
            },
          });
        }
      },
      toggleUserStatus: (online: boolean) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: {
              ...currentUser,
              statusOnline: online,
            },
          });
        }
      },
      completeDiagnostic: (recommendedCourseId: string) => {
        const currentUser = get().user;
        if (currentUser) {
          const today = getLocalDateKey();
          const currentWeek = getCurrentWeekId();
          const currentXP = get().xp || 0;
          const nextXP = currentXP > 0 ? currentXP : 50;
          const nextWeekly = get().weeklyXP > 0 ? get().weeklyXP : nextXP;
          const nextStreak = Math.max(get().streak, 1);
          const nextLastCompletedDate = get().streakLastCompletedDate || today;

          set({
            user: {
              ...currentUser,
              hasCompletedDiagnostic: true,
              recommendedCourseId,
            },
            activeCourseId: recommendedCourseId,
            streak: nextStreak,
            streakLastCompletedDate: nextLastCompletedDate,
            xp: nextXP,
            weeklyXP: nextWeekly,
            weeklyXPStartDate: currentWeek,
          });

          syncUserToCloud(
            buildCloudSyncPayload(
              currentUser,
              nextXP,
              nextWeekly,
              nextStreak,
              nextLastCompletedDate,
              get().completedLessons || []
            )
          ).catch(() => {});
        }
      },

      // Connectivity toggle
      isOfflineSimulated: false,
      toggleOfflineMode: () => {
        const nextState = !get().isOfflineSimulated;
        set({ isOfflineSimulated: nextState });
      },

      // Gamification (Sem vidas - Decisão D5)
      streak: 0,
      streakLastCompletedDate: '',
      xp: 0,
      weeklyXP: 0,
      weeklyXPStartDate: '',
      isPracticeMode: false,
      setPracticeMode: (active: boolean) => set({ isPracticeMode: active }),
      completedLessons: [],
      addXP: (amount: number) => {
        const currentWeek = getCurrentWeekId();
        set((state) => {
          const isNewWeek = state.weeklyXPStartDate !== currentWeek;
          const nextXP = state.xp + amount;
          const nextWeekly = isNewWeek ? amount : (state.weeklyXP || 0) + amount;

          if (state.user) {
            syncUserToCloud(
              buildCloudSyncPayload(
                state.user,
                nextXP,
                nextWeekly,
                state.streak,
                state.streakLastCompletedDate || '',
                state.completedLessons || []
              )
            ).catch(() => {});
          }

          return {
            xp: nextXP,
            weeklyXP: nextWeekly,
            weeklyXPStartDate: currentWeek,
          };
        });
      },
      hintsUsedCount: {},
      recordHintUsed: (exerciseId: string) => {
        set((state) => ({
          hintsUsedCount: {
            ...state.hintsUsedCount,
            [exerciseId]: (state.hintsUsedCount[exerciseId] || 0) + 1,
          },
        }));
      },
      completeLesson: (lessonId: string, xpEarned: number) => {
        const today = getLocalDateKey();

        set((state) => {
          const {
            nextStreak,
            nextLastCompletedDate,
            shieldsConsumed,
          } = computeStreakUpdate({
            currentStreak: state.streak,
            lastCompletedDate: state.streakLastCompletedDate,
            todayDateKey: today,
            streakShields: state.streakShields,
          });

          const isNew = !state.completedLessons.includes(lessonId);
          const nextCompletedLessons = isNew ? [...state.completedLessons, lessonId] : state.completedLessons;
          const nextXP = state.xp + xpEarned;
          const currentWeek = getCurrentWeekId();
          const isNewWeek = state.weeklyXPStartDate !== currentWeek;
          const nextWeekly = isNewWeek ? xpEarned : (state.weeklyXP || 0) + xpEarned;

          // Sincroniza em background com o Firestore para o Ranking ao vivo
          if (state.user) {
            syncUserToCloud(
              buildCloudSyncPayload(
                state.user,
                nextXP,
                nextWeekly,
                nextStreak,
                nextLastCompletedDate,
                nextCompletedLessons
              )
            ).catch(() => {});
          }

          return {
            xp: nextXP,
            weeklyXP: nextWeekly,
            weeklyXPStartDate: currentWeek,
            streak: nextStreak,
            streakLastCompletedDate: nextLastCompletedDate,
            streakShields: Math.max(0, state.streakShields - shieldsConsumed),
            completedLessons: nextCompletedLessons,
            isPracticeMode: false,
          };
        });
      },

      // Prática Diária (Limite de 200 XP e Sem Repetições no Mesmo Dia)
      dailyPracticeDate: '',
      dailyPracticeXP: 0,
      dailyAnsweredQuestionIds: [],
      recordPracticeAnswer: (questionId: string, xpReward: number) => {
        const today = getLocalDateKey();
        const state = get();

        // Se mudou o dia, reseta o acumulador diário
        let currentDayXP = state.dailyPracticeDate === today ? state.dailyPracticeXP : 0;
        let answeredIds = state.dailyPracticeDate === today ? [...state.dailyAnsweredQuestionIds] : [];

        // Verifica se a questão já foi respondida hoje
        if (answeredIds.includes(questionId)) {
          return { success: false, earnedXP: 0, reason: 'already_answered_today' };
        }

        // Verifica limite diário de 200 XP
        if (currentDayXP >= 200) {
          return { success: false, earnedXP: 0, reason: 'daily_limit_reached' };
        }

        // Calcula XP com teto de 200
        const earnedXP = Math.min(xpReward, 200 - currentDayXP);
        const nextDayXP = currentDayXP + earnedXP;
        const nextTotalXP = state.xp + earnedXP;
        const currentWeek = getCurrentWeekId();
        const isNewWeek = state.weeklyXPStartDate !== currentWeek;
        const nextWeekly = isNewWeek ? earnedXP : (state.weeklyXP || 0) + earnedXP;
        answeredIds.push(questionId);

        set({
          xp: nextTotalXP,
          weeklyXP: nextWeekly,
          weeklyXPStartDate: currentWeek,
          dailyPracticeDate: today,
          dailyPracticeXP: nextDayXP,
          dailyAnsweredQuestionIds: answeredIds,
        });

        // Sincroniza novo XP com a nuvem
        if (state.user) {
          syncUserToCloud(
            buildCloudSyncPayload(
              state.user,
              nextTotalXP,
              nextWeekly,
              state.streak,
              state.streakLastCompletedDate || '',
              state.completedLessons || []
            )
          ).catch(() => {});
        }

        return { success: true, earnedXP, reason: 'ok' };
      },

      syncCloud: async () => {
        const state = get();
        if (!state.user) return;
        const effectiveWeekly = state.weeklyXP && state.weeklyXP > 0 ? state.weeklyXP : state.xp;
        await syncUserToCloud(
          buildCloudSyncPayload(
            state.user,
            state.xp,
            effectiveWeekly,
            state.streak,
            state.streakLastCompletedDate || '',
            state.completedLessons || []
          )
        );
      },

      hydrateUserFromCloud: async (emailOverride?: string) => {
        const initialUser = get().user;
        const targetEmail = (emailOverride || initialUser?.email || '').trim().toLowerCase();
        if (!targetEmail) return;

        const cloud = await fetchUserFromCloud(targetEmail);
        const latestState = get();
        if (!latestState.user || latestState.user.email?.toLowerCase() !== targetEmail) {
          return;
        }

        if (!cloud) {
          // Conta ainda não existe no Firestore: cria o documento inicial sem zerar dados existentes
          await syncUserToCloud(
            buildCloudSyncPayload(
              latestState.user,
              latestState.xp || 0,
              latestState.weeklyXP > 0 ? latestState.weeklyXP : (latestState.xp || 0),
              latestState.streak || 0,
              latestState.streakLastCompletedDate || '',
              latestState.completedLessons || []
            )
          );
          return;
        }

        const mergedXP = Math.max(latestState.xp || 0, cloud.xp || 0);
        const mergedWeekly = Math.max(
          latestState.weeklyXP || 0,
          cloud.weeklyXP ?? cloud.xp ?? 0
        );
        const mergedStreak = Math.max(latestState.streak || 0, cloud.streak || 0);
        const localLastDate = latestState.streakLastCompletedDate || '';
        const cloudLastDate = cloud.streakLastCompletedDate || '';
        const mergedLastDate = localLastDate >= cloudLastDate ? localLastDate : cloudLastDate;
        const mergedCompletedLessons = mergeLessonIds(
          latestState.completedLessons,
          cloud.completedLessons
        );
        const currentWeek = getCurrentWeekId();

        const hydratedUser: UserProfile = {
          ...latestState.user,
          name:
            latestState.user.name && latestState.user.name !== 'Estudante Koda'
              ? latestState.user.name
              : cloud.name || latestState.user.name,
          avatarColor: latestState.user.avatarColor || cloud.avatarColor,
          avatarAccessory: latestState.user.avatarAccessory || cloud.avatarAccessory,
          avatarBackground: latestState.user.avatarBackground || cloud.avatarBackground,
          isAdmin: latestState.user.isAdmin || Boolean(cloud.isAdmin),
          role: latestState.user.role || (cloud.role as 'admin' | 'student' | undefined),
        };

        if (mergedCompletedLessons.length > 0) {
          useProgressStore.getState().migrateFromLegacy(mergedCompletedLessons);
        }

        set({
          user: hydratedUser,
          xp: mergedXP,
          weeklyXP: mergedWeekly,
          weeklyXPStartDate: mergedWeekly > 0 ? (latestState.weeklyXPStartDate || currentWeek) : latestState.weeklyXPStartDate,
          streak: mergedStreak,
          streakLastCompletedDate: mergedLastDate,
          completedLessons: mergedCompletedLessons,
        });

        // Se o progresso local for maior ou tiver lições novas em relação à nuvem, atualiza o Firestore
        if (
          (latestState.xp || 0) > (cloud.xp || 0) ||
          (latestState.streak || 0) > (cloud.streak || 0) ||
          mergedCompletedLessons.length > (cloud.completedLessons?.length || 0) ||
          (mergedLastDate && mergedLastDate !== cloudLastDate)
        ) {
          await syncUserToCloud(
            buildCloudSyncPayload(
              hydratedUser,
              mergedXP,
              mergedWeekly,
              mergedStreak,
              mergedLastDate,
              mergedCompletedLessons
            )
          );
        }
      },

      // Courses & Tracks
      activeCourseId: 'track-letramento',
      activeCareerPathId: 'letramento-digital',
      setActiveCareerPath: (pathId: string) => set({ activeCareerPathId: pathId }),
      downloadedCourses: {},
      downloadCourse: async (courseId: string) => {
        await new Promise((resolve) => setTimeout(resolve, 800));
        set((state) => ({
          downloadedCourses: {
            ...state.downloadedCourses,
            [courseId]: true,
          },
        }));
      },
      removeCourseDownload: async (courseId: string) => {
        await new Promise((resolve) => setTimeout(resolve, 400));
        set((state) => {
          const updated = { ...state.downloadedCourses };
          delete updated[courseId];
          return { downloadedCourses: updated };
        });
      },
      downloadedModules: {},
      downloadModule: async (moduleId: string) => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        set((state) => ({
          downloadedModules: {
            ...(state.downloadedModules || {}),
            [moduleId]: true,
          },
        }));
      },
      removeModuleDownload: async (moduleId: string) => {
        await new Promise((resolve) => setTimeout(resolve, 400));
        set((state) => {
          const updated = { ...(state.downloadedModules || {}) };
          delete updated[moduleId];
          return { downloadedModules: updated };
        });
      },
      setActiveCourse: (courseId: string) => set({ activeCourseId: courseId }),

      // Accessibility & Theme
      fontSize: 'normal',
      toggleFontSize: () =>
        set((state) => ({
          fontSize: state.fontSize === 'normal' ? 'large' : 'normal',
        })),
      themeMode: 'system',
      setThemeMode: (mode: 'system' | 'light' | 'dark') => set({ themeMode: mode }),

      // Notebook Digital Offline
      notes: {},
      notebookEntries: [],
      saveNote: (lessonId: string, content: string) => {
        set((state) => {
          const updatedNotes = { ...state.notes, [lessonId]: content };
          const existsIndex = state.notebookEntries.findIndex((e) => e.id === lessonId);
          let updatedEntries = [...state.notebookEntries];
          const now = new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
          const lessonMeta = resolveLessonNotebookMetadata(lessonId, COURSES_DATA);

          if (existsIndex >= 0) {
            const existing = updatedEntries[existsIndex];
            updatedEntries[existsIndex] = {
              ...existing,
              content,
              moduleId: existing.moduleId || lessonMeta?.moduleId,
              moduleTitle: existing.moduleTitle || lessonMeta?.moduleTitle,
              updatedAt: now,
              synced: false,
            };
          } else {
            let derivedTitle = 'Anotação de Estudo';
            if (lessonMeta) {
              const foundMod = COURSES_DATA.find((c) => c.id === lessonMeta.courseId)?.modules.find(
                (m) => m.id === lessonMeta.moduleId
              );
              const foundLesson = foundMod?.lessons.find((l: any) => l.id === lessonId);
              const modPrefix = lessonMeta.moduleTitle.split(':')[0].trim() || 'Módulo';
              if (foundLesson) {
                derivedTitle = `${modPrefix} · ${foundLesson.title}`;
              }
            }

            updatedEntries.unshift({
              id: lessonId,
              title: derivedTitle,
              content,
              courseId: lessonMeta?.courseId || state.activeCourseId || FREE_NOTEBOOK_ID,
              courseTitle: lessonMeta?.courseTitle || FREE_NOTEBOOK_TITLE,
              moduleId: lessonMeta?.moduleId,
              moduleTitle: lessonMeta?.moduleTitle,
              lessonId,
              updatedAt: now,
              synced: false,
            });
          }
          return { notes: updatedNotes, notebookEntries: updatedEntries };
        });
      },
      saveNotebookEntry: (entry) => {
        set((state) => {
          const existsIndex = state.notebookEntries.findIndex((e) => e.id === entry.id);
          let updatedEntries = [...state.notebookEntries];
          const now = new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
          const lessonMeta = resolveLessonNotebookMetadata(entry.lessonId, COURSES_DATA);
          const resolvedCourseId = entry.courseId || lessonMeta?.courseId || FREE_NOTEBOOK_ID;
          const resolvedCourseTitle =
            entry.courseTitle ||
            (resolvedCourseId === FREE_NOTEBOOK_ID ? FREE_NOTEBOOK_TITLE : lessonMeta?.courseTitle) ||
            'Estudo Autônomo';

          if (existsIndex >= 0) {
            updatedEntries[existsIndex] = {
              ...updatedEntries[existsIndex],
              ...entry,
              courseId: entry.courseId ?? updatedEntries[existsIndex].courseId ?? resolvedCourseId,
              courseTitle: entry.courseTitle ?? updatedEntries[existsIndex].courseTitle ?? resolvedCourseTitle,
              moduleId: entry.moduleId ?? updatedEntries[existsIndex].moduleId ?? lessonMeta?.moduleId,
              moduleTitle: entry.moduleTitle ?? updatedEntries[existsIndex].moduleTitle ?? lessonMeta?.moduleTitle,
              updatedAt: now,
              synced: false,
            };
          } else {
            updatedEntries.unshift({
              id: entry.id,
              title: entry.title || 'Nova Anotação de Estudo',
              content: entry.content,
              courseId: resolvedCourseId,
              courseTitle: resolvedCourseTitle,
              moduleId: entry.moduleId ?? lessonMeta?.moduleId,
              moduleTitle: entry.moduleTitle ?? lessonMeta?.moduleTitle,
              lessonId: entry.lessonId,
              updatedAt: now,
              synced: false,
            });
          }

          const updatedNotes = { ...state.notes };
          if (entry.lessonId) {
            updatedNotes[entry.lessonId] = entry.content;
          }
          return { notebookEntries: updatedEntries, notes: updatedNotes };
        });
      },
      deleteNotebookEntry: (id: string) => {
        set((state) => ({
          notebookEntries: state.notebookEntries.filter((e) => e.id !== id),
          notes: { ...state.notes, [id]: '' },
        }));
      },

      // Continuous Career Levels (Aprendizado Contínuo sem fim)
      careerPathLevels: {
        'letramento-digital': 1,
        'programacao-do-zero': 1,
        fullstack: 1,
        python: 1,
        backend: 1,
        frontend: 1,
      },
      advanceCareerLevel: (pathId: string) => {
        set((state) => {
          const currentLevel = state.careerPathLevels[pathId] || 1;
          return {
            careerPathLevels: {
              ...state.careerPathLevels,
              [pathId]: currentLevel + 1,
            },
            xp: state.xp + 50, // Bônus de subida de nível
          };
        });
      },

      // Daily Streak & Goals
      dailyGoalMinutes: 15,
      setDailyGoalMinutes: (mins: number) => set({ dailyGoalMinutes: mins }),
      streakShields: 1,
      buyStreakShield: () => {
        const currentXP = get().xp;
        if (currentXP >= 100) {
          set((state) => ({
            xp: state.xp - 100,
            streakShields: state.streakShields + 1,
          }));
          return true;
        }
        return false;
      },

      // Leaderboard League
      currentLeague: 'gold',
      setLeague: (league) => set({ currentLeague: league }),

      // Mobile IDE Playground Projects
      savedPlaygroundProjects: [
        {
          id: 'proj-1',
          title: 'Calculadora em JS',
          lang: 'javascript',
          code: '// Mini Calculadora Offline\nfunction somar(a, b) {\n  return a + b;\n}\n\nconst resultado = somar(40, 2);\nconsole.log("Resultado: " + resultado);\n',
          updatedAt: '28/10/2026 15:30',
        },
        {
          id: 'proj-2',
          title: 'Gerador de Nomes em Python',
          lang: 'python',
          code: '# Gerador de Identidades Dev\nimport random\n\nprefixes = ["Mega", "Cyber", "Dev", "Alpha", "Pixel"]\nsuffixes = ["Coder", "Master", "Hero", "Wizard", "Ninja"]\n\nnome = random.choice(prefixes) + random.choice(suffixes)\nprint(f"Seu codinome hacker: {nome}")\n',
          updatedAt: '28/10/2026 16:10',
        },
      ],
      savePlaygroundProject: ({ id, title, lang, code }) => {
        set((state) => {
          const existingIdx = state.savedPlaygroundProjects.findIndex((p) => p.id === id);
          const now = new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
          if (existingIdx >= 0) {
            const updated = [...state.savedPlaygroundProjects];
            updated[existingIdx] = { id, title, lang, code, updatedAt: now };
            return { savedPlaygroundProjects: updated };
          }
          return {
            savedPlaygroundProjects: [{ id, title, lang, code, updatedAt: now }, ...state.savedPlaygroundProjects],
          };
        });
      },
      deletePlaygroundProject: (id: string) => {
        set((state) => ({
          savedPlaygroundProjects: state.savedPlaygroundProjects.filter((p) => p.id !== id),
        }));
      },
      executedIdeLanguages: [],
      recordIdeExecution: (lang: IdeLanguage, code: string) => {
        if (isPrebuiltTemplateCode(code)) {
          return false;
        }
        const current = get().executedIdeLanguages || [];
        if (!current.includes(lang)) {
          set({ executedIdeLanguages: [...current, lang] });
        }
        return true;
      },

      // Dicionário Dev (Glossário de Palavras Novas)
      unlockedDictionaryTerms: CANONICAL_DICTIONARY_TERMS.slice(0, 5),
      unlockDictionaryTerms: (newTerms: DictionaryTerm[]) => {
        set((state) => {
          const currentList = state.unlockedDictionaryTerms || [];
          const currentIds = new Set(currentList.map((t) => t.id.toLowerCase()));
          const toAdd: DictionaryTerm[] = [];
          const nowStr = new Date().toLocaleDateString('pt-BR');

          for (const item of newTerms) {
            if (!currentIds.has(item.id.toLowerCase())) {
              currentIds.add(item.id.toLowerCase());
              toAdd.push({
                ...item,
                unlockedAt: item.unlockedAt || nowStr,
              });
            }
          }

          if (toAdd.length === 0) return state;
          return {
            unlockedDictionaryTerms: [...currentList, ...toAdd],
          };
        });
      },
    }),
    {
      name: 'pathlearn-offline-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
