import { CEFRLevel } from '@/types';

export const theme = {
  colors: {
    // Brand — warm, energetic, Spanish sun energy
    primary: '#F97316',
    primaryDark: '#C2410C',
    primaryLight: '#FED7AA',
    primaryFaint: '#FFF7ED',

    accent: '#FCD34D',
    accentDark: '#D97706',

    // Surfaces
    background: '#FFFBF5',
    surface: '#FFFFFF',
    surfaceAlt: '#FFF7ED',
    surfaceElevated: '#FFFFFF',

    // Text
    text: '#1C1917',
    textSecondary: '#78716C',
    textMuted: '#A8A29E',
    textInverse: '#FFFFFF',
    textOnPrimary: '#FFFFFF',

    // Feedback
    success: '#10B981',
    successLight: '#D1FAE5',
    successDark: '#059669',
    error: '#F43F5E',
    errorLight: '#FFE4E6',
    errorDark: '#BE123C',
    warning: '#F59E0B',
    warningLight: '#FEF3C7',

    // UI
    border: '#E7E5E4',
    borderLight: '#F5F5F4',
    divider: '#F0EFEE',
    overlay: 'rgba(28, 25, 23, 0.5)',

    // CEFR level badges
    levelA1: '#86EFAC',
    levelA2: '#34D399',
    levelB1: '#38BDF8',
    levelB2: '#818CF8',
    levelC1: '#C084FC',
    levelC2: '#F472B6',

    // Gamification
    xpGold: '#FBBF24',
    streak: '#F97316',
    heart: '#F43F5E',
    gem: '#67E8F9',
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
  },

  borderRadius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    full: 9999,
  },

  typography: {
    sizes: {
      xs: 11,
      sm: 13,
      base: 15,
      md: 17,
      lg: 20,
      xl: 24,
      xxl: 30,
      xxxl: 38,
      display: 48,
    },
    weights: {
      regular: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
      extrabold: '800' as const,
      black: '900' as const,
    },
    lineHeights: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
    },
  },

  shadows: {
    none: {},
    xs: {
      shadowColor: '#1C1917',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 2,
      elevation: 1,
    },
    sm: {
      shadowColor: '#1C1917',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    md: {
      shadowColor: '#1C1917',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 4,
    },
    lg: {
      shadowColor: '#1C1917',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 20,
      elevation: 8,
    },
  },

  animation: {
    fast: 150,
    normal: 250,
    slow: 400,
    spring: { damping: 18, stiffness: 220, mass: 1 },
    springBouncy: { damping: 12, stiffness: 200, mass: 0.8 },
  },
} as const;

export const CEFR_COLORS: Record<CEFRLevel, string> = {
  A1: theme.colors.levelA1,
  A2: theme.colors.levelA2,
  B1: theme.colors.levelB1,
  B2: theme.colors.levelB2,
  C1: theme.colors.levelC1,
  C2: theme.colors.levelC2,
};

export const CEFR_DESCRIPTIONS: Record<CEFRLevel, string> = {
  A1: 'Beginner',
  A2: 'Elementary',
  B1: 'Intermediate',
  B2: 'Upper Intermediate',
  C1: 'Advanced',
  C2: 'Mastery',
};

export const CEFR_ORDER: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export type Theme = typeof theme;
