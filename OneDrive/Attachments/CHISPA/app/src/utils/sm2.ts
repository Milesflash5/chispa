import { SM2Quality, VocabMastery } from '@/types';

export interface SM2Input {
  easinessFactor: number;
  intervalDays: number;
  repetitions: number;
}

export interface SM2Output {
  easinessFactor: number;
  intervalDays: number;
  repetitions: number;
  dueDate: string;
}

/**
 * SM-2 spaced repetition algorithm.
 * quality 0–2: failed recall  →  reset
 * quality 3: barely correct   →  interval unchanged
 * quality 4: correct           →  normal interval increase
 * quality 5: perfect recall   →  larger interval
 */
export function calculateSM2(card: SM2Input, quality: SM2Quality): SM2Output {
  let { easinessFactor, intervalDays, repetitions } = card;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easinessFactor);
    }
    repetitions += 1;
  }

  // EF update — clamp at 1.3 minimum
  const delta = 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02);
  easinessFactor = Math.max(1.3, easinessFactor + delta);

  const due = new Date();
  due.setDate(due.getDate() + intervalDays);
  due.setHours(0, 0, 0, 0);

  return {
    easinessFactor,
    intervalDays,
    repetitions,
    dueDate: due.toISOString(),
  };
}

/** Default SM-2 values for a new word */
export function defaultMastery(wordId: string): Omit<VocabMastery, 'dueDate'> & { dueDate: null } {
  return {
    wordId,
    easinessFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    dueDate: null,
    lastReviewed: null,
    correctCount: 0,
    incorrectCount: 0,
  };
}

/** Map a user's answer (correct/incorrect) to an SM-2 quality score */
export function answerToQuality(correct: boolean, responseTimeMs?: number): SM2Quality {
  if (!correct) return 1;
  if (!responseTimeMs) return 4;
  // Fast correct answers get a higher quality score
  if (responseTimeMs < 3000) return 5;
  if (responseTimeMs < 7000) return 4;
  return 3;
}

/** Returns true if a card is due for review today */
export function isDue(mastery: VocabMastery): boolean {
  if (!mastery.dueDate) return true;
  return new Date(mastery.dueDate) <= new Date();
}

/** Returns the number of days until a card is due (negative = overdue) */
export function daysUntilDue(mastery: VocabMastery): number {
  if (!mastery.dueDate) return 0;
  const now = new Date();
  const due = new Date(mastery.dueDate);
  const diff = due.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}
