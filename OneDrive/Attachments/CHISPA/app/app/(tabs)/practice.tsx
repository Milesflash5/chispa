import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { SafeLayout } from '@/components/layout/SafeLayout';
import { theme } from '@/utils/theme';
import { useUserStore } from '@/stores/userStore';
import { getDueWords } from '@/services/database';
import { ALL_VOCAB } from '@/curriculum/index';

export default function PracticeScreen() {
  const { user } = useUserStore();
  const [dueCount, setDueCount] = useState(0);

  useEffect(() => {
    if (user) {
      getDueWords(user.cefrLevel, 50).then((ids) => setDueCount(ids.length));
    }
  }, [user]);

  return (
    <SafeLayout>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Practice</Text>
          <Text style={styles.subtitle}>Keep your Spanish sharp</Text>
        </View>

        {dueCount > 0 && (
          <View style={styles.reviewCard}>
            <Text style={styles.reviewEmoji}>📚</Text>
            <View style={styles.reviewInfo}>
              <Text style={styles.reviewTitle}>{dueCount} words to review</Text>
              <Text style={styles.reviewSubtitle}>Spaced repetition queue</Text>
            </View>
            <Pressable
              style={styles.reviewButton}
              onPress={() => router.push('/lesson/review_due')}
            >
              <Text style={styles.reviewButtonText}>Review</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.sectionTitle}>Practice Modes</Text>

        <View style={styles.modeGrid}>
          {MODES.map((mode) => (
            <Pressable
              key={mode.id}
              style={[styles.modeCard, { borderTopColor: mode.color }]}
              onPress={() => {
                if (mode.comingSoon) return;
                router.push(mode.route as any);
              }}
            >
              <Text style={styles.modeEmoji}>{mode.emoji}</Text>
              <Text style={styles.modeTitle}>{mode.title}</Text>
              <Text style={styles.modeDesc}>{mode.desc}</Text>
              {mode.comingSoon && (
                <View style={styles.comingSoonBadge}>
                  <Text style={styles.comingSoonText}>Soon</Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>

        <View style={{ height: theme.spacing.xxxl }} />
      </ScrollView>
    </SafeLayout>
  );
}

const MODES = [
  {
    id: 'flashcards',
    title: 'Flashcards',
    desc: 'Review vocabulary with spaced repetition',
    emoji: '🃏',
    color: theme.colors.primary,
    route: '/lesson/review_due',
    comingSoon: false,
  },
  {
    id: 'fill_blank',
    title: 'Fill the Gap',
    desc: 'Practice grammar in context',
    emoji: '✏️',
    color: theme.colors.levelB1,
    route: '/lesson/practice_fill',
    comingSoon: false,
  },
  {
    id: 'sentence_writing',
    title: 'Sentence Writing',
    desc: 'Translate English sentences to Spanish',
    emoji: '📝',
    color: theme.colors.levelA2,
    route: '/lesson/practice_writing',
    comingSoon: false,
  },
  {
    id: 'listening',
    title: 'Listening',
    desc: 'Test your listening comprehension',
    emoji: '🎧',
    color: theme.colors.levelB2,
    route: '/lesson/practice_listening',
    comingSoon: false,
  },
  {
    id: 'speaking',
    title: 'Speaking',
    desc: 'Practice pronunciation and fluency',
    emoji: '🗣️',
    color: theme.colors.levelC1,
    route: '/lesson/practice_speaking',
    comingSoon: false,
  },
  {
    id: 'conversation',
    title: 'Conversation',
    desc: 'Chat with an AI partner',
    emoji: '💬',
    color: theme.colors.levelC2,
    route: '/lesson/practice_conversation',
    comingSoon: false,
  },
];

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

  reviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    borderWidth: 1.5,
    borderColor: theme.colors.primaryLight,
    gap: theme.spacing.md,
    ...theme.shadows.sm,
  },
  reviewEmoji: { fontSize: 32 },
  reviewInfo: { flex: 1 },
  reviewTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  reviewSubtitle: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  reviewButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.primaryDark,
  },
  reviewButtonText: {
    color: theme.colors.textInverse,
    fontWeight: theme.typography.weights.bold,
    fontSize: theme.typography.sizes.sm,
  },

  sectionTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },

  modeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  modeCard: {
    width: '47%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderTopWidth: 3,
    gap: 6,
    ...theme.shadows.sm,
  },
  modeEmoji: { fontSize: 32 },
  modeTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  modeDesc: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textSecondary,
    lineHeight: 16,
  },
  comingSoonBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.borderLight,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 4,
  },
  comingSoonText: {
    fontSize: 10,
    color: theme.colors.textMuted,
    fontWeight: theme.typography.weights.semibold,
  },
});
