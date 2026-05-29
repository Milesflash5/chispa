import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { router } from 'expo-router';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  FadeIn,
  FadeOut,
  SlideInRight,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { SafeLayout } from '@/components/layout/SafeLayout';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { theme } from '@/utils/theme';
import { QUESTION_POOL_BY_LEVEL } from '@/curriculum/placement';
import { evaluatePlacement } from '@/services/api';
import { speak } from '@/services/tts';
import { CEFRLevel, PlacementAnswer, PlacementQuestion } from '@/types';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildAdaptiveSequence(): PlacementQuestion[] {
  const a1 = shuffle([...QUESTION_POOL_BY_LEVEL.A1]);
  const a2 = shuffle([...QUESTION_POOL_BY_LEVEL.A2]);
  const b1 = shuffle([...QUESTION_POOL_BY_LEVEL.B1]);
  const b2 = shuffle([...QUESTION_POOL_BY_LEVEL.B2]);

  // Take a varied sample per level — front-load easier content
  return [
    ...a1.slice(0, Math.min(a1.length, 6)),
    ...a2.slice(0, Math.min(a2.length, 6)),
    ...b1.slice(0, Math.min(b1.length, 5)),
    ...b2.slice(0, Math.min(b2.length, 4)),
  ];
}

const SEQUENCE = buildAdaptiveSequence();
const TOTAL = SEQUENCE.length;

export default function PlacementScreen() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<PlacementAnswer[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [selfRating, setSelfRating] = useState<'know' | 'partial' | 'unknown' | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [phase, setPhase] = useState<'intro' | 'questions' | 'evaluating'>('intro');
  const [audioPlayed, setAudioPlayed] = useState(false);

  const shake = useSharedValue(0);
  const currentQuestion = SEQUENCE[questionIndex];
  const progress = questionIndex / TOTAL;
  const isListening = currentQuestion?.type === 'listening_identify';
  const isFillTyped = currentQuestion?.type === 'fill_blank_typed';
  const isSpeaking = currentQuestion?.type === 'speaking_selfrate';
  const isMC = !isListening && !isFillTyped && !isSpeaking;

  // Auto-play audio for listening questions
  useEffect(() => {
    if (phase === 'questions' && isListening && currentQuestion?.audioText && !audioPlayed) {
      setTimeout(() => {
        speak(currentQuestion.audioText!);
        setAudioPlayed(true);
      }, 500);
    }
  }, [questionIndex, phase, isListening, audioPlayed]);

  useEffect(() => {
    setAudioPlayed(false);
    setTypedAnswer('');
    setSelfRating(null);
    setSelectedOption(null);
  }, [questionIndex]);

  const handleSelectOption = (index: number) => {
    if (showFeedback) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedOption(index);
  };

  const canConfirm = (): boolean => {
    if (showFeedback) return false;
    if (isFillTyped) return typedAnswer.trim().length > 0;
    if (isSpeaking) return selfRating !== null;
    return selectedOption !== null;
  };

  const handleConfirm = useCallback(async () => {
    if (!canConfirm()) return;

    let correct = false;
    let selfRatingValue: PlacementAnswer['selfRating'] | undefined;

    if (isFillTyped) {
      const userAns = typedAnswer.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const expected = (currentQuestion.correctAnswer ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      correct = userAns === expected;
    } else if (isSpeaking) {
      correct = selfRating === 'know';
      selfRatingValue = selfRating ?? 'unknown';
    } else {
      correct = selectedOption === currentQuestion.correctIndex;
    }

    Haptics.notificationAsync(
      correct
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error
    );

    if (!correct && !isSpeaking) {
      shake.value = withSequence(
        withTiming(-8, { duration: 60 }),
        withTiming(8, { duration: 60 }),
        withTiming(-8, { duration: 60 }),
        withTiming(8, { duration: 60 }),
        withTiming(0, { duration: 60 })
      );
    }

    const newAnswer: PlacementAnswer = {
      questionId: currentQuestion.id,
      level: currentQuestion.cefrLevel,
      correct,
      selfRating: selfRatingValue,
    };

    const newAnswers = [...answers, newAnswer];
    setAnswers(newAnswers);
    setShowFeedback(true);

    await new Promise((r) => setTimeout(r, isSpeaking ? 600 : 1000));

    if (questionIndex + 1 >= TOTAL) {
      setPhase('evaluating');
      setIsLoading(true);
      try {
        const result = await evaluatePlacement(newAnswers);
        router.push({
          pathname: '/placement-result',
          params: {
            cefrLevel: result.cefrLevel,
            explanation: result.explanation,
            strengths: JSON.stringify(result.strengths),
            focusAreas: JSON.stringify(result.focusAreas),
          },
        });
      } catch {
        const byLevel: Record<string, { c: number; t: number }> = {};
        for (const a of newAnswers) {
          if (!byLevel[a.level]) byLevel[a.level] = { c: 0, t: 0 };
          byLevel[a.level].t++;
          if (a.correct) byLevel[a.level].c++;
        }
        const levels: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2'];
        let finalLevel: CEFRLevel = 'A1';
        for (const l of levels) {
          const stats = byLevel[l];
          if (stats && stats.c / stats.t >= 0.6) finalLevel = l;
        }
        router.push({
          pathname: '/placement-result',
          params: {
            cefrLevel: finalLevel,
            explanation: `Based on your performance, you're starting at ${finalLevel}.`,
            strengths: JSON.stringify(['Completed the placement test']),
            focusAreas: JSON.stringify(['Core vocabulary', 'Grammar fundamentals']),
          },
        });
      } finally {
        setIsLoading(false);
      }
    } else {
      setShowFeedback(false);
      setSelectedOption(null);
      setQuestionIndex((i) => i + 1);
    }
  }, [selectedOption, typedAnswer, selfRating, showFeedback, currentQuestion, answers, questionIndex, isFillTyped, isSpeaking]);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }],
  }));

  if (phase === 'intro') {
    return (
      <SafeLayout>
        <Animated.View entering={FadeIn.duration(600)} style={styles.introContainer}>
          <Text style={styles.flame}>🔥</Text>
          <Text style={styles.introTitle}>Let's find your{'\n'}starting point</Text>
          <Text style={styles.introSubtitle}>
            A {TOTAL}-question adaptive assessment. Questions get harder as you go.
            Be honest — a genuine result places you at the right level faster.
          </Text>
          <View style={styles.introBullets}>
            {[`~${Math.ceil(TOTAL * 0.5)} minutes`, `${TOTAL} questions`, 'Grammar, reading, listening & speaking', 'Harder to guess — tests real knowledge'].map((b) => (
              <View key={b} style={styles.introBullet}>
                <Text style={styles.introBulletDot}>✦</Text>
                <Text style={styles.introBulletText}>{b}</Text>
              </View>
            ))}
          </View>
          <Pressable style={styles.startButton} onPress={() => setPhase('questions')}>
            <Text style={styles.startButtonText}>Start Assessment</Text>
          </Pressable>
        </Animated.View>
      </SafeLayout>
    );
  }

  if (phase === 'evaluating' || isLoading) {
    return (
      <SafeLayout>
        <View style={styles.evaluatingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.evaluatingText}>Analyzing your results...</Text>
          <Text style={styles.evaluatingSubtext}>Finding your perfect starting level</Text>
        </View>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout>
      <View style={styles.header}>
        <ProgressBar progress={progress} height={8} />
        <Text style={styles.counter}>{questionIndex + 1} / {TOTAL}</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View
          key={questionIndex}
          entering={SlideInRight.duration(300)}
          style={styles.questionContainer}
        >
          <View style={styles.levelBadge}>
            <Text style={styles.levelBadgeText}>
              {currentQuestion.cefrLevel}
              {isListening ? ' · 🎧 Listening' : isFillTyped ? ' · ✏️ Type answer' : isSpeaking ? ' · 🗣️ Self-rate' : ''}
            </Text>
          </View>

          <Animated.View style={shakeStyle}>
            <Text style={styles.questionText}>{currentQuestion.question}</Text>
          </Animated.View>

          {/* Listening: audio controls */}
          {isListening && (
            <Pressable
              style={styles.audioBtn}
              onPress={() => {
                speak(currentQuestion.audioText!);
                setAudioPlayed(true);
              }}
            >
              <Text style={styles.audioBtnText}>🔊 Play again</Text>
            </Pressable>
          )}

          {/* Speaking self-rate: show the word/phrase */}
          {isSpeaking && (
            <View style={styles.wordToRateCard}>
              <Text style={styles.wordToRate}>{currentQuestion.wordToRate}</Text>
            </View>
          )}

          {/* Fill-blank typed: text input */}
          {isFillTyped && (
            <View style={styles.typedContainer}>
              <TextInput
                style={[styles.typedInput, showFeedback && (
                  typedAnswer.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') ===
                  (currentQuestion.correctAnswer ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
                    ? styles.typedInputCorrect
                    : styles.typedInputWrong
                )]}
                value={typedAnswer}
                onChangeText={setTypedAnswer}
                placeholder="Type your answer..."
                placeholderTextColor={theme.colors.textMuted}
                editable={!showFeedback}
                autoCapitalize="none"
                autoCorrect={false}
              />
              {showFeedback && (
                <Animated.Text entering={FadeIn.duration(300)} style={styles.correctAnswerHint}>
                  ✓ {currentQuestion.correctAnswer}
                </Animated.Text>
              )}
            </View>
          )}

          {/* Speaking self-rate buttons */}
          {isSpeaking && !showFeedback && (
            <View style={styles.ratingButtons}>
              {([
                { key: 'know', label: '✅ I know this', color: theme.colors.success },
                { key: 'partial', label: '🤔 Sort of', color: theme.colors.accent },
                { key: 'unknown', label: '❌ Not sure', color: theme.colors.error },
              ] as { key: 'know' | 'partial' | 'unknown'; label: string; color: string }[]).map((btn) => (
                <Pressable
                  key={btn.key}
                  style={[
                    styles.ratingBtn,
                    selfRating === btn.key && { borderColor: btn.color, backgroundColor: btn.color + '15' },
                  ]}
                  onPress={() => {
                    setSelfRating(btn.key);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Text style={[styles.ratingBtnText, selfRating === btn.key && { color: btn.color }]}>
                    {btn.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          {/* MC options */}
          {(isMC || isListening) && (
            <View style={styles.options}>
              {(currentQuestion.options ?? []).map((option, index) => {
                const optStyle = [
                  styles.optionBase,
                  showFeedback && index === currentQuestion.correctIndex && styles.optionCorrect,
                  showFeedback && index === selectedOption && index !== currentQuestion.correctIndex && styles.optionWrong,
                  !showFeedback && index === selectedOption && styles.optionSelected,
                ];
                const textStyle = [
                  styles.optionTextBase,
                  showFeedback && index === currentQuestion.correctIndex && styles.optionTextCorrect,
                  showFeedback && index === selectedOption && index !== currentQuestion.correctIndex && styles.optionTextWrong,
                  !showFeedback && index === selectedOption && styles.optionTextSelected,
                ];

                return (
                  <Pressable
                    key={option}
                    style={optStyle}
                    onPress={() => handleSelectOption(index)}
                    disabled={showFeedback}
                  >
                    <Text style={styles.optionLetter}>{['A', 'B', 'C', 'D'][index]}</Text>
                    <Text style={textStyle}>{option}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {showFeedback && currentQuestion.explanation && (
            <Animated.View entering={FadeIn.duration(300)} style={styles.explanationBox}>
              <Text style={styles.explanationText}>💡 {currentQuestion.explanation}</Text>
            </Animated.View>
          )}
        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.confirmButton, !canConfirm() && styles.confirmButtonDisabled]}
          onPress={handleConfirm}
          disabled={!canConfirm()}
        >
          <Text style={styles.confirmButtonText}>
            {isSpeaking && !showFeedback ? 'Submit Rating' : 'Confirm'}
          </Text>
        </Pressable>
      </View>
    </SafeLayout>
  );
}

const styles = StyleSheet.create({
  introContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
    gap: theme.spacing.xl,
  },
  flame: { fontSize: 72 },
  introTitle: {
    fontSize: theme.typography.sizes.xxxl,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.text,
    textAlign: 'center',
    lineHeight: theme.typography.sizes.xxxl * 1.1,
  },
  introSubtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  introBullets: { gap: theme.spacing.sm, width: '100%' },
  introBullet: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  introBulletDot: { color: theme.colors.primary, fontSize: 16 },
  introBulletText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text,
    fontWeight: theme.typography.weights.medium,
  },
  startButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.xxl,
    paddingVertical: theme.spacing.lg,
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.primaryDark,
    width: '100%',
    alignItems: 'center',
    ...theme.shadows.md,
  },
  startButtonText: {
    color: theme.colors.textInverse,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.extrabold,
  },

  evaluatingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.lg,
  },
  evaluatingText: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  evaluatingSubtext: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
  },

  header: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  counter: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
    textAlign: 'right',
    fontWeight: theme.typography.weights.medium,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: theme.spacing.lg, paddingTop: 0 },
  questionContainer: { gap: theme.spacing.xl },

  levelBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderWidth: 1,
    borderColor: theme.colors.primaryLight,
  },
  levelBadgeText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
  },

  questionText: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
    lineHeight: theme.typography.sizes.xl * 1.4,
  },

  audioBtn: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.primaryLight,
  },
  audioBtnText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.primary,
    fontWeight: theme.typography.weights.semibold,
  },

  wordToRateCard: {
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: theme.colors.primaryLight,
  },
  wordToRate: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.text,
    textAlign: 'center',
  },

  typedContainer: { gap: theme.spacing.sm },
  typedInput: {
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    fontSize: theme.typography.sizes.lg,
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
  },
  typedInputCorrect: {
    borderColor: theme.colors.success,
    backgroundColor: theme.colors.successLight,
  },
  typedInputWrong: {
    borderColor: theme.colors.error,
    backgroundColor: theme.colors.errorLight,
  },
  correctAnswerHint: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.successDark,
    fontWeight: theme.typography.weights.semibold,
  },

  ratingButtons: { gap: theme.spacing.sm },
  ratingBtn: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 2,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
  },
  ratingBtnText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text,
  },

  options: { gap: theme.spacing.sm },
  optionBase: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.border,
    ...theme.shadows.xs,
  },
  optionSelected: {
    backgroundColor: theme.colors.primaryFaint,
    borderColor: theme.colors.primary,
    borderBottomColor: theme.colors.primaryDark,
  },
  optionCorrect: {
    backgroundColor: theme.colors.successLight,
    borderColor: theme.colors.success,
    borderBottomColor: theme.colors.successDark,
  },
  optionWrong: {
    backgroundColor: theme.colors.errorLight,
    borderColor: theme.colors.error,
    borderBottomColor: theme.colors.errorDark,
  },
  optionLetter: {
    width: 28,
    height: 28,
    textAlign: 'center',
    lineHeight: 28,
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textMuted,
    backgroundColor: theme.colors.borderLight,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
  },
  optionTextBase: {
    flex: 1,
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text,
  },
  optionTextSelected: { color: theme.colors.primary, fontWeight: theme.typography.weights.semibold },
  optionTextCorrect: { color: theme.colors.successDark, fontWeight: theme.typography.weights.semibold },
  optionTextWrong: { color: theme.colors.errorDark },

  explanationBox: {
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.primary,
  },
  explanationText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },

  footer: { padding: theme.spacing.lg, paddingTop: theme.spacing.md },
  confirmButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.primaryDark,
    ...theme.shadows.sm,
  },
  confirmButtonDisabled: {
    backgroundColor: theme.colors.borderLight,
    borderBottomColor: theme.colors.border,
  },
  confirmButtonText: {
    color: theme.colors.textInverse,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.extrabold,
  },
});
