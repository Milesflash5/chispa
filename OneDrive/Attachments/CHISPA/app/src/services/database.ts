import * as SQLite from 'expo-sqlite';
import {
  UserProfile,
  VocabMastery,
  UnitProgress,
  LessonProgress,
  SessionRecord,
  LessonType,
  CEFRLevel,
  SM2Quality,
} from '@/types';
import { calculateSM2, defaultMastery } from '@/utils/sm2';

let _db: SQLite.SQLiteDatabase | null = null;

function getDb(): SQLite.SQLiteDatabase {
  if (!_db) throw new Error('Database not initialized. Wrap your app in <SQLiteProvider>.');
  return _db;
}

export function setDatabase(db: SQLite.SQLiteDatabase): void {
  _db = db;
}

// ── Schema initialization ─────────────────────────────────────────────────────

export async function initializeSchema(db: SQLite.SQLiteDatabase): Promise<void> {
  setDatabase(db);

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS user_profile (
      id INTEGER PRIMARY KEY DEFAULT 1,
      name TEXT NOT NULL DEFAULT 'Learner',
      cefr_level TEXT NOT NULL DEFAULT 'A1',
      xp INTEGER NOT NULL DEFAULT 0,
      streak_days INTEGER NOT NULL DEFAULT 0,
      last_activity_date TEXT,
      placement_completed INTEGER NOT NULL DEFAULT 0,
      daily_goal_xp INTEGER NOT NULL DEFAULT 50,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS vocabulary_mastery (
      word_id TEXT PRIMARY KEY,
      easiness_factor REAL NOT NULL DEFAULT 2.5,
      interval_days INTEGER NOT NULL DEFAULT 0,
      repetitions INTEGER NOT NULL DEFAULT 0,
      due_date TEXT,
      last_reviewed TEXT,
      correct_count INTEGER NOT NULL DEFAULT 0,
      incorrect_count INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS unit_progress (
      unit_id TEXT PRIMARY KEY,
      completed INTEGER NOT NULL DEFAULT 0,
      locked INTEGER NOT NULL DEFAULT 1,
      xp_earned INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS lesson_progress (
      lesson_id TEXT PRIMARY KEY,
      completed INTEGER NOT NULL DEFAULT 0,
      best_score INTEGER NOT NULL DEFAULT 0,
      attempts INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_type TEXT NOT NULL,
      lesson_id TEXT,
      score INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL DEFAULT 0,
      xp_earned INTEGER NOT NULL DEFAULT 0,
      duration_seconds INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Ensure a user row exists
  const existing = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM user_profile WHERE id = 1'
  );
  if (!existing) {
    await db.runAsync(
      'INSERT INTO user_profile (id, name) VALUES (1, ?)',
      ['Learner']
    );
  }

  // Migrations for new columns (safe to run on existing installs)
  const migrations = [
    'ALTER TABLE user_profile ADD COLUMN daily_time_goal_minutes INTEGER NOT NULL DEFAULT 20',
    'ALTER TABLE user_profile ADD COLUMN weekly_goal_days INTEGER NOT NULL DEFAULT 5',
    'ALTER TABLE user_profile ADD COLUMN onboarding_completed INTEGER NOT NULL DEFAULT 0',
    'ALTER TABLE user_profile ADD COLUMN level_test_unlocked INTEGER NOT NULL DEFAULT 0',
  ];
  for (const sql of migrations) {
    try { await db.execAsync(sql); } catch { /* column already exists */ }
  }
}

// ── User profile ──────────────────────────────────────────────────────────────

export async function getUser(): Promise<UserProfile | null> {
  const row = await getDb().getFirstAsync<{
    id: number;
    name: string;
    cefr_level: string;
    xp: number;
    streak_days: number;
    last_activity_date: string | null;
    placement_completed: number;
    daily_goal_xp: number;
    created_at: string;
    daily_time_goal_minutes: number | null;
    weekly_goal_days: number | null;
    onboarding_completed: number | null;
    level_test_unlocked: number | null;
  }>('SELECT * FROM user_profile WHERE id = 1');

  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    cefrLevel: row.cefr_level as CEFRLevel,
    xp: row.xp,
    streakDays: row.streak_days,
    lastActivityDate: row.last_activity_date,
    placementCompleted: row.placement_completed === 1,
    dailyGoalXP: row.daily_goal_xp,
    createdAt: row.created_at,
    dailyTimeGoalMinutes: row.daily_time_goal_minutes ?? 20,
    weeklyGoalDays: row.weekly_goal_days ?? 5,
    onboardingCompleted: (row.onboarding_completed ?? 0) === 1,
    levelTestUnlocked: (row.level_test_unlocked ?? 0) === 1,
  };
}

export async function updateUserName(name: string): Promise<void> {
  await getDb().runAsync('UPDATE user_profile SET name = ? WHERE id = 1', [name]);
}

export async function setOnboardingCompleted(
  name: string,
  dailyTimeGoalMinutes: number,
  weeklyGoalDays: number
): Promise<void> {
  await getDb().runAsync(
    `UPDATE user_profile
     SET name = ?, daily_time_goal_minutes = ?, weekly_goal_days = ?, onboarding_completed = 1
     WHERE id = 1`,
    [name, dailyTimeGoalMinutes, weeklyGoalDays]
  );
}

export async function updateGoals(
  dailyTimeGoalMinutes: number,
  weeklyGoalDays: number
): Promise<void> {
  await getDb().runAsync(
    'UPDATE user_profile SET daily_time_goal_minutes = ?, weekly_goal_days = ? WHERE id = 1',
    [dailyTimeGoalMinutes, weeklyGoalDays]
  );
}

export async function setLevelTestUnlocked(): Promise<void> {
  await getDb().runAsync(
    'UPDATE user_profile SET level_test_unlocked = 1 WHERE id = 1'
  );
}

export async function clearLevelTestUnlocked(): Promise<void> {
  await getDb().runAsync(
    'UPDATE user_profile SET level_test_unlocked = 0 WHERE id = 1'
  );
}

export async function getTodayMinutes(): Promise<number> {
  const today = new Date().toISOString().split('T')[0];
  const row = await getDb().getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(duration_seconds), 0) as total FROM sessions
     WHERE completed_at >= ?`,
    [`${today}T00:00:00.000Z`]
  );
  return Math.round((row?.total ?? 0) / 60);
}

export async function setPlacementResult(level: CEFRLevel): Promise<void> {
  await getDb().runAsync(
    'UPDATE user_profile SET cefr_level = ?, placement_completed = 1 WHERE id = 1',
    [level]
  );
  // Unlock the first unit of that level
  await getDb().runAsync(
    `INSERT OR REPLACE INTO unit_progress (unit_id, locked) VALUES (?, 0)`,
    [`${level.toLowerCase()}_u1`]
  );
}

export async function addXP(amount: number): Promise<number> {
  await getDb().runAsync(
    'UPDATE user_profile SET xp = xp + ? WHERE id = 1',
    [amount]
  );
  const row = await getDb().getFirstAsync<{ xp: number }>(
    'SELECT xp FROM user_profile WHERE id = 1'
  );
  return row?.xp ?? 0;
}

export async function updateStreak(): Promise<number> {
  const today = new Date().toISOString().split('T')[0];
  const row = await getDb().getFirstAsync<{
    streak_days: number;
    last_activity_date: string | null;
  }>('SELECT streak_days, last_activity_date FROM user_profile WHERE id = 1');

  if (!row) return 0;

  const last = row.last_activity_date;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  let newStreak = row.streak_days;

  if (last === today) {
    return newStreak; // already counted today
  } else if (last === yesterdayStr) {
    newStreak += 1; // consecutive day
  } else {
    newStreak = 1; // streak broken
  }

  await getDb().runAsync(
    'UPDATE user_profile SET streak_days = ?, last_activity_date = ? WHERE id = 1',
    [newStreak, today]
  );
  return newStreak;
}

// ── Vocabulary mastery ────────────────────────────────────────────────────────

export async function getMastery(wordId: string): Promise<VocabMastery | null> {
  const row = await getDb().getFirstAsync<{
    word_id: string;
    easiness_factor: number;
    interval_days: number;
    repetitions: number;
    due_date: string | null;
    last_reviewed: string | null;
    correct_count: number;
    incorrect_count: number;
  }>('SELECT * FROM vocabulary_mastery WHERE word_id = ?', [wordId]);

  if (!row) return null;
  return {
    wordId: row.word_id,
    easinessFactor: row.easiness_factor,
    intervalDays: row.interval_days,
    repetitions: row.repetitions,
    dueDate: row.due_date,
    lastReviewed: row.last_reviewed,
    correctCount: row.correct_count,
    incorrectCount: row.incorrect_count,
  };
}

export async function recordWordAnswer(wordId: string, quality: SM2Quality): Promise<void> {
  let mastery = await getMastery(wordId);
  if (!mastery) {
    mastery = defaultMastery(wordId);
  }

  const updated = calculateSM2(
    {
      easinessFactor: mastery.easinessFactor,
      intervalDays: mastery.intervalDays,
      repetitions: mastery.repetitions,
    },
    quality
  );

  const correct = quality >= 3;
  const now = new Date().toISOString();

  await getDb().runAsync(
    `INSERT OR REPLACE INTO vocabulary_mastery
     (word_id, easiness_factor, interval_days, repetitions, due_date, last_reviewed, correct_count, incorrect_count)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      wordId,
      updated.easinessFactor,
      updated.intervalDays,
      updated.repetitions,
      updated.dueDate,
      now,
      (mastery.correctCount ?? 0) + (correct ? 1 : 0),
      (mastery.incorrectCount ?? 0) + (correct ? 0 : 1),
    ]
  );
}

export async function getDueWords(cefrLevel: CEFRLevel, limit = 20): Promise<string[]> {
  const today = new Date().toISOString();
  const rows = await getDb().getAllAsync<{ word_id: string }>(
    `SELECT word_id FROM vocabulary_mastery
     WHERE (due_date IS NULL OR due_date <= ?)
     ORDER BY due_date ASC
     LIMIT ?`,
    [today, limit]
  );
  return rows.map((r) => r.word_id);
}

// ── Unit & lesson progress ────────────────────────────────────────────────────

export async function getUnitProgress(unitId: string): Promise<UnitProgress> {
  const row = await getDb().getFirstAsync<{
    unit_id: string;
    completed: number;
    locked: number;
    xp_earned: number;
    completed_at: string | null;
  }>('SELECT * FROM unit_progress WHERE unit_id = ?', [unitId]);

  return {
    unitId,
    completed: row?.completed === 1,
    locked: row === null ? true : row.locked === 1,
    xpEarned: row?.xp_earned ?? 0,
    completedAt: row?.completed_at ?? null,
  };
}

export async function getAllUnitProgress(): Promise<Record<string, UnitProgress>> {
  const rows = await getDb().getAllAsync<{
    unit_id: string;
    completed: number;
    locked: number;
    xp_earned: number;
    completed_at: string | null;
  }>('SELECT * FROM unit_progress');

  const result: Record<string, UnitProgress> = {};
  for (const row of rows) {
    result[row.unit_id] = {
      unitId: row.unit_id,
      completed: row.completed === 1,
      locked: row.locked === 1,
      xpEarned: row.xp_earned,
      completedAt: row.completed_at,
    };
  }
  return result;
}

export async function getLessonProgress(lessonId: string): Promise<LessonProgress> {
  const row = await getDb().getFirstAsync<{
    lesson_id: string;
    completed: number;
    best_score: number;
    attempts: number;
    completed_at: string | null;
  }>('SELECT * FROM lesson_progress WHERE lesson_id = ?', [lessonId]);

  return {
    lessonId,
    completed: row?.completed === 1,
    bestScore: row?.best_score ?? 0,
    attempts: row?.attempts ?? 0,
    completedAt: row?.completed_at ?? null,
  };
}

export async function completeLessonRecord(
  lessonId: string,
  score: number,
  total: number,
  xpEarned: number,
  durationSeconds: number,
  sessionType: LessonType
): Promise<void> {
  const now = new Date().toISOString();
  const db = getDb();

  await db.runAsync(
    `INSERT OR REPLACE INTO lesson_progress (lesson_id, completed, best_score, attempts, completed_at)
     VALUES (?,  1, MAX(?, COALESCE((SELECT best_score FROM lesson_progress WHERE lesson_id = ?), 0)),
             COALESCE((SELECT attempts FROM lesson_progress WHERE lesson_id = ?), 0) + 1, ?)`,
    [lessonId, score, lessonId, lessonId, now]
  );

  await db.runAsync(
    `INSERT INTO sessions (session_type, lesson_id, score, total, xp_earned, duration_seconds, completed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [sessionType, lessonId, score, total, xpEarned, durationSeconds, now]
  );
}

export async function unlockNextUnit(currentUnitId: string): Promise<void> {
  // unit IDs are like "a1_u1", "a1_u2", etc.
  const parts = currentUnitId.split('_');
  const level = parts[0];
  const num = parseInt(parts[1].slice(1), 10);
  const nextId = `${level}_u${num + 1}`;

  await getDb().runAsync(
    `INSERT OR REPLACE INTO unit_progress (unit_id, locked) VALUES (?, 0)`,
    [nextId]
  );
}

const CEFR_SEQUENCE: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export async function advanceCefrLevel(): Promise<CEFRLevel | null> {
  const user = await getUser();
  if (!user) return null;

  const idx = CEFR_SEQUENCE.indexOf(user.cefrLevel);
  if (idx === -1 || idx >= CEFR_SEQUENCE.length - 1) return null;

  const nextLevel = CEFR_SEQUENCE[idx + 1];

  await getDb().runAsync(
    'UPDATE user_profile SET cefr_level = ? WHERE id = 1',
    [nextLevel]
  );

  const nextUnitId = `${nextLevel.toLowerCase()}_u1`;
  await getDb().runAsync(
    'INSERT OR REPLACE INTO unit_progress (unit_id, locked) VALUES (?, 0)',
    [nextUnitId]
  );

  return nextLevel;
}

// ── Session history ───────────────────────────────────────────────────────────

export async function getRecentSessions(limit = 10): Promise<SessionRecord[]> {
  const rows = await getDb().getAllAsync<{
    id: number;
    session_type: string;
    lesson_id: string;
    score: number;
    total: number;
    xp_earned: number;
    duration_seconds: number;
    completed_at: string;
  }>(
    'SELECT * FROM sessions ORDER BY completed_at DESC LIMIT ?',
    [limit]
  );

  return rows.map((r) => ({
    id: r.id,
    sessionType: r.session_type as LessonType,
    lessonId: r.lesson_id,
    score: r.score,
    total: r.total,
    xpEarned: r.xp_earned,
    durationSeconds: r.duration_seconds,
    completedAt: r.completed_at,
  }));
}

export async function getWeeklyXP(): Promise<number> {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const row = await getDb().getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(xp_earned), 0) as total FROM sessions
     WHERE completed_at >= ?`,
    [sevenDaysAgo.toISOString()]
  );
  return row?.total ?? 0;
}

export async function getTodayXP(): Promise<number> {
  const today = new Date().toISOString().split('T')[0];
  const row = await getDb().getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(xp_earned), 0) as total FROM sessions
     WHERE completed_at >= ?`,
    [`${today}T00:00:00.000Z`]
  );
  return row?.total ?? 0;
}

export async function getTodayLessons(): Promise<number> {
  const today = new Date().toISOString().split('T')[0];
  const row = await getDb().getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM sessions
     WHERE completed_at >= ? AND lesson_id IS NOT NULL AND lesson_id NOT LIKE 'practice_%'`,
    [`${today}T00:00:00.000Z`]
  );
  return row?.count ?? 0;
}
