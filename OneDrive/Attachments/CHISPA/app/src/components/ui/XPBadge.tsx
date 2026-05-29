import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { theme } from '@/utils/theme';

interface XPBadgeProps {
  amount: number;
  /** When true, plays a pop-in animation */
  animate?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function XPBadge({ amount, animate = false, size = 'md' }: XPBadgeProps) {
  const scale = useSharedValue(animate ? 0 : 1);
  const opacity = useSharedValue(animate ? 0 : 1);

  useEffect(() => {
    if (animate) {
      scale.value = withSequence(
        withSpring(1.3, theme.animation.springBouncy),
        withSpring(1, theme.animation.spring)
      );
      opacity.value = withTiming(1, { duration: 200 });
    }
  }, [animate]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.badge, styles[size], animStyle]}>
      <Text style={styles.star}>⭐</Text>
      <Text style={[styles.text, styles[`text_${size}`]]}>+{amount} XP</Text>
    </Animated.View>
  );
}

// Floating XP indicator that rises and fades
interface FloatingXPProps {
  amount: number;
  visible: boolean;
}

export function FloatingXP({ amount, visible }: FloatingXPProps) {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      translateY.value = 0;
      opacity.value = 1;
      translateY.value = withTiming(-60, { duration: 900 });
      opacity.value = withSequence(
        withTiming(1, { duration: 100 }),
        withTiming(1, { duration: 500 }),
        withTiming(0, { duration: 300 })
      );
    }
  }, [visible]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.floating, animStyle]} pointerEvents="none">
      <Text style={styles.floatingText}>+{amount} XP</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.accentDark,
    borderRadius: theme.borderRadius.full,
    gap: 4,
  },
  sm: { paddingHorizontal: 8, paddingVertical: 3 },
  md: { paddingHorizontal: 12, paddingVertical: 5 },
  lg: { paddingHorizontal: 16, paddingVertical: 8 },

  star: { fontSize: 12 },

  text: {
    color: theme.colors.textInverse,
    fontWeight: theme.typography.weights.bold,
  },
  text_sm: { fontSize: 11 },
  text_md: { fontSize: 13 },
  text_lg: { fontSize: 15 },

  floating: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: theme.colors.accentDark,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.full,
    ...theme.shadows.md,
  },
  floatingText: {
    color: theme.colors.textInverse,
    fontWeight: theme.typography.weights.extrabold,
    fontSize: 16,
  },
});
