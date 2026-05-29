import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { SafeLayout } from '@/components/layout/SafeLayout';
import { theme, CEFR_COLORS, CEFR_DESCRIPTIONS } from '@/utils/theme';
import { setPlacementResult } from '@/services/database';
import { CEFRLevel } from '@/types';

const CEFR_EMOJI: Record<CEFRLevel, string> = {
  A1: '🌱',
  A2: '🌿',
  B1: '🌳',
  B2: '🌲',
  C1: '🔥',
  C2: '💎',
};

export default function PlacementResultScreen() {
  const params = useLocalSearchParams<{
    cefrLevel: string;
    explanation: string;
    strengths: string;
    focusAreas: string;
  }>();

  const level = (params.cefrLevel ?? 'A1') as CEFRLevel;
  const explanation = params.explanation ?? '';
  const strengths: string[] = JSON.parse(params.strengths ?? '[]');
  const focusAreas: string[] = JSON.parse(params.focusAreas ?? '[]');

  const [saving, setSaving] = useState(false);

  const handleStart = async () => {
    if (saving) return;
    setSaving(true);
    await setPlacementResult(level);
    router.replace('/(tabs)/learn');
  };

  const levelColor = CEFR_COLORS[level];

  return (
    <SafeLayout scrollable edges={['top', 'left', 'right', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <Animated.View entering={FadeIn.duration(600)} style={styles.hero}>
          <Animated.Text entering={ZoomIn.delay(200).duration(500)} style={styles.emoji}>
            {CEFR_EMOJI[level]}
          </Animated.Text>
          <Text style={styles.resultLabel}>Your level</Text>
          <View style={[styles.levelBadge, { backgroundColor: levelColor }]}>
            <Text style={styles.levelCode}>{level}</Text>
            <Text style={styles.levelName}>{CEFR_DESCRIPTIONS[level]}</Text>
          </View>
        </Animated.View>

        {/* Explanation */}
        <Animated.View entering={FadeInDown.delay(400).duration(500)} style={styles.card}>
          <Text style={styles.cardTitle}>What this means</Text>
          <Text style={styles.cardText}>{explanation}</Text>
        </Animated.View>

        {/* Strengths */}
        {strengths.length > 0 && (
          <Animated.View
            entering={FadeInDown.delay(600).duration(500)}
            style={[styles.card, styles.greenCard]}
          >
            <Text style={styles.cardTitle}>✓ Your strengths</Text>
            {strengths.map((s, i) => (
              <View key={i} style={styles.listItem}>
                <Text style={styles.listDot}>•</Text>
                <Text style={styles.listText}>{s}</Text>
              </View>
            ))}
          </Animated.View>
        )}

        {/* Focus areas */}
        {focusAreas.length > 0 && (
          <Animated.View
            entering={FadeInDown.delay(800).duration(500)}
            style={[styles.card, styles.orangeCard]}
          >
            <Text style={styles.cardTitle}>🎯 What we'll work on</Text>
            {focusAreas.map((f, i) => (
              <View key={i} style={styles.listItem}>
                <Text style={styles.listDot}>•</Text>
                <Text style={styles.listText}>{f}</Text>
              </View>
            ))}
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.delay(1000).duration(500)} style={styles.footer}>
          <Text style={styles.footerText}>
            You can retake the placement test anytime from your profile.
          </Text>
          <Pressable
            style={[styles.ctaButton, { backgroundColor: theme.colors.primary }]}
            onPress={handleStart}
            disabled={saving}
          >
            <Text style={styles.ctaText}>
              {saving ? 'Setting up...' : `Start Learning at ${level} →`}
            </Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </SafeLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
    paddingBottom: theme.spacing.xxxl,
  },

  hero: {
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.xl,
  },
  emoji: { fontSize: 80 },
  resultLabel: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
    fontWeight: theme.typography.weights.semibold,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
    ...theme.shadows.md,
  },
  levelCode: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.text,
  },
  levelName: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text,
  },

  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  greenCard: {
    backgroundColor: theme.colors.successLight,
    borderColor: theme.colors.success,
  },
  orangeCard: {
    backgroundColor: theme.colors.primaryFaint,
    borderColor: theme.colors.primaryLight,
  },
  cardTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  cardText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    lineHeight: 24,
  },

  listItem: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    alignItems: 'flex-start',
  },
  listDot: {
    color: theme.colors.primary,
    fontSize: 18,
    lineHeight: 22,
  },
  listText: {
    flex: 1,
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text,
    lineHeight: 22,
  },

  footer: {
    gap: theme.spacing.lg,
    paddingTop: theme.spacing.md,
  },
  footerText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
  ctaButton: {
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.primaryDark,
    ...theme.shadows.md,
  },
  ctaText: {
    color: theme.colors.textInverse,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.extrabold,
  },
});
