import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeLayout } from '@/components/layout/SafeLayout';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { theme, CEFR_COLORS, CEFR_DESCRIPTIONS } from '@/utils/theme';
import { useUserStore } from '@/stores/userStore';
import { useProgressStore } from '@/stores/progressStore';
import { getUnitsForLevel } from '@/curriculum/index';
import { Unit, Lesson } from '@/types';
import { levelProgress, xpInLevel, LEVEL_XP_THRESHOLDS, formatXP } from '@/utils/xp';

export default function LearnScreen() {
  const { user, loadUser } = useUserStore();
  const progressStore = useProgressStore();
  const { unitProgress, lessonProgress, loadProgress } = progressStore;
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadUser();
    loadProgress();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadUser(), loadProgress()]);
    setRefreshing(false);
  };

  if (!user) {
    return (
      <SafeLayout>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeLayout>
    );
  }

  const level = user.cefrLevel;
  const units = getUnitsForLevel(level);
  const lp = levelProgress(user.xp, level);
  const xpEarned = xpInLevel(user.xp, level);
  const xpNeeded = LEVEL_XP_THRESHOLDS[level];
  const levelColor = CEFR_COLORS[level];

  return (
    <SafeLayout>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>¡Hola, {user.name}! 👋</Text>
            <Text style={styles.subGreeting}>Ready to spark your Spanish?</Text>
          </View>
          <View style={styles.streakBadge}>
            <Text style={styles.streakEmoji}>🔥</Text>
            <Text style={styles.streakText}>{user.streakDays}</Text>
          </View>
        </View>

        {/* Level progress card */}
        <View style={styles.levelCard}>
          <View style={styles.levelCardHeader}>
            <View style={[styles.levelPill, { backgroundColor: levelColor }]}>
              <Text style={styles.levelPillText}>{level}</Text>
            </View>
            <Text style={styles.levelDesc}>{CEFR_DESCRIPTIONS[level]}</Text>
            <Text style={styles.xpText}>
              {formatXP(xpEarned)} / {formatXP(xpNeeded)} XP
            </Text>
          </View>
          <ProgressBar progress={lp} color={theme.colors.primary} height={12} />
        </View>

        {/* Level test available card */}
        {user.levelTestUnlocked && (
          <Pressable style={styles.levelTestCard} onPress={() => router.push('/level-test')}>
            <Text style={styles.levelTestEmoji}>🏆</Text>
            <View style={styles.levelTestInfo}>
              <Text style={styles.levelTestTitle}>Level Test Available!</Text>
              <Text style={styles.levelTestSub}>
                You've completed all {level} lessons. Prove you're ready for {nextCefr(level)}.
              </Text>
            </View>
            <Text style={styles.levelTestArrow}>›</Text>
          </Pressable>
        )}

        {/* Daily goal */}
        <View style={styles.dailyGoal}>
          <Text style={styles.sectionTitle}>Today's Goal</Text>
          <View style={styles.goalBar}>
            <ProgressBar
              progress={Math.min(1, (progressStore.todayMinutes ?? 0) / Math.max(1, user.dailyTimeGoalMinutes ?? 20))}
              color={theme.colors.accent}
              trackColor={theme.colors.borderLight}
              height={8}
            />
            <Text style={styles.goalText}>
              {progressStore.todayMinutes ?? 0} / {user.dailyTimeGoalMinutes ?? 20} min today
            </Text>
          </View>
        </View>

        {/* Unit map */}
        <Text style={[styles.sectionTitle, { paddingHorizontal: theme.spacing.lg }]}>
          Your Path
        </Text>

        <View style={styles.unitList}>
          {units.map((unit, unitIdx) => {
            const up = unitProgress[unit.id];
            const isLocked = up === undefined ? unitIdx > 0 : up.locked;
            const isComplete = up?.completed ?? false;

            return (
              <Animated.View
                key={unit.id}
                entering={FadeInDown.delay(unitIdx * 80).duration(400)}
              >
                <UnitCard
                  unit={unit}
                  isLocked={isLocked}
                  isComplete={isComplete}
                  lessonProgress={lessonProgress}
                />
              </Animated.View>
            );
          })}
        </View>

        <View style={{ height: theme.spacing.xxxl }} />
      </ScrollView>
    </SafeLayout>
  );
}

function nextCefr(level: string): string {
  const seq = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const idx = seq.indexOf(level);
  return idx >= 0 && idx < seq.length - 1 ? seq[idx + 1] : level;
}

function UnitCard({
  unit,
  isLocked,
  isComplete,
  lessonProgress,
}: {
  unit: Unit;
  isLocked: boolean;
  isComplete: boolean;
  lessonProgress: Record<string, { completed: boolean }>;
}) {
  const completedLessons = unit.lessons.filter(
    (l) => lessonProgress[l.id]?.completed
  ).length;
  const totalLessons = unit.lessons.length;
  const progress = totalLessons > 0 ? completedLessons / totalLessons : 0;

  return (
    <View style={[styles.unitCard, isLocked && styles.unitCardLocked]}>
      {/* Unit header */}
      <View style={styles.unitHeader}>
        <View style={[styles.unitIcon, { backgroundColor: isLocked ? theme.colors.borderLight : unit.color }]}>
          <Text style={styles.unitIconEmoji}>{isLocked ? '🔒' : unit.icon}</Text>
        </View>
        <View style={styles.unitInfo}>
          <View style={styles.unitTitleRow}>
            <Text style={[styles.unitTitle, isLocked && styles.unitTitleLocked]}>
              {unit.title}
            </Text>
            {isComplete && <Text style={styles.completeBadge}>✓ Done</Text>}
          </View>
          <Text style={[styles.unitTitleEs, isLocked && styles.unitTitleLocked]}>
            {unit.titleEs}
          </Text>
          {!isLocked && (
            <Text style={styles.unitProgress}>
              {completedLessons}/{totalLessons} lessons
            </Text>
          )}
        </View>
      </View>

      {!isLocked && (
        <>
          <ProgressBar
            progress={progress}
            color={unit.color}
            trackColor={theme.colors.borderLight}
            height={6}
          />

          {/* Lessons */}
          <View style={styles.lessons}>
            {unit.lessons.map((lesson) => (
              <LessonRow
                key={lesson.id}
                lesson={lesson}
                completed={lessonProgress[lesson.id]?.completed ?? false}
                unitColor={unit.color}
              />
            ))}
          </View>
        </>
      )}

      {isLocked && (
        <Text style={styles.lockedHint}>Complete previous unit to unlock</Text>
      )}
    </View>
  );
}

function LessonRow({
  lesson,
  completed,
  unitColor,
}: {
  lesson: Lesson;
  completed: boolean;
  unitColor: string;
}) {
  const TYPE_ICONS: Record<string, string> = {
    flashcard: '🃏',
    fill_blank: '✏️',
    sentence_writing: '📝',
    listening: '🎧',
    speaking_words: '🗣️',
    speaking_sentences: '💬',
    conversation: '🤝',
  };

  const handlePress = () => {
    router.push(`/lesson/${lesson.id}`);
  };

  return (
    <Pressable
      style={[styles.lessonRow, completed && styles.lessonRowComplete]}
      onPress={handlePress}
    >
      <View style={[styles.lessonIcon, { backgroundColor: completed ? unitColor : theme.colors.borderLight }]}>
        <Text style={styles.lessonIconEmoji}>
          {completed ? '✓' : TYPE_ICONS[lesson.type] ?? '📖'}
        </Text>
      </View>
      <View style={styles.lessonInfo}>
        <Text style={styles.lessonTitle}>{lesson.title}</Text>
        <Text style={styles.lessonMeta}>
          {lesson.exercises.length} exercises · +{lesson.xpReward} XP
        </Text>
      </View>
      <Text style={styles.lessonArrow}>{completed ? '↺' : '›'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  greeting: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.text,
  },
  subGreeting: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
    borderWidth: 1,
    borderColor: theme.colors.primaryLight,
  },
  streakEmoji: { fontSize: 18 },
  streakText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.primary,
  },

  levelCard: {
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  levelCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  levelPill: {
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  levelPillText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.text,
  },
  levelDesc: {
    flex: 1,
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.weights.medium,
  },
  xpText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
    fontWeight: theme.typography.weights.semibold,
  },

  levelTestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    backgroundColor: '#FFF7ED',
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    borderWidth: 2,
    borderColor: '#F59E0B',
    gap: theme.spacing.md,
    ...theme.shadows.sm,
  },
  levelTestEmoji: { fontSize: 32 },
  levelTestInfo: { flex: 1 },
  levelTestTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.extrabold,
    color: '#92400E',
  },
  levelTestSub: {
    fontSize: theme.typography.sizes.xs,
    color: '#B45309',
    lineHeight: 16,
    marginTop: 2,
  },
  levelTestArrow: { fontSize: 24, color: '#F59E0B', fontWeight: theme.typography.weights.bold },

  dailyGoal: {
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  goalBar: { gap: 6 },
  goalText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
    textAlign: 'right',
  },

  unitList: {
    padding: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
    gap: theme.spacing.md,
  },

  unitCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  unitCardLocked: {
    opacity: 0.7,
    backgroundColor: theme.colors.surfaceAlt,
  },
  unitHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
  },
  unitIcon: {
    width: 52,
    height: 52,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitIconEmoji: { fontSize: 26 },
  unitInfo: { flex: 1, gap: 3 },
  unitTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  unitTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  unitTitleLocked: { color: theme.colors.textMuted },
  unitTitleEs: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  unitProgress: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  completeBadge: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.successDark,
    fontWeight: theme.typography.weights.bold,
    backgroundColor: theme.colors.successLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
  },
  lockedHint: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
    fontStyle: 'italic',
    textAlign: 'center',
  },

  lessons: { gap: theme.spacing.sm },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  lessonRowComplete: {
    backgroundColor: theme.colors.successLight,
    borderColor: '#A7F3D0',
  },
  lessonIcon: {
    width: 36,
    height: 36,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonIconEmoji: { fontSize: 18 },
  lessonInfo: { flex: 1 },
  lessonTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text,
  },
  lessonMeta: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  lessonArrow: {
    fontSize: 20,
    color: theme.colors.textMuted,
    fontWeight: theme.typography.weights.bold,
  },
});
