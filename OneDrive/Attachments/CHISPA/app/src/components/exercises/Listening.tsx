import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { ListeningData } from '@/types';
import { theme } from '@/utils/theme';
import { speak, stop } from '@/services/tts';

interface Props {
  data: ListeningData;
  onComplete: (correct: boolean) => void;
}

export function ListeningExercise({ data, onComplete }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [playCount, setPlayCount] = useState(0);

  const playAudio = useCallback(async () => {
    if (playing) return;
    setPlaying(true);
    try {
      await speak(data.audioText);
    } finally {
      setPlaying(false);
      setPlayCount((c) => c + 1);
    }
  }, [data.audioText, playing]);

  useEffect(() => {
    const timer = setTimeout(playAudio, 400);
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, []);

  const handleSelect = (idx: number) => {
    if (submitted) return;
    setSelected(idx);
    Haptics.selectionAsync();
  };

  const handleCheck = () => {
    if (selected === null || submitted) return;
    setSubmitted(true);
    const correct = selected === data.correctIndex;
    Haptics.notificationAsync(
      correct
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error
    );
    onComplete(correct);
  };

  const optionStyle = (idx: number) => {
    if (!submitted) {
      return selected === idx ? styles.optionSelected : styles.option;
    }
    if (idx === data.correctIndex) return styles.optionCorrect;
    if (idx === selected) return styles.optionWrong;
    return styles.optionDimmed;
  };

  const optionTextStyle = (idx: number) => {
    if (!submitted) {
      return selected === idx ? styles.optTextSelected : styles.optText;
    }
    if (idx === data.correctIndex) return styles.optTextCorrect;
    if (idx === selected) return styles.optTextWrong;
    return styles.optTextDimmed;
  };

  return (
    <View style={styles.container}>
      <View style={styles.playerCard}>
        <Text style={styles.listenLabel}>🎧 Listen carefully</Text>
        <Pressable
          style={[styles.playBtn, playing && styles.playBtnActive]}
          onPress={playAudio}
          disabled={playing}
        >
          <Text style={styles.playIcon}>{playing ? '⏸' : '▶'}</Text>
        </Pressable>
        <Text style={styles.playHint}>
          {playing ? 'Playing...' : playCount === 0 ? 'Loading...' : 'Tap to replay'}
        </Text>
      </View>

      <Text style={styles.question}>{data.question}</Text>

      <Animated.View entering={FadeIn.delay(200)} style={styles.options}>
        {data.options.map((opt, idx) => (
          <Pressable key={idx} style={optionStyle(idx)} onPress={() => handleSelect(idx)}>
            <Text style={optionTextStyle(idx)}>{opt}</Text>
            {submitted && idx === data.correctIndex && (
              <Text style={styles.mark}>✓</Text>
            )}
            {submitted && idx === selected && idx !== data.correctIndex && (
              <Text style={styles.markWrong}>✗</Text>
            )}
          </Pressable>
        ))}
      </Animated.View>

      {!submitted && (
        <Pressable
          style={[styles.checkBtn, selected === null && styles.checkBtnDisabled]}
          onPress={handleCheck}
          disabled={selected === null}
        >
          <Text style={styles.checkBtnText}>Check</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.lg,
    gap: theme.spacing.xl,
  },
  playerCard: {
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: theme.colors.primaryLight,
    gap: theme.spacing.md,
  },
  listenLabel: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
    letterSpacing: 0.5,
  },
  playBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  playBtnActive: {
    backgroundColor: theme.colors.primaryDark,
  },
  playIcon: {
    fontSize: 32,
    color: theme.colors.textInverse,
  },
  playHint: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
  },
  question: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
    textAlign: 'center',
  },
  options: {
    gap: theme.spacing.md,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.border,
  },
  optionSelected: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.primaryFaint,
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  optionCorrect: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: '#F0FDF4',
    borderWidth: 2,
    borderColor: theme.colors.success,
  },
  optionWrong: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: '#FFF1F2',
    borderWidth: 2,
    borderColor: theme.colors.error,
  },
  optionDimmed: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.surfaceAlt,
    borderWidth: 2,
    borderColor: theme.colors.borderLight,
    opacity: 0.5,
  },
  optText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text,
    fontWeight: theme.typography.weights.medium,
    flex: 1,
  },
  optTextSelected: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.primary,
    fontWeight: theme.typography.weights.bold,
    flex: 1,
  },
  optTextCorrect: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.success,
    fontWeight: theme.typography.weights.bold,
    flex: 1,
  },
  optTextWrong: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.error,
    fontWeight: theme.typography.weights.bold,
    flex: 1,
  },
  optTextDimmed: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textMuted,
    fontWeight: theme.typography.weights.medium,
    flex: 1,
  },
  mark: {
    fontSize: 20,
    color: theme.colors.success,
    fontWeight: theme.typography.weights.bold,
  },
  markWrong: {
    fontSize: 20,
    color: theme.colors.error,
    fontWeight: theme.typography.weights.bold,
  },
  checkBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.primaryDark,
  },
  checkBtnDisabled: {
    backgroundColor: theme.colors.borderLight,
    borderBottomColor: theme.colors.border,
  },
  checkBtnText: {
    color: theme.colors.textInverse,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.extrabold,
  },
});
