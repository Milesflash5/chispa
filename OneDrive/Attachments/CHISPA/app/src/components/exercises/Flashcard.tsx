import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { FlashcardData } from '@/types';
import { theme } from '@/utils/theme';
import { speak } from '@/services/tts';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface FlashcardExerciseProps {
  data: FlashcardData;
  onComplete: (quality: 0 | 1 | 2 | 3 | 4 | 5) => void;
}

export function FlashcardExercise({ data, onComplete }: FlashcardExerciseProps) {
  const [flipped, setFlipped] = useState(false);
  const rotateY = useSharedValue(0);

  const handleFlip = () => {
    if (flipped) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    rotateY.value = withTiming(180, { duration: 400 });
    setFlipped(true);
    speak(data.spanish);
  };

  const frontStyle = useAnimatedStyle(() => ({
    transform: [{ rotateY: `${interpolate(rotateY.value, [0, 180], [0, 180])}deg` }],
    backfaceVisibility: 'hidden',
  }));

  const backStyle = useAnimatedStyle(() => ({
    transform: [{ rotateY: `${interpolate(rotateY.value, [0, 180], [180, 360])}deg` }],
    backfaceVisibility: 'hidden',
  }));

  const handleRate = (quality: 0 | 3 | 4 | 5) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onComplete(quality);
    // Reset for potential re-render
    setFlipped(false);
    rotateY.value = 0;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.instruction}>
        {flipped ? 'How well did you know this?' : 'Tap the card to reveal'}
      </Text>

      <Pressable onPress={handleFlip} style={styles.cardWrapper}>
        {/* Front */}
        <Animated.View style={[styles.card, styles.cardFront, frontStyle]}>
          <Text style={styles.emoji}>🇪🇸</Text>
          <Text style={styles.spanishWord}>{data.spanish}</Text>
          {data.pronunciationGuide && (
            <Text style={styles.pronunciation}>{data.pronunciationGuide}</Text>
          )}
          <Text style={styles.tapHint}>Tap to see meaning</Text>
        </Animated.View>

        {/* Back */}
        <Animated.View style={[styles.card, styles.cardBack, backStyle]}>
          <Text style={styles.englishWord}>{data.english}</Text>
          {data.exampleSentence && (
            <View style={styles.exampleBox}>
              <Text style={styles.exampleSpanish}>{data.exampleSentence}</Text>
              <Text style={styles.exampleEnglish}>{data.exampleTranslation}</Text>
            </View>
          )}
          <Pressable
            onPress={() => speak(data.spanish)}
            style={styles.speakButton}
          >
            <Text style={styles.speakIcon}>🔊</Text>
            <Text style={styles.speakText}>Hear it</Text>
          </Pressable>
        </Animated.View>
      </Pressable>

      {flipped && (
        <View style={styles.ratingContainer}>
          <Text style={styles.ratingLabel}>How well did you know it?</Text>
          <View style={styles.ratingButtons}>
            <Pressable
              style={[styles.ratingBtn, styles.ratingMissed]}
              onPress={() => handleRate(0)}
            >
              <Text style={styles.ratingBtnIcon}>😬</Text>
              <Text style={styles.ratingBtnText}>Missed</Text>
            </Pressable>
            <Pressable
              style={[styles.ratingBtn, styles.ratingHard]}
              onPress={() => handleRate(3)}
            >
              <Text style={styles.ratingBtnIcon}>😅</Text>
              <Text style={styles.ratingBtnText}>Hard</Text>
            </Pressable>
            <Pressable
              style={[styles.ratingBtn, styles.ratingGood]}
              onPress={() => handleRate(4)}
            >
              <Text style={styles.ratingBtnIcon}>😊</Text>
              <Text style={styles.ratingBtnText}>Good</Text>
            </Pressable>
            <Pressable
              style={[styles.ratingBtn, styles.ratingEasy]}
              onPress={() => handleRate(5)}
            >
              <Text style={styles.ratingBtnIcon}>😎</Text>
              <Text style={styles.ratingBtnText}>Easy</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    padding: theme.spacing.lg,
    gap: theme.spacing.xl,
  },
  instruction: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.weights.medium,
  },
  cardWrapper: {
    width: '100%',
    aspectRatio: 1.4,
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: theme.borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
    gap: theme.spacing.md,
    ...theme.shadows.lg,
  },
  cardFront: {
    backgroundColor: theme.colors.primary,
  },
  cardBack: {
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.border,
  },
  emoji: {
    fontSize: 36,
  },
  spanishWord: {
    fontSize: theme.typography.sizes.xxxl,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.textInverse,
    textAlign: 'center',
  },
  pronunciation: {
    fontSize: theme.typography.sizes.base,
    color: 'rgba(255,255,255,0.8)',
    fontStyle: 'italic',
  },
  tapHint: {
    position: 'absolute',
    bottom: theme.spacing.lg,
    fontSize: theme.typography.sizes.sm,
    color: 'rgba(255,255,255,0.6)',
  },
  englishWord: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.text,
    textAlign: 'center',
  },
  exampleBox: {
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    width: '100%',
    gap: 4,
  },
  exampleSpanish: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.primary,
    textAlign: 'center',
  },
  exampleEnglish: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  speakButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: theme.colors.primaryLight,
  },
  speakIcon: { fontSize: 16 },
  speakText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.weights.semibold,
  },
  ratingContainer: {
    width: '100%',
    gap: theme.spacing.md,
  },
  ratingLabel: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.weights.semibold,
    textAlign: 'center',
  },
  ratingButtons: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  ratingBtn: {
    flex: 1,
    alignItems: 'center',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    gap: 4,
    borderBottomWidth: 3,
  },
  ratingMissed: {
    backgroundColor: '#FFE4E6',
    borderColor: '#FDA4AF',
    borderBottomColor: '#F43F5E',
  },
  ratingHard: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FCD34D',
    borderBottomColor: '#F59E0B',
  },
  ratingGood: {
    backgroundColor: '#D1FAE5',
    borderColor: '#6EE7B7',
    borderBottomColor: '#10B981',
  },
  ratingEasy: {
    backgroundColor: '#DBEAFE',
    borderColor: '#93C5FD',
    borderBottomColor: '#3B82F6',
  },
  ratingBtnIcon: { fontSize: 22 },
  ratingBtnText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
});
