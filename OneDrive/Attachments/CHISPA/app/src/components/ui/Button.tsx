import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { theme } from '@/utils/theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'success' | 'error' | 'outline';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  leftIcon?: React.ReactNode;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
  leftIcon,
}: ButtonProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, theme.animation.spring);
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, theme.animation.spring);
  };

  const containerStyle = [
    styles.base,
    styles[variant],
    styles[`size_${size}`],
    fullWidth && styles.fullWidth,
    (disabled || loading) && styles.disabled,
    style,
  ];

  const labelStyle = [
    styles.label,
    styles[`label_${variant}`],
    styles[`labelSize_${size}`],
    textStyle,
  ];

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      style={[containerStyle, animStyle]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? theme.colors.textInverse : theme.colors.primary}
          size="small"
        />
      ) : (
        <>
          {leftIcon}
          <Text style={labelStyle}>{label}</Text>
        </>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.sm,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },

  // Variants
  primary: {
    backgroundColor: theme.colors.primary,
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.primaryDark,
  },
  secondary: {
    backgroundColor: theme.colors.surfaceAlt,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.border,
  },
  ghost: {
    backgroundColor: 'transparent',
    ...theme.shadows.none,
  },
  success: {
    backgroundColor: theme.colors.success,
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.successDark,
  },
  error: {
    backgroundColor: theme.colors.error,
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.errorDark,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: theme.colors.primary,
    ...theme.shadows.none,
  },

  // Sizes
  size_sm: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    minHeight: 40,
  },
  size_md: {
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    minHeight: 52,
  },
  size_lg: {
    paddingHorizontal: theme.spacing.xxl,
    paddingVertical: theme.spacing.lg,
    minHeight: 60,
  },

  // Labels
  label: {
    fontWeight: theme.typography.weights.bold,
    letterSpacing: 0.3,
  },
  label_primary: { color: theme.colors.textInverse },
  label_secondary: { color: theme.colors.text },
  label_ghost: { color: theme.colors.primary },
  label_success: { color: theme.colors.textInverse },
  label_error: { color: theme.colors.textInverse },
  label_outline: { color: theme.colors.primary },

  labelSize_sm: { fontSize: theme.typography.sizes.sm },
  labelSize_md: { fontSize: theme.typography.sizes.base },
  labelSize_lg: { fontSize: theme.typography.sizes.md },
});
