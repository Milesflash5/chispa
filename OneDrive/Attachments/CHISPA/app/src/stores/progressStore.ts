import { create } from 'zustand';
import { UnitProgress, LessonProgress, LessonType, CEFRLevel } from '@/types';
import * as db from '@/services/database';
import { isLastUnitInLevel } from '@/curriculum/index';

interface LessonCompleteResult {
  levelAdvanced: boolean;
  newLevel?: CEFRLevel;
  levelTestUnlocked?: boolean;
}

interface ProgressState {
  unitProgress: Record<string, UnitProgress>;
  lessonProgress: Record<string, LessonProgress>;
  weeklyXP: number;
  todayXP: number;
  todayMinutes: number;
  todayLessons: number;

  loadProgress: () => Promise<void>;
  refreshTodayXP: () => Promise<void>;
  completeLesson: (
    lessonId: string,
    unitId: string,
    score: number,
    total: number,
    xpEarned: number,
    durationSeconds: number,
    sessionType: LessonType,
    isLastLessonInUnit: boolean
  ) => Promise<LessonCompleteResult>;
  isUnitLocked: (unitId: string) => boolean;
  isLessonCompleted: (lessonId: string) => boolean;
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  unitProgress: {},
  lessonProgress: {},
  weeklyXP: 0,
  todayXP: 0,
  todayMinutes: 0,
  todayLessons: 0,

  loadProgress: async () => {
    const [unitProgress, weeklyXP, todayXP, todayMinutes, todayLessons] = await Promise.all([
      db.getAllUnitProgress(),
      db.getWeeklyXP(),
      db.getTodayXP(),
      db.getTodayMinutes(),
      db.getTodayLessons(),
    ]);
    set({ unitProgress, weeklyXP, todayXP, todayMinutes, todayLessons });
  },

  refreshTodayXP: async () => {
    const [todayXP, todayMinutes, todayLessons] = await Promise.all([
      db.getTodayXP(),
      db.getTodayMinutes(),
      db.getTodayLessons(),
    ]);
    set({ todayXP, todayMinutes, todayLessons });
  },

  completeLesson: async (
    lessonId,
    unitId,
    score,
    total,
    xpEarned,
    durationSeconds,
    sessionType,
    isLastLessonInUnit
  ): Promise<LessonCompleteResult> => {
    await db.completeLessonRecord(lessonId, score, total, xpEarned, durationSeconds, sessionType);

    let levelAdvanced = false;
    let levelTestUnlocked = false;
    let newLevel: CEFRLevel | undefined;

    if (isLastLessonInUnit) {
      if (isLastUnitInLevel(unitId)) {
        // Gate advancement behind a level test — don't auto-advance
        await db.setLevelTestUnlocked();
        levelTestUnlocked = true;
      } else {
        await db.unlockNextUnit(unitId);
      }
    }

    const [unitProgress, todayXP, todayMinutes, todayLessons] = await Promise.all([
      db.getAllUnitProgress(),
      db.getTodayXP(),
      db.getTodayMinutes(),
      db.getTodayLessons(),
    ]);

    const lp = await db.getLessonProgress(lessonId);
    set((s) => ({
      unitProgress,
      todayXP,
      todayMinutes,
      todayLessons,
      lessonProgress: { ...s.lessonProgress, [lessonId]: lp },
    }));

    return { levelAdvanced, newLevel, levelTestUnlocked };
  },

  isUnitLocked: (unitId: string): boolean => {
    const progress = get().unitProgress[unitId];
    return progress === undefined ? true : progress.locked;
  },

  isLessonCompleted: (lessonId: string): boolean => {
    return get().lessonProgress[lessonId]?.completed ?? false;
  },
}));
