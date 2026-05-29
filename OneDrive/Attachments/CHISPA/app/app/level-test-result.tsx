import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { SafeLayout } from '@/components/layout/SafeLayout';
import { theme } from '@/utils/theme';
import { useUserStore } from '@/stores/userStore';
import { CEFRLevel } from '@/types';

const CEFR_SEQUENCE: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const CEFR_NAMES: Record<CEFRLevel, string> = {
  A1: 'Beginner',
  A2: 'Elementary',
  B1: 'Intermediate',
  B2: 'Upper Intermediate',
  C1: 'Advanced',
  C2: 'Mastery',
};

export default function LevelTestResultScreen() {
  const { passed, score, total, level } = useLocalSearchParams<{
    passed: string;
    score: string;
    total: string;
    level: string;
  }>();
  const { user } = useUserStore();
  const hasFiredHaptic = useRef(false);

  const didPass = passed === '1';
  const scoreNum = parseInt(score ?? '0', 10);
  const totalNum = parseInt(total ?? '20', 10);
  const prevLevel = level as CEFRLevel;
  const prevIdx = CEFR_SEQUENCE.indexOf(prevLevel);
  const newLevel: CEFRLevel = didPass && prevIdx >= 0 && prevIdx < CEFR_SEQUENCE.length - 1
    ? CEFR_SEQUENCE[prevIdx + 1]
    : prevLevel;

  useEffect(() => {
    if (!hasFiredHaptic.current) {
      hasFiredHaptic.current = true;
      setTimeout(() => {
        Haptics.notificationAsync(
          didPass ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning
        );
      }, 300);
    }
  }, []);

  const percentage = Math.round((scoreNum / totalNum) * 100);

  if (didPass) {
    return (
      <SafeLayout>
        <ScrollView contentContainerStyle={styles.passContainer} showsVerticalScrollIndicator={false}>
          <Animated.Text entering={ZoomIn.delay(200).duration(600)} style={styles.trophy}>
            🏆
          </Animated.Text>

          <Animated.View entering={FadeInDown.delay(500).duration(500)} style={styles.celebrationCard}>
            <Text style={styles.celebrationTitle}>¡Increíble!</Text>
            <Text style={styles.celebrationSubtitle}>You've passed the level test!</Text>
            <View style={styles.scorePill}>
              <Text style={styles.scorePillText}>{scoreNum}/{totalNum} correct · {percentage}%</Text>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(700).duration(500)} style={styles.levelAdvanceCard}>
            <View style={styles.levelRow}>
              <View style={[styles.levelChip, { backgroundColor: theme.colors.borderLight }]}>
                <Text style={styles.levelChipText}>{prevLevel}</Text>
                <Text style={styles.levelChipSub}>{CEFR_NAMES[prevLevel]}</Text>
              </View>
              <Text style={styles.levelArrow}>→</Text>
              <View style={[styles.levelChip, { backgroundColor: theme.colors.primary }]}>
                <Text style={[styles.levelChipText, { color: '#fff' }]}>{newLevel}</Text>
                <Text style={[styles.levelChipSub, { color: '#fff' }]}>{CEFR_NAMES[newLevel]}</Text>
              </View>
            </View>
            <Text style={styles.levelAdvanceText}>
              You've unlocked {CEFR_NAMES[newLevel]} content! This is a real achievement — {CEFR_NAMES[prevLevel]} to {CEFR_NAMES[newLevel]} shows significant progress.
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(900).duration(500)} style={styles.tipsCard}>
            <Text style={styles.tipsTitle}>What's next?</Text>
            {[
              `New ${newLevel} lessons are now unlocked`,
              'Keep reviewing with spaced repetition',
              'Practice conversation at your new level',
            ].map((tip) => (
              <View key={tip} style={styles.tipRow}>
                <Text style={styles.tipDot}>✦</Text>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </Animated.View>

          <Animated.View entering={FadeIn.delay(1100).duration(400)} style={styles.btnGroup}>
            <Pressable style={styles.primaryBtn} onPress={() => router.replace('/(tabs)/learn')}>
              <Text style={styles.primaryBtnText}>Start {newLevel} Lessons</Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </SafeLayout>
    );
  }

  // Failed
  const pctNeeded = 70;
  const stillNeeds = Math.ceil(totalNum * 0.70) - scoreNum;

  return (
    <SafeLayout>
      <ScrollView contentContainerStyle={styles.failContainer} showsVerticalScrollIndicator={false}>
        <Animated.Text entering={ZoomIn.delay(200).duration(600)} style={styles.failEmoji}>
          💪
        </Animated.Text>

        <Animated.View entering={FadeInDown.delay(400).duration(500)} style={styles.failScoreCard}>
          <Text style={styles.failTitle}>Keep Practicing!</Text>
          <Text style={styles.failSubtitle}>You scored {scoreNum}/{totalNum} ({percentage}%)</Text>
          <Text style={styles.failNote}>You need {pctNeeded}% to advance. You were {stillNeeds} question{stillNeeds === 1 ? '' : 's'} away.</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(600).duration(500)} style={styles.failTipsCard}>
          <Text style={styles.tipsTitle}>How to improve:</Text>
          {[
            'Review flashcards daily — spaced repetition builds lasting memory',
            'Try sentence writing to reinforce grammar patterns',
            'Use listening practice to train your ear',
            'You can retake the level test anytime from the Learn tab',
          ].map((tip) => (
            <View key={tip} style={styles.tipRow}>
              <Text style={[styles.tipDot, { color: theme.colors.primary }]}>✦</Text>
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeIn.delay(800).duration(400)} style={styles.btnGroup}>
          <Pressable style={styles.primaryBtn} onPress={() => router.replace('/(tabs)/learn')}>
            <Text style={styles.primaryBtnText}>Keep Practicing</Text>
          </Pressable>
          <Pressable style={styles.secondaryBtn} onPress={() => router.replace('/level-test')}>
            <Text style={styles.secondaryBtnText}>Retry Test</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </SafeLayout>
  );
}

const styles = StyleSheet.create({
  passContainer: {
    padding: theme.spacing.xl,
    alignItems: 'center',
    gap: theme.spacing.xl,
    paddingBottom: theme.spacing.xxxl,
  },
  failContainer: {
    padding: theme.spacing.xl,
    alignItems: 'center',
    gap: theme.spacing.xl,
    paddingBottom: theme.spacing.xxxl,
  },

  trophy: { fontSize: 88, textAlign: 'center' },
  failEmoji: { fontSize: 88, textAlign: 'center' },

  celebrationCard: {
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.primaryLight,
    gap: theme.spacing.md,
    width: '100%',
    ...theme.shadows.md,
  },
  celebrationTitle: {
    fontSize: theme.typography.sizes.xxxl,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.text,
  },
  celebrationSubtitle: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.weights.medium,
  },
  scorePill: {
    backgroundColor: theme.colors.success,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
  },
  scorePillText: {
    color: '#fff',
    fontWeight: theme.typography.weights.extrabold,
    fontSize: theme.typography.sizes.base,
  },

  levelAdvanceCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.lg,
    width: '100%',
    ...theme.shadows.sm,
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.lg,
  },
  levelChip: {
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    alignItems: 'center',
    gap: 4,
    minWidth: 80,
  },
  levelChipText: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.text,
  },
  levelChipSub: {
    fontSize: 10,
    color: theme.colors.textMuted,
    fontWeight: theme.typography.weights.medium,
    textAlign: 'center',
  },
  levelArrow: { fontSize: 28, color: theme.colors.textMuted },
  levelAdvanceText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },

  tipsCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.md,
    width: '100%',
  },
  failScoreCard: {
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.sm,
    width: '100%',
  },
  failTitle: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.text,
  },
  failSubtitle: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.weights.semibold,
  },
  failNote: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
  failTipsCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.md,
    width: '100%',
  },
  tipsTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
  },
  tipDot: { color: theme.colors.success, fontSize: 14, marginTop: 2 },
  tipText: {
    flex: 1,
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },

  btnGroup: { gap: theme.spacing.md, width: '100%' },
  primaryBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.primaryDark,
    ...theme.shadows.md,
  },
  primaryBtnText: {
    color: theme.colors.textInverse,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.extrabold,
  },
  secondaryBtn: {
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: theme.colors.border,
  },
  secondaryBtnText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.weights.semibold,
  },
});
