import { Unit, VocabWord, Lesson, CEFRLevel } from '@/types';
import { A1_UNITS, A1_VOCAB } from './a1';
import { A2_UNITS, A2_VOCAB } from './a2';
import { B1_UNITS, B1_VOCAB } from './b1';
import { B2_UNITS, B2_VOCAB } from './b2';

// All units across all levels
export const ALL_UNITS: Unit[] = [...A1_UNITS, ...A2_UNITS, ...B1_UNITS, ...B2_UNITS];

// All vocab across all levels
export const ALL_VOCAB: VocabWord[] = [...A1_VOCAB, ...A2_VOCAB, ...B1_VOCAB, ...B2_VOCAB];

// Units indexed by ID
const UNIT_MAP = new Map<string, Unit>(ALL_UNITS.map((u) => [u.id, u]));

// Lessons indexed by ID
const LESSON_MAP = new Map<string, Lesson>(
  ALL_UNITS.flatMap((u) => u.lessons).map((l) => [l.id, l])
);

// Vocab indexed by word ID
const VOCAB_MAP = new Map<string, VocabWord>(ALL_VOCAB.map((w) => [w.wordId, w]));

export function getUnit(unitId: string): Unit | undefined {
  return UNIT_MAP.get(unitId);
}

export function getLesson(lessonId: string): Lesson | undefined {
  return LESSON_MAP.get(lessonId);
}

export function getVocabWord(wordId: string): VocabWord | undefined {
  return VOCAB_MAP.get(wordId);
}

export function getUnitsForLevel(level: CEFRLevel): Unit[] {
  return ALL_UNITS.filter((u) => u.cefrLevel === level);
}

export function getVocabForUnit(unitId: string): VocabWord[] {
  const unit = UNIT_MAP.get(unitId);
  if (!unit) return [];
  return ALL_VOCAB.filter((w) => w.unit === unit.unitNumber && w.cefrLevel === unit.cefrLevel);
}

export function getNextLesson(lessonId: string): Lesson | null {
  const lesson = LESSON_MAP.get(lessonId);
  if (!lesson) return null;
  const unit = UNIT_MAP.get(lesson.unitId);
  if (!unit) return null;
  const idx = unit.lessons.findIndex((l) => l.id === lessonId);
  if (idx === -1 || idx === unit.lessons.length - 1) return null;
  return unit.lessons[idx + 1];
}

export function isLastLessonInUnit(lessonId: string): boolean {
  const lesson = LESSON_MAP.get(lessonId);
  if (!lesson) return false;
  const unit = UNIT_MAP.get(lesson.unitId);
  if (!unit) return false;
  return unit.lessons[unit.lessons.length - 1].id === lessonId;
}

export function isLastUnitInLevel(unitId: string): boolean {
  const unit = UNIT_MAP.get(unitId);
  if (!unit) return false;
  const levelUnits = ALL_UNITS.filter((u) => u.cefrLevel === unit.cefrLevel);
  const maxNum = Math.max(...levelUnits.map((u) => u.unitNumber));
  return unit.unitNumber === maxNum;
}

export function getVocabForLevel(level: CEFRLevel): VocabWord[] {
  return ALL_VOCAB.filter((w) => w.cefrLevel === level);
}

export { A1_UNITS, A1_VOCAB, A2_UNITS, A2_VOCAB, B1_UNITS, B1_VOCAB, B2_UNITS, B2_VOCAB };
