import React from 'react';
import { Text, TextStyle, StyleSheet } from 'react-native';
import { theme } from '@/utils/theme';

interface TypographyProps {
  children: React.ReactNode;
  style?: TextStyle | TextStyle[];
  numberOfLines?: number;
  color?: string;
}

export function Display({ children, style, color }: TypographyProps) {
  return (
    <Text style={[styles.display, color ? { color } : undefined, style]}>
      {children}
    </Text>
  );
}

export function Heading({ children, style, color }: TypographyProps) {
  return (
    <Text style={[styles.heading, color ? { color } : undefined, style]}>
      {children}
    </Text>
  );
}

export function Title({ children, style, color }: TypographyProps) {
  return (
    <Text style={[styles.title, color ? { color } : undefined, style]}>
      {children}
    </Text>
  );
}

export function Body({ children, style, color, numberOfLines }: TypographyProps) {
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[styles.body, color ? { color } : undefined, style]}
    >
      {children}
    </Text>
  );
}

export function Caption({ children, style, color }: TypographyProps) {
  return (
    <Text style={[styles.caption, color ? { color } : undefined, style]}>
      {children}
    </Text>
  );
}

export function Label({ children, style, color }: TypographyProps) {
  return (
    <Text style={[styles.label, color ? { color } : undefined, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  display: {
    fontSize: theme.typography.sizes.xxxl,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.text,
    letterSpacing: -0.5,
    lineHeight: theme.typography.sizes.xxxl * 1.15,
  },
  heading: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.text,
    lineHeight: theme.typography.sizes.xxl * 1.2,
  },
  title: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
    lineHeight: theme.typography.sizes.xl * 1.3,
  },
  body: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.regular,
    color: theme.colors.text,
    lineHeight: theme.typography.sizes.base * 1.6,
  },
  caption: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.regular,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.sizes.sm * 1.5,
  },
  label: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});
