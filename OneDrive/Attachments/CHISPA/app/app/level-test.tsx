import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Animated, {
  FadeIn,
  SlideInRight,
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { SafeLayout } from '@/components/layout/SafeLayout';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { theme } from '@/utils/theme';
import { useUserStore } from '@/stores/userStore';
import { getVocabForLevel } from '@/curriculum/index';
import { advanceCefrLevel, clearLevelTestUnlocked } from '@/services/database';
import { speak } from '@/services/tts';
import { LevelTestQuestion, VocabWord, CEFRLevel } from '@/types';

const PASS_THRESHOLD = 0.70;
const TOTAL_QUESTIONS = 20;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getDistractors(word: VocabWord, pool: VocabWord[], count: number): VocabWord[] {
  return shuffle(pool.filter((w) => w.wordId !== word.wordId)).slice(0, count);
}

function normalize(s: string): string {
  return s.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function buildQuestions(vocab: VocabWord[]): LevelTestQuestion[] {
  const shuffled = shuffle([...vocab]);
  const questions: LevelTestQuestion[] = [];
  let idx = 0;

  const take = (n: number) => {
    const slice = shuffled.slice(idx, idx + n);
    idx += n;
    return slice.length < n ? [...slice, ...shuffled.slice(0, n - slice.length)] : slice;
  };

  // 8 Spanish → English vocab MC
  for (const word of take(8)) {
    const distractors = getDistractors(word, vocab, 3);
    const opts = shuffle([word.english, ...distractors.map((w) => w.english)]);
    questions.push({
      id: `sp_en_${word.wordId}`,
      type: 'vocab_mc',
      question: `What does "${word.spanish}" mean?`,
      options: opts,
      correctAnswer: word.english,
      spanishWord: word.spanish,
    });
  }

  // 6 English → Spanish vocab MC
  for (const word of take(6)) {
    const distractors = getDistractors(word, vocab, 3);
    const opts = shuffle([word.spanish, ...distractors.map((w) => w.spanish)]);
    questions.push({
      id: `en_sp_${word.wordId}`,
      type: 'vocab_mc',
      question: `How do you say "${word.english}" in Spanish?`,
      options: opts,
      correctAnswer: word.spanish,
    });
  }

  // 3 listening (TTS → English meaning)
  for (const word of take(3)) {
    const distractors = getDistractors(word, vocab, 3);
    const opts = shuffle([word.english, ...distractors.map((w) => w.english)]);
    questions.push({
      id: `listen_${word.wordId}`,
      type: 'listening',
      question: 'Listen and choose the correct meaning:',
      options: opts,
      correctAnswer: word.english,
      audioText: word.spanish,
      spanishWord: word.spanish,
    });
  }

  // 2 fill-in typed (translate English word to Spanish)
  for (const word of take(2)) {
    questions.push({
      id: `typed_${word.wordId}`,
      type: 'fill_typed',
      question: `Translate to Spanish: "${word.english}"`,
      correctAnswer: word.spanish,
      english: word.english,
      pronunciationGuide: word.pronunciationGuide,
    });
  }

  // 1 speaking self-rate
  const speakWord = take(1)[0];
  if (speakWord) {
    questions.push({
      id: `speak_${speakWord.wordId}`,
      type: 'speaking',
      question: 'How well do you know this word?',
      correctAnswer: 'know',
      spanishWord: speakWord.spanish,
      english: speakWord.english,
    });
  }

  return shuffle(questions).slice(0, TOTAL_QUESTIONS);
}

interface QuestionAnswer {
  id: string;
  correct: boolean;
}

export default function LevelTestScreen() {
  const { user, loadUser } = useUserStore();
  const [phase, setPhase] = useState<'intro' | 'questions' | 'finishing'>('intro');
  const [questions, setQuestions] = useState<LevelTestQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<QuestionAnswer[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [selfRating, setSelfRating] = useState<'know' | 'partial' | 'unknown' | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [questionKey, setQuestionKey] = useState(0);

  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }],
  }));

  const currentQ = questions[questionIndex];
  const progress = questions.length > 0 ? questionIndex / questions.length : 0;

  useEffect(() => {
    if (phase === 'questions' && currentQ?.type === 'listening' && currentQ.audioText) {
      setTimeout(() => speak(currentQ.audioText!), 500);
    }
    setTypedAnswer('');
    setSelfRating(null);
    setSelectedOption(null);
    setShowFeedback(false);
  }, [questionIndex, phase]);

  const handleStart = () => {
    if (!user) return;
    const vocab = getVocabForLevel(user.cefrLevel);
    if (vocab.length < 5) {
      Alert.alert('Not enough content', 'Complete more lessons before taking this test.');
      router.back();
      return;
    }
    setQuestions(buildQuestions(vocab));
    setPhase('questions');
  };

  const canConfirm = (): boolean => {
    if (showFeedback) return false;
    if (!currentQ) return false;
    if (currentQ.type === 'fill_typed') return typedAnswer.trim().length > 0;
    if (currentQ.type === 'speaking') return selfRating !== null;
    return selectedOption !== null;
  };

  const handleConfirm = useCallback(async () => {
    if (!canConfirm() || !currentQ) return;

    let correct = false;
    if (currentQ.type === 'fill_typed') {
      correct = normalize(typedAnswer) === normalize(currentQ.correctAnswer);
    } else if (currentQ.type === 'speaking') {
      correct = selfRating === 'know';
    } else {
      correct = selectedOption === currentQ.correctAnswer;
    }

    Haptics.notificationAsync(
      correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error
    );

    if (!correct && currentQ.type !== 'speaking') {
      shake.value = withSequence(
        withTiming(-8, { duration: 60 }), withTiming(8, { duration: 60 }),
        withTiming(-8, { duration: 60 }), withTiming(8, { duration: 60 }),
        withTiming(0, { duration: 60 })
      );
    }

    setAnswers((prev) => [...prev, { id: currentQ.id, correct }]);
    setShowFeedback(true);

    await new Promise((r) => setTimeout(r, currentQ.type === 'speaking' ? 500 : 1000));

    if (questionIndex + 1 >= questions.length) {
      finishTest([...answers, { id: currentQ.id, correct }]);
    } else {
      setQuestionIndex((i) => i + 1);
      setQuestionKey((k) => k + 1);
    }
  }, [currentQ, questionIndex, questions.length, answers, selectedOption, typedAnswer, selfRating, showFeedback]);

  const finishTest = async (finalAnswers: QuestionAnswer[]) => {
    setPhase('finishing');
    const score = finalAnswers.filter((a) => a.correct).length;
    const total = finalAnswers.length;
    const passed = score / total >= PASS_THRESHOLD;

    if (passed) {
      try {
        await advanceCefrLevel();
        await clearLevelTestUnlocked();
        await loadUser();
      } catch (e) {
        console.error('Level advance error:', e);
      }
    } else {
      try {
        await clearLevelTestUnlocked();
        await loadUser();
      } catch { /* non-fatal */ }
    }

    router.replace({
      pathname: '/level-test-result',
      params: {
        passed: passed ? '1' : '0',
        score: String(score),
        total: String(total),
        level: user?.cefrLevel ?? 'A1',
      },
    });
  };

  if (phase === 'intro') {
    return (
      <SafeLayout>
        <Animated.View entering={FadeIn.duration(500)} style={styles.introContainer}>
          <Text style={styles.introEmoji}>🏆</Text>
          <Text style={styles.introTitle}>Level Test</Text>
          <View style={styles.levelBadge}>
            <Text style={styles.levelBadgeText}>{user?.cefrLevel} → {nextLevel(user?.cefrLevel)}</Text>
          </View>
          <Text style={styles.introSubtitle}>
            This is a comprehensive exam to see if you're ready for the next level.
            You need {Math.round(PASS_THRESHOLD * 100)}% or better to advance.
          </Text>
          <View style={styles.introBullets}>
            {[
              `${TOTAL_QUESTIONS} questions`,
              'Multiple question types',
              'Grammar, vocab, listening & speaking',
              `Pass at ${Math.round(PASS_THRESHOLD * 100)}% — no shortcuts`,
            ].map((b) => (
              <View key={b} style={styles.introBullet}>
                <Text style={styles.introBulletDot}>✦</Text>
                <Text style={styles.introBulletText}>{b}</Text>
              </View>
            ))}
          </View>
          <Pressable style={styles.startBtn} onPress={handleStart}>
            <Text style={styles.startBtnText}>Start Level Test</Text>
          </Pressable>
          <Pressable style={styles.cancelBtn} onPress={() => router.back()}>
            <Text style={styles.cancelBtnText}>Practice more first</Text>
          </Pressable>
        </Animated.View>
      </SafeLayout>
    );
  }

  if (phase === 'finishing') {
    return (
      <SafeLayout>
        <View style={styles.evaluatingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.evaluatingText}>Scoring your test...</Text>
        </View>
      </SafeLayout>
    );
  }

  if (!currentQ) return null;

  const isListening = currentQ.type === 'listening';
  const isFillTyped = currentQ.type === 'fill_typed';
  const isSpeaking = currentQ.type === 'speaking';
  const isMC = currentQ.type === 'vocab_mc' || currentQ.type === 'listening';

  return (
    <SafeLayout>
      <View style={styles.header}>
        <Pressable onPress={() => {
          Alert.alert('Leave Test?', 'Your progress will be lost.', [
            { text: 'Stay', style: 'cancel' },
            { text: 'Leave', style: 'destructive', onPress: () => router.back() },
          ]);
        }} style={styles.exitBtn} hitSlop={8}>
          <Text style={styles.exitText}>✕</Text>
        </Pressable>
        <View style={styles.progressWrapper}>
          <ProgressBar progress={progress} height={10} color={theme.colors.accent} />
        </View>
        <Text style={styles.counter}>{questionIndex + 1}/{questions.length}</Text>
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View key={questionKey} entering={SlideInRight.duration(280)} style={styles.qContainer}>
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>
              {isListening ? '🎧 Listening' : isFillTyped ? '✏️ Translate' : isSpeaking ? '🗣️ Self-rate' : '📝 Vocabulary'}
            </Text>
          </View>

          <Animated.View style={shakeStyle}>
            <Text style={styles.questionText}>{currentQ.question}</Text>
          </Animated.View>

          {isListening && (
            <Pressable style={styles.audioBtn} onPress={() => speak(currentQ.audioText!)}>
              <Text style={styles.audioBtnText}>🔊 Play again</Text>
            </Pressable>
          )}

          {isSpeaking && (
            <View style={styles.wordCard}>
              <Text style={styles.wordSpanish}>{currentQ.spanishWord}</Text>
              {currentQ.english && (
                <Text style={styles.wordEnglish}>{currentQ.english}</Text>
              )}
            </View>
          )}

          {isFillTyped && (
            <View style={styles.typedSection}>
              <TextInput
                style={[
                  styles.typedInput,
                  showFeedback && (
                    normalize(typedAnswer) === normalize(currentQ.correctAnswer)
                      ? styles.typedCorrect
                      : styles.typedWrong
                  ),
                ]}
                value={typedAnswer}
                onChangeText={setTypedAnswer}
                placeholder="Type in Spanish..."
                placeholderTextColor={theme.colors.textMuted}
                editable={!showFeedback}
                autoCapitalize="none"
                autoCorrect={false}
              />
              {showFeedback && normalize(typedAnswer) !== normalize(currentQ.correctAnswer) && (
                <Text style={styles.correctHint}>✓ {currentQ.correctAnswer}</Text>
              )}
              {currentQ.pronunciationGuide && showFeedback && (
                <Text style={styles.pronunciationHint}>{currentQ.pronunciationGuide}</Text>
              )}
            </View>
          )}

          {isSpeaking && !showFeedback && (
            <View style={styles.ratingBtns}>
              {([
                { key: 'know', label: '✅ I know this well', color: theme.colors.success },
                { key: 'partial', label: '🤔 I sort of know it', color: theme.colors.accent },
                { key: 'unknown', label: "❌ I don't know this", color: theme.colors.error },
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

          {isMC && (
            <View style={styles.options}>
              {(currentQ.options ?? []).map((option) => {
                const isCorrect = option === currentQ.correctAnswer;
                const isSelected = option === selectedOption;
                const style = [
                  styles.optBase,
                  showFeedback && isCorrect && styles.optCorrect,
                  showFeedback && isSelected && !isCorrect && styles.optWrong,
                  !showFeedback && isSelected && styles.optSelected,
                ];
                const textStyle = [
                  styles.optText,
                  showFeedback && isCorrect && styles.optTextCorrect,
                  showFeedback && isSelected && !isCorrect && styles.optTextWrong,
                  !showFeedback && isSelected && styles.optTextSelected,
                ];
                return (
                  <Pressable key={option} style={style} onPress={() => { if (!showFeedback) { setSelectedOption(option); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } }} disabled={showFeedback}>
                    <Text style={textStyle}>{option}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.confirmBtn, !canConfirm() && styles.confirmBtnDisabled]}
          onPress={handleConfirm}
          disabled={!canConfirm()}
        >
          <Text style={styles.confirmBtnText}>Confirm</Text>
        </Pressable>
      </View>
    </SafeLayout>
  );
}

function nextLevel(level?: CEFRLevel): string {
  const seq: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  if (!level) return '?';
  const idx = seq.indexOf(level);
  return idx < seq.length - 1 ? seq[idx + 1] : 'C2';
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  introContainer: {
    flex: 1,
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xl,
  },
  introEmoji: { fontSize: 72 },
  introTitle: {
    fontSize: theme.typography.sizes.xxxl,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.text,
  },
  levelBadge: {
    backgroundColor: theme.colors.accent + '22',
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1.5,
    borderColor: theme.colors.accent,
  },
  levelBadgeText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.accent,
  },
  introSubtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  introBullets: { gap: theme.spacing.sm, width: '100%' },
  introBullet: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  introBulletDot: { color: theme.colors.accent, fontSize: 14 },
  introBulletText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text,
    fontWeight: theme.typography.weights.medium,
  },
  startBtn: {
    backgroundColor: theme.colors.accent,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.accentDark ?? '#B45309',
    width: '100%',
    ...theme.shadows.md,
  },
  startBtnText: {
    color: theme.colors.textInverse,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.extrabold,
  },
  cancelBtn: { paddingVertical: theme.spacing.sm },
  cancelBtnText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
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

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
    gap: theme.spacing.md,
  },
  exitBtn: {
    width: 36, height: 36,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.borderLight,
    alignItems: 'center', justifyContent: 'center',
  },
  exitText: { fontSize: 16, color: theme.colors.textMuted, fontWeight: theme.typography.weights.bold },
  progressWrapper: { flex: 1 },
  counter: { fontSize: theme.typography.sizes.sm, color: theme.colors.textMuted, fontWeight: theme.typography.weights.medium },

  scrollContent: { padding: theme.spacing.lg, paddingTop: 0, paddingBottom: theme.spacing.xxl },
  qContainer: { gap: theme.spacing.xl },

  typeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.accent + '22',
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderWidth: 1,
    borderColor: theme.colors.accent,
  },
  typeBadgeText: { fontSize: theme.typography.sizes.sm, fontWeight: theme.typography.weights.bold, color: theme.colors.accent },

  questionText: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
    lineHeight: 32,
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
  audioBtnText: { fontSize: theme.typography.sizes.base, color: theme.colors.primary, fontWeight: theme.typography.weights.semibold },

  wordCard: {
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: theme.colors.primaryLight,
    gap: theme.spacing.sm,
  },
  wordSpanish: { fontSize: theme.typography.sizes.xxl, fontWeight: theme.typography.weights.black, color: theme.colors.text },
  wordEnglish: { fontSize: theme.typography.sizes.base, color: theme.colors.textSecondary, fontStyle: 'italic' },

  typedSection: { gap: theme.spacing.sm },
  typedInput: {
    borderWidth: 2, borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    fontSize: theme.typography.sizes.lg,
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
  },
  typedCorrect: { borderColor: theme.colors.success, backgroundColor: theme.colors.successLight },
  typedWrong: { borderColor: theme.colors.error, backgroundColor: theme.colors.errorLight },
  correctHint: { fontSize: theme.typography.sizes.base, color: theme.colors.successDark, fontWeight: theme.typography.weights.semibold },
  pronunciationHint: { fontSize: theme.typography.sizes.sm, color: theme.colors.textSecondary, fontStyle: 'italic' },

  ratingBtns: { gap: theme.spacing.sm },
  ratingBtn: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 2,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
  },
  ratingBtnText: { fontSize: theme.typography.sizes.base, fontWeight: theme.typography.weights.semibold, color: theme.colors.text },

  options: { gap: theme.spacing.sm },
  optBase: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.border,
    ...theme.shadows.xs,
  },
  optSelected: {
    backgroundColor: theme.colors.primaryFaint,
    borderColor: theme.colors.primary,
    borderBottomColor: theme.colors.primaryDark,
  },
  optCorrect: {
    backgroundColor: theme.colors.successLight,
    borderColor: theme.colors.success,
    borderBottomColor: theme.colors.successDark,
  },
  optWrong: {
    backgroundColor: theme.colors.errorLight,
    borderColor: theme.colors.error,
    borderBottomColor: theme.colors.errorDark,
  },
  optText: { fontSize: theme.typography.sizes.base, fontWeight: theme.typography.weights.medium, color: theme.colors.text },
  optTextSelected: { color: theme.colors.primary, fontWeight: theme.typography.weights.semibold },
  optTextCorrect: { color: theme.colors.successDark, fontWeight: theme.typography.weights.semibold },
  optTextWrong: { color: theme.colors.errorDark },

  footer: { padding: theme.spacing.lg, paddingTop: theme.spacing.md },
  confirmBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.primaryDark,
    ...theme.shadows.sm,
  },
  confirmBtnDisabled: {
    backgroundColor: theme.colors.borderLight,
    borderBottomColor: theme.colors.border,
  },
  confirmBtnText: {
    color: theme.colors.textInverse,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.extrabold,
  },
});
