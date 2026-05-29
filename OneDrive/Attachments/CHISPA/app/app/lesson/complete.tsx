import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated as RNAnimated } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { SafeLayout } from '@/components/layout/SafeLayout';
import { theme } from '@/utils/theme';
import { getLesson } from '@/curriculum/index';

export default function LessonCompleteScreen() {
  const params = useLocalSearchParams<{
    lessonId: string;
    score: string;
    total: string;
    xpEarned: string;
    perfect: string;
  }>();

  const score = parseInt(params.score ?? '0', 10);
  const total = parseInt(params.total ?? '1', 10);
  const xpEarned = parseInt(params.xpEarned ?? '0', 10);
  const perfect = params.perfect === '1';
  const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

  const lesson = params.lessonId ? getLesson(params.lessonId) : null;

  useEffect(() => {
    Haptics.notificationAsync(
      perfect
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Success
    );
  }, []);

  const emoji = perfect ? '🏆' : accuracy >= 80 ? '🌟' : accuracy >= 60 ? '✅' : '💪';
  const headline = perfect
    ? 'Perfect!'
    : accuracy >= 80
    ? 'Excellent!'
    : accuracy >= 60
    ? 'Good job!'
    : 'Keep going!';

  const subline = perfect
    ? "Flawless! You nailed every answer."
    : accuracy >= 80
    ? "You're making great progress."
    : accuracy >= 60
    ? "Solid work. Review the ones you missed."
    : "Every attempt makes you better. Try again!";

  return (
    <SafeLayout edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.container}>
        {/* Hero */}
        <Animated.View entering={FadeIn.duration(600)} style={styles.hero}>
          <Animated.Text entering={ZoomIn.delay(200).duration(500)} style={styles.emoji}>
            {emoji}
          </Animated.Text>
          <Text style={styles.headline}>{headline}</Text>
          <Text style={styles.subline}>{subline}</Text>
        </Animated.View>

        {/* Stats */}
        <Animated.View
          entering={FadeInDown.delay(400).duration(500)}
          style={styles.statsCard}
        >
          <StatRow label="Score" value={`${score}/${total}`} color={theme.colors.primary} />
          <View style={styles.statDivider} />
          <StatRow label="Accuracy" value={`${accuracy}%`} color={
            accuracy >= 80 ? theme.colors.success : theme.colors.warning
          } />
          <View style={styles.statDivider} />
          <StatRow label="XP Earned" value={`+${xpEarned} ⭐`} color={theme.colors.accentDark} />
          {perfect && (
            <>
              <View style={styles.statDivider} />
              <StatRow label="Perfect Bonus" value="+50 ⭐" color={theme.colors.xpGold} />
            </>
          )}
        </Animated.View>

        {/* Lesson info */}
        {lesson && (
          <Animated.View entering={FadeInDown.delay(600).duration(500)} style={styles.lessonInfo}>
            <Text style={styles.lessonInfoText}>
              Completed: <Text style={styles.lessonInfoBold}>{lesson.title}</Text>
            </Text>
          </Animated.View>
        )}

        {/* Actions */}
        <Animated.View
          entering={FadeInDown.delay(800).duration(500)}
          style={styles.actions}
        >
          {accuracy < 100 && params.lessonId !== 'review_due' && (
            <Pressable
              style={[styles.button, styles.secondaryButton]}
              onPress={() => router.replace(`/lesson/${params.lessonId}`)}
            >
              <Text style={styles.secondaryButtonText}>Try Again</Text>
            </Pressable>
          )}
          <Pressable
            style={[styles.button, styles.primaryButton]}
            onPress={() => router.replace('/(tabs)/learn')}
          >
            <Text style={styles.primaryButtonText}>Continue Learning →</Text>
          </Pressable>
        </Animated.View>
      </View>
    </SafeLayout>
  );
}

function StatRow({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.lg,
    justifyContent: 'center',
    gap: theme.spacing.xl,
  },

  hero: {
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  emoji: { fontSize: 96 },
  headline: {
    fontSize: theme.typography.sizes.xxxl,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.text,
    textAlign: 'center',
  },
  subline: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 280,
  },

  statsCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.md,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
  },
  statLabel: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.weights.medium,
  },
  statValue: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.extrabold,
  },
  statDivider: {
    height: 1,
    backgroundColor: theme.colors.borderLight,
  },

  lessonInfo: { alignItems: 'center' },
  lessonInfoText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
  },
  lessonInfoBold: {
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },

  actions: {
    gap: theme.spacing.md,
  },
  button: {
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: theme.colors.primary,
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.primaryDark,
    ...theme.shadows.md,
  },
  primaryButtonText: {
    color: theme.colors.textInverse,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.extrabold,
  },
  secondaryButton: {
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.border,
  },
  secondaryButtonText: {
    color: theme.colors.text,
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.semibold,
  },
});
