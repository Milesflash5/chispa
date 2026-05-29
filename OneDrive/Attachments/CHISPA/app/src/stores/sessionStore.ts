import { create } from 'zustand';
import {
  LessonSession,
  Exercise,
  ExerciseResult,
  LessonCompletion,
} from '@/types';
import { calcExerciseXP } from '@/utils/xp';

interface SessionState {
  session: LessonSession | null;

  startSession: (lessonId: string, exercises: Exercise[]) => void;
  recordResult: (exerciseId: string, correct: boolean, timeMs: number) => void;
  nextExercise: () => void;
  endSession: () => LessonCompletion | null;
  clearSession: () => void;

  // Computed
  currentExercise: () => Exercise | null;
  progress: () => number;
  totalXP: () => number;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  session: null,

  startSession: (lessonId: string, exercises: Exercise[]) => {
    set({
      session: {
        lessonId,
        exercises,
        currentIndex: 0,
        results: [],
        correctStreak: 0,
        startTime: Date.now(),
      },
    });
  },

  recordResult: (exerciseId: string, correct: boolean, timeMs: number) => {
    const s = get().session;
    if (!s) return;

    const newStreak = correct ? s.correctStreak + 1 : 0;
    const xpEarned = calcExerciseXP(correct, newStreak);

    const result: ExerciseResult = { exerciseId, correct, xpEarned, timeMs };

    set({
      session: {
        ...s,
        results: [...s.results, result],
        correctStreak: newStreak,
      },
    });
  },

  nextExercise: () => {
    const s = get().session;
    if (!s) return;
    set({ session: { ...s, currentIndex: s.currentIndex + 1 } });
  },

  endSession: (): LessonCompletion | null => {
    const s = get().session;
    if (!s) return null;

    const correct = s.results.filter((r) => r.correct).length;
    const total = s.results.length;
    const xpEarned = s.results.reduce((sum, r) => sum + r.xpEarned, 0);
    const durationSeconds = Math.round((Date.now() - s.startTime) / 1000);

    return {
      lessonId: s.lessonId,
      score: correct,
      total,
      xpEarned,
      durationSeconds,
      perfectLesson: correct === total && total > 0,
    };
  },

  clearSession: () => set({ session: null }),

  currentExercise: (): Exercise | null => {
    const s = get().session;
    if (!s || s.currentIndex >= s.exercises.length) return null;
    return s.exercises[s.currentIndex];
  },

  progress: (): number => {
    const s = get().session;
    if (!s || s.exercises.length === 0) return 0;
    return s.currentIndex / s.exercises.length;
  },

  totalXP: (): number => {
    const s = get().session;
    if (!s) return 0;
    return s.results.reduce((sum, r) => sum + r.xpEarned, 0);
  },
}));
