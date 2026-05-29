import { CEFRLevel } from '@/types';

// XP per action — reduced to make progression slower
export const XP_VALUES = {
  correctAnswer: 8,
  streakBonus: [0, 0, 3, 6, 10, 15, 15],
  perfectLesson: 25,
  dailyGoalMet: 10,
  unitComplete: 75,
  cefrAdvance: 300,
  firstTimeWord: 4,
  reviewWord: 2,
} as const;

// Total XP required within each CEFR level (substantially higher — weeks of effort)
export const LEVEL_XP_THRESHOLDS: Record<CEFRLevel, number> = {
  A1: 5000,
  A2: 9000,
  B1: 15000,
  B2: 22000,
  C1: 30000,
  C2: 40000,
};

// XP accumulated at the *start* of each level
export const LEVEL_XP_CUMULATIVE: Record<CEFRLevel, number> = {
  A1: 0,
  A2: 5000,
  B1: 14000,
  B2: 29000,
  C1: 51000,
  C2: 81000,
};

export function calcExerciseXP(correct: boolean, streak: number): number {
  if (!correct) return 0;
  const bonus = XP_VALUES.streakBonus[Math.min(streak, 6)];
  return XP_VALUES.correctAnswer + bonus;
}

export function calcLessonXP(
  correct: number,
  total: number,
  streak: number
): number {
  const base = correct * XP_VALUES.correctAnswer;
  const streakTotal = streak * XP_VALUES.streakBonus[Math.min(streak, 6)];
  const perfectBonus = correct === total ? XP_VALUES.perfectLesson : 0;
  return base + streakTotal + perfectBonus;
}

/** Progress within the current CEFR level (0–1) */
export function levelProgress(xp: number, level: CEFRLevel): number {
  const start = LEVEL_XP_CUMULATIVE[level];
  const threshold = LEVEL_XP_THRESHOLDS[level];
  const earned = Math.max(0, xp - start);
  return Math.min(1, earned / threshold);
}

/** XP earned within the current level */
export function xpInLevel(xp: number, level: CEFRLevel): number {
  return Math.max(0, xp - LEVEL_XP_CUMULATIVE[level]);
}

/** How much XP is needed to complete the current level */
export function xpToNextLevel(xp: number, level: CEFRLevel): number {
  const start = LEVEL_XP_CUMULATIVE[level];
  const threshold = LEVEL_XP_THRESHOLDS[level];
  return Math.max(0, start + threshold - xp);
}

/** Format XP number for display */
export function formatXP(xp: number): string {
  if (xp >= 1000) return `${(xp / 1000).toFixed(1)}k`;
  return xp.toString();
}
