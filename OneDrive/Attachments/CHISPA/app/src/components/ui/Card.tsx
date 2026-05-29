import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { theme } from '@/utils/theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'elevated' | 'flat' | 'primary';
  padding?: keyof typeof theme.spacing;
}

export function Card({ children, style, variant = 'default', padding = 'md' }: CardProps) {
  return (
    <View style={[styles.base, styles[variant], { padding: theme.spacing[padding] }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.surface,
  },
  default: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  elevated: {
    ...theme.shadows.md,
  },
  flat: {
    backgroundColor: theme.colors.surfaceAlt,
  },
  primary: {
    backgroundColor: theme.colors.primaryFaint,
    borderWidth: 1.5,
    borderColor: theme.colors.primaryLight,
  },
});
