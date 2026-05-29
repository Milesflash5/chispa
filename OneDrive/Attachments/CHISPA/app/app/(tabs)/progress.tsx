import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeLayout } from '@/components/layout/SafeLayout';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { theme, CEFR_COLORS, CEFR_DESCRIPTIONS, CEFR_ORDER } from '@/utils/theme';
import { useUserStore } from '@/stores/userStore';
import { useProgressStore } from '@/stores/progressStore';
import { getRecentSessions } from '@/services/database';
import { SessionRecord } from '@/types';
import { levelProgress, xpInLevel, LEVEL_XP_THRESHOLDS, formatXP } from '@/utils/xp';

export default function ProgressScreen() {
  const { user } = useUserStore();
  const { weeklyXP, todayXP, todayMinutes, todayLessons, loadProgress } = useProgressStore();
  const [sessions, setSessions] = useState<SessionRecord[]>([]);

  useEffect(() => {
    loadProgress();
    getRecentSessions(10).then(setSessions);
  }, []);

  if (!user) return null;

  const level = user.cefrLevel;
  const lp = levelProgress(user.xp, level);
  const xpEarned = xpInLevel(user.xp, level);
  const xpNeeded = LEVEL_XP_THRESHOLDS[level];

  const dailyGoalMinutes = user.dailyTimeGoalMinutes ?? 20;
  const minuteProgress = Math.min(1, todayMinutes / dailyGoalMinutes);
  const goalDone = todayMinutes >= dailyGoalMinutes;

  return (
    <SafeLayout>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Progress</Text>
          <Text style={styles.subtitle}>Your learning journey</Text>
        </View>

        {/* Daily Goal Card */}
        <View style={styles.sectionPad}>
          <View style={[styles.goalCard, goalDone && styles.goalCardDone]}>
            <View style={styles.goalHeader}>
              <Text style={styles.goalTitle}>{goalDone ? '✅ Daily Goal Complete!' : '🎯 Today\'s Goal'}</Text>
              <Text style={styles.goalSub}>{user.weeklyGoalDays ?? 5} days/week target</Text>
            </View>
            <View style={styles.goalStats}>
              <View style={styles.goalStat}>
                <Text style={[styles.goalStatValue, goalDone && styles.goalStatValueDone]}>
                  {todayMinutes}
                  <Text style={styles.goalStatDenom}>/{dailyGoalMinutes} min</Text>
                </Text>
                <Text style={styles.goalStatLabel}>Study time</Text>
              </View>
              <View style={styles.goalDivider} />
              <View style={styles.goalStat}>
                <Text style={[styles.goalStatValue, todayLessons > 0 && styles.goalStatValueDone]}>
                  {todayLessons}
                </Text>
                <Text style={styles.goalStatLabel}>Lessons done</Text>
              </View>
              <View style={styles.goalDivider} />
              <View style={styles.goalStat}>
                <Text style={styles.goalStatValue}>{formatXP(todayXP)}</Text>
                <Text style={styles.goalStatLabel}>XP earned</Text>
              </View>
            </View>
            <ProgressBar
              progress={minuteProgress}
              color={goalDone ? theme.colors.success : theme.colors.primary}
              height={10}
            />
          </View>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard label="Total XP" value={formatXP(user.xp)} emoji="⭐" />
          <StatCard label="Streak" value={`${user.streakDays}d`} emoji="🔥" />
          <StatCard label="This Week" value={formatXP(weeklyXP)} emoji="📅" />
        </View>

        {/* Level progress */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Level Progress</Text>
          <View style={styles.levelCard}>
            <View style={styles.levelRow}>
              <View style={[styles.levelBadge, { backgroundColor: CEFR_COLORS[level] }]}>
                <Text style={styles.levelBadgeText}>{level}</Text>
              </View>
              <View style={styles.levelInfo}>
                <Text style={styles.levelName}>{CEFR_DESCRIPTIONS[level]}</Text>
                <Text style={styles.levelXP}>
                  {formatXP(xpEarned)} / {formatXP(xpNeeded)} XP
                </Text>
              </View>
            </View>
            <ProgressBar
              progress={lp}
              color={CEFR_COLORS[level]}
              height={12}
            />
          </View>
        </View>

        {/* CEFR roadmap */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Roadmap</Text>
          <View style={styles.roadmap}>
            {CEFR_ORDER.map((l, i) => {
              const isCurrentOrPast = CEFR_ORDER.indexOf(l) <= CEFR_ORDER.indexOf(level);
              const isCurrent = l === level;
              return (
                <View key={l} style={styles.roadmapItem}>
                  <View style={[
                    styles.roadmapDot,
                    { backgroundColor: isCurrentOrPast ? CEFR_COLORS[l] : theme.colors.borderLight },
                    isCurrent && styles.roadmapDotCurrent,
                  ]}>
                    <Text style={styles.roadmapDotText}>{l}</Text>
                  </View>
                  {i < CEFR_ORDER.length - 1 && (
                    <View style={[
                      styles.roadmapLine,
                      { backgroundColor: isCurrentOrPast ? CEFR_COLORS[l] : theme.colors.borderLight },
                    ]} />
                  )}
                </View>
              );
            })}
          </View>
          <View style={styles.roadmapLabels}>
            {CEFR_ORDER.map((l) => (
              <Text key={l} style={[
                styles.roadmapLabel,
                l === level && styles.roadmapLabelActive,
              ]}>{CEFR_DESCRIPTIONS[l]}</Text>
            ))}
          </View>
        </View>

        {/* Recent activity */}
        {sessions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <View style={styles.sessionList}>
              {sessions.slice(0, 5).map((s) => (
                <View key={s.id} style={styles.sessionRow}>
                  <Text style={styles.sessionType}>
                    {SESSION_EMOJIS[s.sessionType] ?? '📖'} {s.sessionType.replace('_', ' ')}
                  </Text>
                  <View style={styles.sessionStats}>
                    <Text style={styles.sessionScore}>
                      {s.score}/{s.total}
                    </Text>
                    <Text style={styles.sessionXP}>+{s.xpEarned} XP</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={{ height: theme.spacing.xxxl }} />
      </ScrollView>
    </SafeLayout>
  );
}

function StatCard({
  label,
  value,
  emoji,
}: {
  label: string;
  value: string;
  emoji: string;
}) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const SESSION_EMOJIS: Record<string, string> = {
  flashcard: '🃏',
  fill_blank: '✏️',
  sentence_writing: '📝',
  listening: '🎧',
  speaking_words: '🗣️',
  speaking_sentences: '💬',
  conversation: '🤝',
};

const styles = StyleSheet.create({
  header: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  title: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },

  sectionPad: {
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  goalCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderWidth: 1.5,
    borderColor: theme.colors.primaryLight,
    ...theme.shadows.sm,
  },
  goalCardDone: {
    borderColor: theme.colors.success,
    backgroundColor: theme.colors.successLight,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  goalTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.text,
  },
  goalSub: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textMuted,
  },
  goalStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  goalStat: {
    alignItems: 'center',
    gap: 2,
  },
  goalStatValue: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.text,
  },
  goalStatValueDone: {
    color: theme.colors.success,
  },
  goalStatDenom: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.textSecondary,
  },
  goalStatLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textMuted,
    fontWeight: theme.typography.weights.medium,
  },
  goalDivider: {
    width: 1,
    height: 36,
    backgroundColor: theme.colors.borderLight,
  },

  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.xs,
  },
  statEmoji: { fontSize: 24 },
  statValue: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.text,
  },
  statLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textMuted,
    fontWeight: theme.typography.weights.medium,
  },

  section: {
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },

  levelCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  levelBadge: {
    width: 52,
    height: 52,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelBadgeText: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.text,
  },
  levelInfo: { flex: 1 },
  levelName: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  levelXP: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },

  roadmap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
  },
  roadmapItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  roadmapDot: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.xs,
  },
  roadmapDotCurrent: {
    borderWidth: 3,
    borderColor: theme.colors.text,
  },
  roadmapDotText: {
    fontSize: 10,
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.text,
  },
  roadmapLine: {
    flex: 1,
    height: 3,
    borderRadius: 2,
  },
  roadmapLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.xs,
    marginTop: theme.spacing.sm,
  },
  roadmapLabel: {
    fontSize: 9,
    color: theme.colors.textMuted,
    textAlign: 'center',
    width: 50,
  },
  roadmapLabelActive: {
    color: theme.colors.primary,
    fontWeight: theme.typography.weights.bold,
  },

  sessionList: { gap: theme.spacing.sm },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sessionType: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text,
    textTransform: 'capitalize',
  },
  sessionStats: { flexDirection: 'row', gap: theme.spacing.md, alignItems: 'center' },
  sessionScore: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
  },
  sessionXP: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.accentDark,
  },
});
