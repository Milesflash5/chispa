export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface UserProfile {
  id: number;
  name: string;
  cefrLevel: CEFRLevel;
  xp: number;
  streakDays: number;
  lastActivityDate: string | null;
  placementCompleted: boolean;
  dailyGoalXP: number;
  createdAt: string;
  dailyTimeGoalMinutes: number;
  weeklyGoalDays: number;
  onboardingCompleted: boolean;
  levelTestUnlocked: boolean;
}

// ── Vocabulary ───────────────────────────────────────────────────────────────

export interface VocabWord {
  wordId: string;
  spanish: string;
  english: string;
  cefrLevel: CEFRLevel;
  unit: number;
  pronunciationGuide?: string;
  exampleSentence?: string;
  exampleTranslation?: string;
  category?: string;
}

export interface VocabMastery {
  wordId: string;
  easinessFactor: number;
  intervalDays: number;
  repetitions: number;
  dueDate: string | null;
  lastReviewed: string | null;
  correctCount: number;
  incorrectCount: number;
}

// SM-2 quality rating
export type SM2Quality = 0 | 1 | 2 | 3 | 4 | 5;

// ── Curriculum ───────────────────────────────────────────────────────────────

export interface Unit {
  id: string;
  cefrLevel: CEFRLevel;
  unitNumber: number;
  title: string;
  titleEs: string;
  description: string;
  icon: string;
  lessons: Lesson[];
  color: string;
}

export interface Lesson {
  id: string;
  unitId: string;
  lessonNumber: number;
  title: string;
  type: LessonType;
  exercises: Exercise[];
  xpReward: number;
}

export type LessonType =
  | 'flashcard'
  | 'fill_blank'
  | 'sentence_writing'
  | 'listening'
  | 'speaking_words'
  | 'speaking_sentences'
  | 'conversation';

// ── Exercises ────────────────────────────────────────────────────────────────

export type ExerciseType =
  | 'flashcard'
  | 'fill_blank_mc'
  | 'fill_blank_typed'
  | 'sentence_writing'
  | 'listening_mc'
  | 'speaking_word'
  | 'speaking_sentence';

export interface Exercise {
  id: string;
  type: ExerciseType;
  data: ExerciseData;
}

export type ExerciseData =
  | FlashcardData
  | FillBlankData
  | SentenceWritingData
  | ListeningData
  | SpeakingData;

export interface FlashcardData {
  wordId: string;
  spanish: string;
  english: string;
  pronunciationGuide?: string;
  exampleSentence?: string;
  exampleTranslation?: string;
}

export interface FillBlankData {
  /** Spanish sentence with ___ for the blank */
  sentence: string;
  /** English hint/translation of the full sentence */
  english: string;
  /** The correct Spanish word/phrase for the blank */
  answer: string;
  /** 4 options including the correct one */
  options?: string[];
  hint?: string;
  variant: 'multiple_choice' | 'typed';
}

export interface SentenceWritingData {
  english: string;
  correctSpanish: string;
  hint?: string;
}

export interface ListeningData {
  audioText: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface SpeakingData {
  prompt: string;
  english: string;
  type: 'word' | 'sentence';
  pronunciationGuide?: string;
}

// ── Placement ────────────────────────────────────────────────────────────────

export interface PlacementQuestion {
  id: string;
  cefrLevel: CEFRLevel;
  type: 'vocabulary_mc' | 'grammar_mc' | 'reading_mc' | 'fill_blank_typed' | 'listening_identify' | 'speaking_selfrate';
  question: string;
  options?: string[];
  correctIndex?: number;
  correctAnswer?: string;
  audioText?: string;
  wordToRate?: string;
  explanation?: string;
}

export interface PlacementAnswer {
  questionId: string;
  level: CEFRLevel;
  correct: boolean;
  selfRating?: 'know' | 'partial' | 'unknown';
}

// ── Level Test ────────────────────────────────────────────────────────────────

export interface LevelTestQuestion {
  id: string;
  type: 'vocab_mc' | 'fill_typed' | 'listening' | 'speaking';
  question: string;
  options?: string[];
  correctAnswer: string;
  audioText?: string;
  spanishWord?: string;
  english?: string;
  pronunciationGuide?: string;
}

export interface PlacementResult {
  cefrLevel: CEFRLevel;
  explanation: string;
  strengths: string[];
  focusAreas: string[];
}

// ── Progress ─────────────────────────────────────────────────────────────────

export interface UnitProgress {
  unitId: string;
  completed: boolean;
  locked: boolean;
  xpEarned: number;
  completedAt: string | null;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  bestScore: number;
  attempts: number;
  completedAt: string | null;
}

export interface SessionRecord {
  id: number;
  sessionType: LessonType;
  lessonId: string;
  score: number;
  total: number;
  xpEarned: number;
  durationSeconds: number;
  completedAt: string;
}

// ── Session state (in-flight lesson) ─────────────────────────────────────────

export interface LessonSession {
  lessonId: string;
  exercises: Exercise[];
  currentIndex: number;
  results: ExerciseResult[];
  correctStreak: number;
  startTime: number;
}

export interface ExerciseResult {
  exerciseId: string;
  correct: boolean;
  xpEarned: number;
  timeMs: number;
}

export interface LessonCompletion {
  lessonId: string;
  score: number;
  total: number;
  xpEarned: number;
  durationSeconds: number;
  perfectLesson: boolean;
}

// ── API responses ─────────────────────────────────────────────────────────────

export interface GradeResponse {
  correct: boolean;
  score: number;
  feedback: string;
  correction: string;
  encouragement: string;
}

export interface SpeakingFeedbackResponse {
  score: number;
  correct: boolean;
  feedback: string;
  phonetic?: string;
  encouragement: string;
}

export interface ConversationDebriefResponse {
  overallScore: number;
  whatWentWell: string[];
  errorsFound: { original: string; correction: string; explanation: string }[];
  vocabularyToReview: string[];
  encouragement: string;
}
