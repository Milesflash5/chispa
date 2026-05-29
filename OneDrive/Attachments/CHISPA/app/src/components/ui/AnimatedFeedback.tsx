import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { theme } from '@/utils/theme';
import { FloatingXP } from './XPBadge';

interface AnimatedFeedbackProps {
  visible: boolean;
  correct: boolean;
  xpEarned: number;
  correctAnswer?: string;
  explanation?: string;
  onContinue: () => void;
}

export function AnimatedFeedback({
  visible,
  correct,
  xpEarned,
  correctAnswer,
  explanation,
  onContinue,
}: AnimatedFeedbackProps) {
  const translateY = useSharedValue(100);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, theme.animation.spring);
      opacity.value = withTiming(1, { duration: theme.animation.fast });
    } else {
      translateY.value = withSpring(100, theme.animation.spring);
      opacity.value = withTiming(0, { duration: theme.animation.fast });
    }
  }, [visible]);

  const panelStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  if (!visible) return null;

  const bg = correct ? theme.colors.successLight : theme.colors.errorLight;
  const borderColor = correct ? theme.colors.success : theme.colors.error;
  const icon = correct ? '🎉' : '💪';
  const headline = correct ? 'Correct!' : 'Not quite!';
  const headlineColor = correct ? theme.colors.successDark : theme.colors.errorDark;

  return (
    <Animated.View style={[styles.panel, { backgroundColor: bg, borderTopColor: borderColor }, panelStyle]}>
      {correct && <FloatingXP amount={xpEarned} visible={visible} />}

      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={styles.icon}>{icon}</Text>
          <Text style={[styles.headline, { color: headlineColor }]}>{headline}</Text>
        </View>

        {!correct && correctAnswer && (
          <View style={styles.correctionBox}>
            <Text style={styles.correctionLabel}>Correct answer</Text>
            <Text style={styles.correctionText}>{correctAnswer}</Text>
          </View>
        )}

        {explanation ? (
          <Text style={styles.explanation}>{explanation}</Text>
        ) : null}

        <Animated.View style={styles.continueButton}>
          <View
            style={[
              styles.continueInner,
              { backgroundColor: correct ? theme.colors.success : theme.colors.error },
            ]}
          >
            <Text
              style={styles.continueText}
              onPress={onContinue}
            >
              Continue →
            </Text>
          </View>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 3,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    paddingBottom: theme.spacing.xxl,
    ...theme.shadows.lg,
  },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  icon: { fontSize: 28 },
  headline: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.extrabold,
  },
  correctionBox: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    gap: 4,
  },
  correctionLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textMuted,
    fontWeight: theme.typography.weights.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  correctionText: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  explanation: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.sizes.base * theme.typography.lineHeights.normal,
  },
  continueButton: {
    marginTop: theme.spacing.sm,
  },
  continueInner: {
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'rgba(0,0,0,0.2)',
  },
  continueText: {
    color: theme.colors.textInverse,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
  },
});
