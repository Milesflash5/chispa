import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { SafeLayout } from '@/components/layout/SafeLayout';
import { theme } from '@/utils/theme';
import { useUserStore } from '@/stores/userStore';

const DAILY_OPTIONS = [
  { label: '10 min', value: 10, desc: 'Quick daily habit' },
  { label: '20 min', value: 20, desc: 'Solid foundation' },
  { label: '30 min', value: 30, desc: 'Serious learner' },
  { label: '45 min', value: 45, desc: 'Fast progress' },
  { label: '60 min', value: 60, desc: 'Full immersion' },
];

const WEEKLY_OPTIONS = [
  { label: '3 days', value: 3, desc: 'Light schedule' },
  { label: '4 days', value: 4, desc: 'Consistent pace' },
  { label: '5 days', value: 5, desc: 'Strong habit' },
  { label: '7 days', value: 7, desc: 'Daily dedication' },
];

export default function OnboardingScreen() {
  const { setOnboardingResult } = useUserStore();
  const [name, setName] = useState('');
  const [dailyGoal, setDailyGoal] = useState(20);
  const [weeklyGoal, setWeeklyGoal] = useState(5);
  const [saving, setSaving] = useState(false);

  const handleContinue = async () => {
    if (!name.trim()) return;
    setSaving(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await setOnboardingResult(name.trim(), dailyGoal, weeklyGoal);
    router.replace('/placement');
  };

  return (
    <SafeLayout>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View entering={FadeIn.duration(600)} style={styles.header}>
            <Text style={styles.flame}>🌶️</Text>
            <Text style={styles.title}>Welcome to Chispa!</Text>
            <Text style={styles.subtitle}>Let's set up your learning profile</Text>
          </Animated.View>

          {/* Name */}
          <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.section}>
            <Text style={styles.sectionLabel}>What's your name?</Text>
            <TextInput
              style={styles.nameInput}
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              placeholderTextColor={theme.colors.textMuted}
              maxLength={30}
              autoFocus
              returnKeyType="next"
            />
          </Animated.View>

          {/* Daily goal */}
          <Animated.View entering={FadeInDown.delay(350).duration(500)} style={styles.section}>
            <Text style={styles.sectionLabel}>Daily practice goal</Text>
            <Text style={styles.sectionHint}>How many minutes can you study each day?</Text>
            <View style={styles.optionGrid}>
              {DAILY_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.value}
                  style={[styles.optionCard, dailyGoal === opt.value && styles.optionCardSelected]}
                  onPress={() => {
                    setDailyGoal(opt.value);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Text style={[styles.optionLabel, dailyGoal === opt.value && styles.optionLabelSelected]}>
                    {opt.label}
                  </Text>
                  <Text style={[styles.optionDesc, dailyGoal === opt.value && styles.optionDescSelected]}>
                    {opt.desc}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Animated.View>

          {/* Weekly goal */}
          <Animated.View entering={FadeInDown.delay(500).duration(500)} style={styles.section}>
            <Text style={styles.sectionLabel}>Weekly goal</Text>
            <Text style={styles.sectionHint}>How many days per week will you practice?</Text>
            <View style={styles.optionRow}>
              {WEEKLY_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.value}
                  style={[styles.weekCard, weeklyGoal === opt.value && styles.weekCardSelected]}
                  onPress={() => {
                    setWeeklyGoal(opt.value);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Text style={[styles.weekLabel, weeklyGoal === opt.value && styles.weekLabelSelected]}>
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Animated.View>

          {/* Summary */}
          {name.trim().length > 0 && (
            <Animated.View entering={FadeIn.duration(400)} style={styles.summary}>
              <Text style={styles.summaryText}>
                {name.trim()}, you'll practice <Text style={styles.summaryBold}>{dailyGoal} min/day</Text>,{' '}
                <Text style={styles.summaryBold}>{weeklyGoal} days/week</Text>. ¡Perfecto!
              </Text>
            </Animated.View>
          )}

          {/* Continue */}
          <Pressable
            style={[styles.continueBtn, (!name.trim() || saving) && styles.continueBtnDisabled]}
            onPress={handleContinue}
            disabled={!name.trim() || saving}
          >
            <Text style={styles.continueBtnText}>
              {saving ? 'Setting up...' : 'Continue to Placement Test'}
            </Text>
          </Pressable>

          <View style={{ height: theme.spacing.xxxl }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeLayout>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    padding: theme.spacing.lg,
    gap: theme.spacing.xl,
  },
  header: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  flame: { fontSize: 64 },
  title: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },

  section: { gap: theme.spacing.md },
  sectionLabel: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  sectionHint: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    marginTop: -theme.spacing.sm,
  },

  nameInput: {
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
  },

  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  optionCard: {
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    gap: 2,
    minWidth: '28%',
  },
  optionCardSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryFaint,
  },
  optionLabel: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  optionLabelSelected: { color: theme.colors.primary },
  optionDesc: {
    fontSize: 10,
    color: theme.colors.textMuted,
  },
  optionDescSelected: { color: theme.colors.primary },

  optionRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  weekCard: {
    flex: 1,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
  },
  weekCardSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryFaint,
  },
  weekLabel: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
    textAlign: 'center',
  },
  weekLabelSelected: { color: theme.colors.primary },

  summary: {
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.primaryLight,
  },
  summaryText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text,
    textAlign: 'center',
    lineHeight: 22,
  },
  summaryBold: {
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.primary,
  },

  continueBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.primaryDark,
    ...theme.shadows.md,
  },
  continueBtnDisabled: {
    backgroundColor: theme.colors.borderLight,
    borderBottomColor: theme.colors.border,
  },
  continueBtnText: {
    color: theme.colors.textInverse,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.extrabold,
  },
});
