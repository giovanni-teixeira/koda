import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LessonProgress, LessonStatus } from '../services/progress';

export interface ProgressState {
  lessons: Record<string /* lessonId */, LessonProgress>;
  currentTrackId: string | null;
  hasSeenOnboarding: boolean;
  _hasHydrated: boolean;

  // Ações principais especificadas no Sprint 1 (§1.1)
  startLesson: (lessonId: string) => void;
  saveStep: (lessonId: string, stepIndex: number) => void;
  completeLesson: (lessonId: string, score: number) => void;
  resetAll: () => void;
  setTrack: (trackId: string) => void;
  setHasHydrated: (hydrated: boolean) => void;
  setHasSeenOnboarding: (seen: boolean) => void;

  // Migração e compatibilidade
  migrateFromLegacy: (legacyLessonIds: string[]) => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      lessons: {},
      currentTrackId: 'letramento-digital',
      hasSeenOnboarding: false,
      _hasHydrated: false,

      setHasHydrated: (hydrated: boolean) => set({ _hasHydrated: hydrated }),
      setHasSeenOnboarding: (seen: boolean) => set({ hasSeenOnboarding: seen }),

      setTrack: (trackId: string) => set({ currentTrackId: trackId }),

      startLesson: (lessonId: string) => {
        set((state) => {
          const current = state.lessons[lessonId];
          // Se já foi concluída, não regride o status
          if (current?.status === 'completed') {
            return state;
          }
          return {
            lessons: {
              ...state.lessons,
              [lessonId]: {
                status: 'in_progress' as LessonStatus,
                lastStepIndex: current?.lastStepIndex ?? 0,
                bestScore: current?.bestScore,
                completedAt: current?.completedAt,
              },
            },
          };
        });
      },

      saveStep: (lessonId: string, stepIndex: number) => {
        set((state) => {
          const current = state.lessons[lessonId];
          return {
            lessons: {
              ...state.lessons,
              [lessonId]: {
                status: current?.status === 'completed' ? 'completed' : 'in_progress',
                lastStepIndex: stepIndex,
                bestScore: current?.bestScore,
                completedAt: current?.completedAt,
              },
            },
          };
        });
      },

      completeLesson: (lessonId: string, score: number) => {
        const now = Date.now();
        set((state) => {
          const current = state.lessons[lessonId];
          const bestScore = Math.max(score, current?.bestScore ?? 0);
          return {
            lessons: {
              ...state.lessons,
              [lessonId]: {
                status: 'completed' as LessonStatus,
                bestScore,
                completedAt: current?.completedAt ?? now,
                lastStepIndex: 0,
              },
            },
          };
        });
      },

      resetAll: () => {
        set({
          lessons: {},
          currentTrackId: 'letramento-digital',
        });
      },

      migrateFromLegacy: (legacyLessonIds: string[]) => {
        if (!legacyLessonIds || legacyLessonIds.length === 0) return;
        set((state) => {
          const updated = { ...state.lessons };
          let changed = false;
          for (const id of legacyLessonIds) {
            if (!updated[id] || updated[id].status !== 'completed') {
              updated[id] = {
                status: 'completed',
                bestScore: 1.0,
                completedAt: Date.now(),
                lastStepIndex: 0,
              };
              changed = true;
            }
          }
          return changed ? { lessons: updated } : state;
        });
      },
    }),
    {
      name: 'koda-progress-storage-v1',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
