import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SentenceWritingData } from '@/types';
import { theme } from '@/utils/theme';
import { gradeSentence } from '@/services/api';
import { useUserStore } from '@/stores/userStore';

interface Props {
  data: SentenceWritingData;
  onComplete: (correct: boolean) => void;
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[¡!¿?.,;:'"()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function gradeLocally(userAnswer: string, correctAnswer: string): boolean {
  const u = normalize(userAnswer);
  const c = normalize(correctAnswer);
  if (u === c) return true;
  const cWords = c.split(/\s+/).filter((w) => w.length > 1);
  if (!cWords.length) return u.includes(normalize(correctAnswer.split(' ')[0]));
  const uWords = new Set(u.split(/\s+/));
  const matches = cWords.filter((w) => uWords.has(w)).length;
  return matches / cWords.length >= 0.7;
}

export function SentenceWritingExercise({ data, onComplete }: Props) {
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [feedback, setFeedback] = useState('');
  const { user } = useUserStore();

  const handleSubmit = async () => {
    if (!answer.trim() || submitted) return;
    setLoading(true);

    let correct = false;
    let fb = '';

    try {
      const resp = await gradeSentence(data.english, answer.trim(), user?.cefrLevel ?? 'A1');
      correct = resp.correct;
      fb = resp.feedback ?? (correct ? '¡Muy bien!' : resp.correction ?? data.correctSpanish);
    } catch {
      correct = gradeLocally(answer, data.correctSpanish);
      fb = correct ? '¡Muy bien!' : data.correctSpanish;
    }

    setIsCorrect(correct);
    setFeedback(fb);
    setSubmitted(true);
    setLoading(false);
    onComplete(correct);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.promptCard}>
          <Text style={styles.promptLabel}>Translate to Spanish</Text>
          <Text style={styles.promptText}>{data.english}</Text>
          {data.hint && !submitted && (
            <Text style={styles.hint}>💡 Hint: {data.hint}</Text>
          )}
        </View>

        <View
          style={[
            styles.inputWrapper,
            submitted && (isCorrect ? styles.inputCorrect : styles.inputWrong),
          ]}
        >
          <TextInput
            style={styles.input}
            value={answer}
            onChangeText={setAnswer}
            placeholder="Type your Spanish answer here..."
            placeholderTextColor={theme.colors.textMuted}
            multiline
            autoFocus
            editable={!submitted}
            returnKeyType="done"
            blurOnSubmit
          />
        </View>

        {submitted && (
          <View style={[styles.feedbackBox, isCorrect ? styles.fbCorrect : styles.fbWrong]}>
            <Text style={styles.fbIcon}>{isCorrect ? '✅' : '❌'}</Text>
            <View style={styles.fbContent}>
              <Text style={styles.fbTitle}>{isCorrect ? 'Correct!' : 'Not quite'}</Text>
              {!isCorrect && (
                <Text style={styles.fbCorrection}>{data.correctSpanish}</Text>
              )}
              {feedback !== data.correctSpanish && feedback.length > 0 && (
                <Text style={styles.fbFeedback}>{feedback}</Text>
              )}
            </View>
          </View>
        )}

        {!submitted && (
          <Pressable
            style={[styles.checkBtn, !answer.trim() && styles.checkBtnDisabled]}
            onPress={handleSubmit}
            disabled={!answer.trim() || loading}
          >
            {loading ? (
              <ActivityIndicator color={theme.colors.textInverse} />
            ) : (
              <Text style={styles.checkBtnText}>Check Answer</Text>
            )}
          </Pressable>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
    flexGrow: 1,
  },
  promptCard: {
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    borderWidth: 1.5,
    borderColor: theme.colors.primaryLight,
    gap: theme.spacing.sm,
  },
  promptLabel: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  promptText: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
    lineHeight: 30,
  },
  hint: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
    marginTop: theme.spacing.xs,
  },
  inputWrapper: {
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.surface,
    minHeight: 100,
  },
  inputCorrect: {
    borderColor: theme.colors.success,
    backgroundColor: '#F0FDF4',
  },
  inputWrong: {
    borderColor: theme.colors.error,
    backgroundColor: '#FFF1F2',
  },
  input: {
    padding: theme.spacing.lg,
    fontSize: theme.typography.sizes.md,
    color: theme.colors.text,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  feedbackBox: {
    flexDirection: 'row',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    alignItems: 'flex-start',
  },
  fbCorrect: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: theme.colors.success,
  },
  fbWrong: {
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: theme.colors.error,
  },
  fbIcon: { fontSize: 24, marginTop: 2 },
  fbContent: { flex: 1, gap: 4 },
  fbTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  fbCorrection: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text,
    fontStyle: 'italic',
  },
  fbFeedback: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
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
