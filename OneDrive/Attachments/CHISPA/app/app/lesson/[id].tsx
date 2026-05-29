import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { SlideInRight } from 'react-native-reanimated';
import { SafeLayout } from '@/components/layout/SafeLayout';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { AnimatedFeedback } from '@/components/ui/AnimatedFeedback';
import { FlashcardExercise } from '@/components/exercises/Flashcard';
import { FillBlankExercise } from '@/components/exercises/FillBlank';
import { SentenceWritingExercise } from '@/components/exercises/SentenceWriting';
import { ListeningExercise } from '@/components/exercises/Listening';
import { SpeakingWordExercise } from '@/components/exercises/SpeakingWord';
import { SpeakingSentenceExercise } from '@/components/exercises/SpeakingSentence';
import { theme } from '@/utils/theme';
import { useSessionStore } from '@/stores/sessionStore';
import { useUserStore } from '@/stores/userStore';
import { useProgressStore } from '@/stores/progressStore';
import { getLesson, ALL_VOCAB, isLastLessonInUnit } from '@/curriculum/index';
import { recordWordAnswer } from '@/services/database';
import {
  Exercise,
  FlashcardData,
  FillBlankData,
  SentenceWritingData,
  ListeningData,
  SpeakingData,
  SM2Quality,
  LessonCompletion,
  VocabWord,
} from '@/types';

// ── Shuffle helper ────────────────────────────────────────────────────────────
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Practice session builders ─────────────────────────────────────────────────

function buildFillPractice(vocab: VocabWord[]): Exercise[] {
  const pool = shuffle(vocab).slice(0, 10);
  return pool.map((w) => {
    const distractors = shuffle(vocab.filter((v) => v.wordId !== w.wordId))
      .slice(0, 3)
      .map((v) => v.spanish);
    const options = shuffle([w.spanish, ...distractors]);

    const sentence = w.exampleSentence
      ? w.exampleSentence.replace(new RegExp(w.spanish.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '___')
      : `___ (${w.english})`;

    return {
      id: `pf_${w.wordId}`,
      type: 'fill_blank_mc' as const,
      data: {
        sentence,
        english: w.exampleTranslation ?? w.english,
        answer: w.spanish,
        options,
        variant: 'multiple_choice',
      } as FillBlankData,
    };
  });
}

function buildWritingPractice(vocab: VocabWord[]): Exercise[] {
  const pool = shuffle(vocab.filter((w) => w.exampleSentence && w.exampleTranslation)).slice(0, 8);
  return pool.map((w) => ({
    id: `pw_${w.wordId}`,
    type: 'sentence_writing' as const,
    data: {
      english: w.exampleTranslation!,
      correctSpanish: w.exampleSentence!,
      hint: `${w.spanish} = ${w.english}`,
    } as SentenceWritingData,
  }));
}

function buildListeningPractice(vocab: VocabWord[]): Exercise[] {
  const pool = shuffle(vocab).slice(0, 10);
  return pool.map((w) => {
    const distractors = shuffle(vocab.filter((v) => v.wordId !== w.wordId))
      .slice(0, 3)
      .map((v) => v.english);
    const options = shuffle([w.english, ...distractors]);
    const correctIndex = options.indexOf(w.english);
    return {
      id: `pl_${w.wordId}`,
      type: 'listening_mc' as const,
      data: {
        audioText: w.spanish,
        question: 'What did you hear?',
        options,
        correctIndex,
      } as ListeningData,
    };
  });
}

function buildSpeakingPractice(vocab: VocabWord[]): Exercise[] {
  const pool = shuffle(vocab).slice(0, 10);
  return pool.map((w) => ({
    id: `ps_${w.wordId}`,
    type: 'speaking_word' as const,
    data: {
      prompt: w.spanish,
      english: w.english,
      type: 'word' as const,
      pronunciationGuide: w.pronunciationGuide,
    } as SpeakingData,
  }));
}

function buildSentenceSpeakingPractice(vocab: VocabWord[]): Exercise[] {
  const pool = shuffle(vocab.filter((w) => w.exampleSentence)).slice(0, 8);
  return pool.map((w) => ({
    id: `pss_${w.wordId}`,
    type: 'speaking_sentence' as const,
    data: {
      prompt: w.exampleSentence!,
      english: w.exampleTranslation ?? w.english,
      type: 'sentence' as const,
    } as SpeakingData,
  }));
}

// ── Main screen ───────────────────────────────────────────────────────────────

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    session,
    startSession,
    recordResult,
    nextExercise,
    endSession,
    clearSession,
    currentExercise,
    progress,
    totalXP,
  } = useSessionStore();
  const { addXP, updateStreak, loadUser } = useUserStore();
  const { completeLesson } = useProgressStore();

  const [loading, setLoading] = useState(true);
  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);
  const [lastXP, setLastXP] = useState(0);
  const [lastCorrectAnswer, setLastCorrectAnswer] = useState<string | undefined>();
  const [exerciseKey, setExerciseKey] = useState(0);

  useEffect(() => {
    if (!id) return;
    initLesson(id as string);
    return () => clearSession();
  }, [id]);

  const initLesson = async (lessonId: string) => {
    setLoading(true);
    let exercises: Exercise[] = [];
    const vocab = ALL_VOCAB;

    if (lessonId === 'review_due') {
      exercises = vocab.slice(0, 10).map((w) => ({
        id: `review_${w.wordId}`,
        type: 'flashcard' as const,
        data: {
          wordId: w.wordId,
          spanish: w.spanish,
          english: w.english,
          pronunciationGuide: w.pronunciationGuide,
          exampleSentence: w.exampleSentence,
          exampleTranslation: w.exampleTranslation,
        } as FlashcardData,
      }));
    } else if (lessonId === 'practice_fill') {
      exercises = buildFillPractice(vocab);
    } else if (lessonId === 'practice_writing') {
      exercises = buildWritingPractice(vocab);
      if (!exercises.length) {
        Alert.alert('Not enough content', 'Complete more lessons first.');
        router.back();
        return;
      }
    } else if (lessonId === 'practice_listening') {
      exercises = buildListeningPractice(vocab);
    } else if (lessonId === 'practice_speaking') {
      exercises = buildSpeakingPractice(vocab);
    } else if (lessonId === 'practice_speaking_sentences') {
      exercises = buildSentenceSpeakingPractice(vocab);
    } else {
      const lesson = getLesson(lessonId);
      if (!lesson) {
        Alert.alert('Error', 'Lesson not found');
        router.back();
        return;
      }
      exercises = lesson.exercises;
    }

    startSession(lessonId, exercises);
    setLoading(false);
  };

  // ── Exercise completion handlers ──────────────────────────────────────────

  const handleFlashcardComplete = useCallback(
    async (quality: SM2Quality) => {
      if (!session) return;
      const exercise = currentExercise();
      if (!exercise) return;

      const correct = quality >= 3;
      const xp = correct ? 10 : 0;

      if (exercise.type === 'flashcard') {
        const data = exercise.data as FlashcardData;
        await recordWordAnswer(data.wordId, quality);
      }

      recordResult(exercise.id, correct, 0);
      setLastCorrect(correct);
      setLastXP(xp);
      setFeedbackVisible(true);
    },
    [session, currentExercise, recordResult]
  );

  const handleFillBlankComplete = useCallback(
    (correct: boolean) => {
      if (!session) return;
      const exercise = currentExercise();
      if (!exercise) return;

      const data = exercise.data as FillBlankData;
      const xp = correct ? 10 : 0;

      recordResult(exercise.id, correct, 0);
      setLastCorrect(correct);
      setLastXP(xp);
      setLastCorrectAnswer(!correct ? data.answer : undefined);
      setFeedbackVisible(true);
    },
    [session, currentExercise, recordResult]
  );

  const handleSentenceWritingComplete = useCallback(
    (correct: boolean) => {
      if (!session) return;
      const exercise = currentExercise();
      if (!exercise) return;

      const data = exercise.data as SentenceWritingData;
      const xp = correct ? 10 : 0;

      recordResult(exercise.id, correct, 0);
      setLastCorrect(correct);
      setLastXP(xp);
      setLastCorrectAnswer(!correct ? data.correctSpanish : undefined);
      setFeedbackVisible(true);
    },
    [session, currentExercise, recordResult]
  );

  const handleListeningComplete = useCallback(
    (correct: boolean) => {
      if (!session) return;
      const exercise = currentExercise();
      if (!exercise) return;

      const data = exercise.data as ListeningData;
      const xp = correct ? 10 : 0;

      recordResult(exercise.id, correct, 0);
      setLastCorrect(correct);
      setLastXP(xp);
      setLastCorrectAnswer(!correct ? data.options[data.correctIndex] : undefined);
      setFeedbackVisible(true);
    },
    [session, currentExercise, recordResult]
  );

  const handleSpeakingComplete = useCallback(
    (quality: SM2Quality) => {
      if (!session) return;
      const exercise = currentExercise();
      if (!exercise) return;

      const correct = quality >= 3;
      const xp = correct ? 10 : 0;

      recordResult(exercise.id, correct, 0);
      setLastCorrect(correct);
      setLastXP(xp);
      setFeedbackVisible(true);
    },
    [session, currentExercise, recordResult]
  );

  // ── Continue / finish ────────────────────────────────────────────────────

  const handleContinue = useCallback(async () => {
    if (!session) return;
    setFeedbackVisible(false);
    setLastCorrectAnswer(undefined);

    const isLast = session.currentIndex >= session.exercises.length - 1;

    if (isLast) {
      const completion = endSession();
      if (completion) {
        await finishLesson(completion);
      }
    } else {
      nextExercise();
      setExerciseKey((k) => k + 1);
    }
  }, [session, endSession, nextExercise]);

  const finishLesson = async (completion: LessonCompletion) => {
    const lessonId = completion.lessonId;
    const isPractice = lessonId.startsWith('practice_') || lessonId === 'review_due';

    const lesson = isPractice ? null : getLesson(lessonId);
    const unitId = lesson?.unitId ?? '';
    const lastInUnit = !isPractice && isLastLessonInUnit(lessonId);

    await Promise.all([
      addXP(completion.xpEarned),
      updateStreak(),
    ]);

    if (!isPractice) {
      const result = await completeLesson(
        lessonId,
        unitId,
        completion.score,
        completion.total,
        completion.xpEarned,
        completion.durationSeconds,
        lesson?.type ?? 'flashcard',
        lastInUnit
      );

      if (result.levelAdvanced || result.levelTestUnlocked) {
        await loadUser();
      }
    }

    router.replace({
      pathname: '/lesson/complete',
      params: {
        lessonId,
        score: completion.score,
        total: completion.total,
        xpEarned: completion.xpEarned,
        perfect: completion.perfectLesson ? '1' : '0',
      },
    });
  };

  const handleExit = () => {
    Alert.alert(
      'Leave Lesson?',
      'Your progress in this lesson will be lost.',
      [
        { text: 'Stay', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            clearSession();
            router.back();
          },
        },
      ]
    );
  };

  // ── Render ───────────────────────────────────────────────────────────────

  if (loading || !session) {
    return (
      <SafeLayout>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeLayout>
    );
  }

  const exercise = currentExercise();
  if (!exercise) return null;

  const lessonTitles: Record<string, string> = {
    review_due: 'Vocabulary Review',
    practice_fill: 'Fill the Gap Practice',
    practice_writing: 'Sentence Writing',
    practice_listening: 'Listening Practice',
    practice_speaking: 'Speaking Practice',
    practice_speaking_sentences: 'Sentence Speaking',
  };

  const lessonTitle =
    lessonTitles[id as string] ??
    getLesson(id as string)?.title ??
    'Lesson';

  return (
    <SafeLayout edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleExit} style={styles.exitButton} hitSlop={8}>
          <Text style={styles.exitText}>✕</Text>
        </Pressable>
        <View style={styles.progressWrapper}>
          <ProgressBar progress={progress()} height={10} />
        </View>
        <View style={styles.xpCounter}>
          <Text style={styles.xpCounterText}>⭐ {totalXP()}</Text>
        </View>
      </View>

      <Text style={styles.lessonTitle}>{lessonTitle}</Text>

      {/* Exercise */}
      <Animated.View
        key={exerciseKey}
        entering={SlideInRight.duration(300)}
        style={styles.exerciseContainer}
      >
        {exercise.type === 'flashcard' ? (
          <FlashcardExercise
            data={exercise.data as FlashcardData}
            onComplete={handleFlashcardComplete}
          />
        ) : exercise.type === 'fill_blank_mc' || exercise.type === 'fill_blank_typed' ? (
          <FillBlankExercise
            data={exercise.data as FillBlankData}
            onComplete={handleFillBlankComplete}
          />
        ) : exercise.type === 'sentence_writing' ? (
          <SentenceWritingExercise
            data={exercise.data as SentenceWritingData}
            onComplete={handleSentenceWritingComplete}
          />
        ) : exercise.type === 'listening_mc' ? (
          <ListeningExercise
            data={exercise.data as ListeningData}
            onComplete={handleListeningComplete}
          />
        ) : exercise.type === 'speaking_word' ? (
          <SpeakingWordExercise
            data={exercise.data as SpeakingData}
            onComplete={handleSpeakingComplete}
          />
        ) : exercise.type === 'speaking_sentence' ? (
          <SpeakingSentenceExercise
            data={exercise.data as SpeakingData}
            onComplete={handleSpeakingComplete}
          />
        ) : (
          <View style={styles.unsupported}>
            <Text style={styles.unsupportedText}>
              Exercise type "{exercise.type}" coming soon
            </Text>
            <Pressable
              style={styles.skipButton}
              onPress={() => {
                recordResult(exercise.id, true, 0);
                setLastCorrect(true);
                setLastXP(10);
                setFeedbackVisible(true);
              }}
            >
              <Text style={styles.skipButtonText}>Skip →</Text>
            </Pressable>
          </View>
        )}
      </Animated.View>

      {/* Feedback overlay */}
      {feedbackVisible && (
        <AnimatedFeedback
          visible={feedbackVisible}
          correct={lastCorrect}
          xpEarned={lastXP}
          correctAnswer={lastCorrectAnswer}
          onContinue={handleContinue}
        />
      )}
    </SafeLayout>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    gap: theme.spacing.md,
  },
  exitButton: {
    width: 36,
    height: 36,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exitText: {
    fontSize: 16,
    color: theme.colors.textMuted,
    fontWeight: theme.typography.weights.bold,
  },
  progressWrapper: { flex: 1 },
  xpCounter: {
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: theme.colors.primaryLight,
  },
  xpCounterText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.primary,
  },
  lessonTitle: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.textSecondary,
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  exerciseContainer: { flex: 1 },
  unsupported: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.lg,
    padding: theme.spacing.xl,
  },
  unsupportedText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  skipButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
  },
  skipButtonText: {
    color: theme.colors.textInverse,
    fontWeight: theme.typography.weights.bold,
  },
});
