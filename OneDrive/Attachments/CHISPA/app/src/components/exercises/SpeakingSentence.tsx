import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator,
} from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { SpeakingData, SM2Quality } from '@/types';
import { theme } from '@/utils/theme';
import { speak } from '@/services/tts';
import { getSpeakingFeedback } from '@/services/api';
import { useUserStore } from '@/stores/userStore';

interface Props {
  data: SpeakingData;
  onComplete: (quality: SM2Quality) => void;
}

export function SpeakingSentenceExercise({ data, onComplete }: Props) {
  const { user } = useUserStore();
  const [revealed, setRevealed] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recognizing, setRecognizing] = useState(false);
  const [aiScore, setAiScore] = useState<number | null>(null);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [aiEncouragement, setAiEncouragement] = useState<string | null>(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [sttAvailable, setSttAvailable] = useState(true);

  useSpeechRecognitionEvent('start', () => setRecognizing(true));
  useSpeechRecognitionEvent('end', () => setRecognizing(false));
  useSpeechRecognitionEvent('result', (event) => {
    const t = event.results[0]?.transcript ?? '';
    if (t) setTranscript(t);
  });
  useSpeechRecognitionEvent('error', () => {
    setRecognizing(false);
    setSttAvailable(false);
  });

  const handleReveal = () => {
    setRevealed(true);
    speak(data.prompt);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleStartRecording = async () => {
    setTranscript('');
    try {
      const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!perm.granted) { setSttAvailable(false); return; }
      ExpoSpeechRecognitionModule.start({
        lang: 'es-ES',
        continuous: false,
        interimResults: false,
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      setSttAvailable(false);
    }
  };

  const handleStopRecording = () => {
    ExpoSpeechRecognitionModule.stop();
  };

  const handleGetFeedback = async () => {
    if (!transcript.trim()) return;
    setLoadingFeedback(true);
    try {
      const result = await getSpeakingFeedback(
        data.prompt, transcript.trim(), data.english,
        user?.cefrLevel ?? 'A1', 'sentence'
      );
      setAiScore(result.score);
      setAiFeedback(result.feedback);
      setAiEncouragement(result.encouragement);
      setShowFeedback(true);
      Haptics.notificationAsync(
        result.correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning
      );
    } catch {
      setShowFeedback(true);
    } finally {
      setLoadingFeedback(false);
    }
  };

  const handleRate = (good: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onComplete(good ? 4 : 2);
  };

  const handleFinishWithScore = () => {
    if (aiScore === null) { handleRate(false); return; }
    const q: SM2Quality = aiScore >= 80 ? 5 : aiScore >= 60 ? 4 : aiScore >= 40 ? 3 : 2;
    onComplete(q);
  };

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.promptCard}>
        <Text style={styles.instruction}>Say this sentence in Spanish</Text>
        <Text style={styles.english}>{data.english}</Text>
        <Text style={styles.micHint}>🎙️ Tap the mic, speak the sentence, get AI feedback</Text>
      </View>

      {!revealed ? (
        <Pressable style={styles.revealBtn} onPress={handleReveal}>
          <Text style={styles.revealIcon}>👁️</Text>
          <Text style={styles.revealText}>Reveal Spanish sentence & listen</Text>
        </Pressable>
      ) : (
        <Animated.View entering={SlideInDown.duration(350)} style={styles.answerCard}>
          <Text style={styles.answerLabel}>Spanish</Text>
          <Text style={styles.spanishSentence}>{data.prompt}</Text>
          {data.pronunciationGuide && (
            <Text style={styles.pronunciation}>{data.pronunciationGuide}</Text>
          )}
          <Pressable style={styles.hearBtn} onPress={() => speak(data.prompt)}>
            <Text style={styles.hearText}>🔊  Hear it again</Text>
          </Pressable>
        </Animated.View>
      )}

      {revealed && !showFeedback && (
        <Animated.View entering={FadeIn.delay(300).duration(300)} style={styles.recordSection}>
          {sttAvailable ? (
            <>
              <Pressable
                style={[styles.micBtn, recognizing && styles.micBtnActive]}
                onPress={recognizing ? handleStopRecording : handleStartRecording}
              >
                <Text style={styles.micIcon}>{recognizing ? '⏹️' : '🎙️'}</Text>
                <Text style={styles.micLabel}>
                  {recognizing ? 'Tap to stop' : 'Tap to speak'}
                </Text>
              </Pressable>

              {transcript.trim().length > 0 && (
                <Animated.View entering={FadeIn.duration(300)} style={styles.transcriptBox}>
                  <Text style={styles.transcriptLabel}>Heard:</Text>
                  <Text style={styles.transcriptText}>"{transcript}"</Text>
                </Animated.View>
              )}

              {transcript.trim().length > 0 && !loadingFeedback && (
                <Pressable style={styles.aiBtn} onPress={handleGetFeedback}>
                  <Text style={styles.aiBtnText}>Get AI Feedback on Accuracy</Text>
                </Pressable>
              )}

              {loadingFeedback && (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color={theme.colors.primary} />
                  <Text style={styles.loadingText}>Analyzing your sentence...</Text>
                </View>
              )}

              <Text style={styles.orDivider}>— or self-assess —</Text>
            </>
          ) : (
            <Text style={styles.sttUnavailable}>
              Microphone unavailable. Please self-assess below.
            </Text>
          )}

          <View style={styles.ratingRow}>
            <Pressable style={[styles.rateBtn, styles.rateBad]} onPress={() => handleRate(false)}>
              <Text style={styles.rateEmoji}>😅</Text>
              <Text style={styles.rateText}>Needs practice</Text>
            </Pressable>
            <Pressable style={[styles.rateBtn, styles.rateGood]} onPress={() => handleRate(true)}>
              <Text style={styles.rateEmoji}>✅</Text>
              <Text style={styles.rateText}>Got it!</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}

      {showFeedback && aiScore !== null && (
        <Animated.View entering={FadeIn.duration(300)} style={styles.aiFeedbackCard}>
          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>Accuracy Score</Text>
            <Text style={[styles.scorePct, { color: aiScore >= 70 ? theme.colors.success : theme.colors.error }]}>
              {aiScore}%
            </Text>
          </View>
          {aiFeedback && <Text style={styles.aiFeedbackText}>{aiFeedback}</Text>}
          {aiEncouragement && <Text style={styles.aiEncouragement}>{aiEncouragement}</Text>}
          <Pressable style={styles.continueBtn} onPress={handleFinishWithScore}>
            <Text style={styles.continueBtnText}>Continue</Text>
          </Pressable>
        </Animated.View>
      )}

      {showFeedback && aiScore === null && (
        <Animated.View entering={FadeIn.duration(300)} style={styles.fallbackSection}>
          <Text style={styles.fallbackText}>Couldn't reach the server. How did you do?</Text>
          <View style={styles.ratingRow}>
            <Pressable style={[styles.rateBtn, styles.rateBad]} onPress={() => handleRate(false)}>
              <Text style={styles.rateEmoji}>😅</Text>
              <Text style={styles.rateText}>Needs practice</Text>
            </Pressable>
            <Pressable style={[styles.rateBtn, styles.rateGood]} onPress={() => handleRate(true)}>
              <Text style={styles.rateEmoji}>✅</Text>
              <Text style={styles.rateText}>Got it!</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: theme.spacing.lg, gap: theme.spacing.xl, flexGrow: 1 },

  promptCard: {
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    borderWidth: 1.5,
    borderColor: theme.colors.primaryLight,
    gap: theme.spacing.md,
    ...theme.shadows.sm,
  },
  instruction: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  english: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
    lineHeight: 34,
  },
  micHint: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    lineHeight: 18,
  },

  revealBtn: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
    gap: theme.spacing.md,
  },
  revealIcon: { fontSize: 36 },
  revealText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.weights.medium,
    textAlign: 'center',
  },

  answerCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    borderWidth: 2,
    borderColor: theme.colors.success,
    gap: theme.spacing.md,
    ...theme.shadows.md,
  },
  answerLabel: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.success,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  spanishSentence: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
    lineHeight: 30,
  },
  pronunciation: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  hearBtn: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.primaryLight,
    marginTop: theme.spacing.xs,
  },
  hearText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.weights.semibold,
  },

  recordSection: { gap: theme.spacing.md, alignItems: 'center' },

  micBtn: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
    ...theme.shadows.md,
    borderWidth: 3,
    borderColor: theme.colors.primaryDark,
  },
  micBtnActive: {
    backgroundColor: theme.colors.error,
    borderColor: theme.colors.errorDark,
  },
  micIcon: { fontSize: 36 },
  micLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.weights.bold,
  },

  transcriptBox: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    width: '100%',
    gap: 4,
  },
  transcriptLabel: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textMuted,
    textTransform: 'uppercase',
  },
  transcriptText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text,
    fontStyle: 'italic',
  },

  aiBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.primaryDark,
    minHeight: 48,
    justifyContent: 'center',
    width: '100%',
  },
  aiBtnText: {
    color: theme.colors.textInverse,
    fontWeight: theme.typography.weights.bold,
    fontSize: theme.typography.sizes.base,
  },

  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  loadingText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },

  sttUnavailable: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
    textAlign: 'center',
    fontStyle: 'italic',
  },

  orDivider: {
    textAlign: 'center',
    color: theme.colors.textMuted,
    fontSize: theme.typography.sizes.sm,
  },

  ratingRow: { flexDirection: 'row', gap: theme.spacing.md, width: '100%' },
  rateBtn: {
    flex: 1,
    alignItems: 'center',
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
    borderWidth: 2,
    borderBottomWidth: 4,
  },
  rateBad: {
    backgroundColor: '#FFF1F2',
    borderColor: theme.colors.error,
    borderBottomColor: '#DC143C',
  },
  rateGood: {
    backgroundColor: '#F0FDF4',
    borderColor: theme.colors.success,
    borderBottomColor: '#15803D',
  },
  rateEmoji: { fontSize: 28 },
  rateText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
    textAlign: 'center',
  },

  aiFeedbackCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    borderWidth: 1.5,
    borderColor: theme.colors.primaryLight,
    gap: theme.spacing.md,
    ...theme.shadows.sm,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scoreLabel: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  scorePct: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.black,
  },
  aiFeedbackText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text,
    lineHeight: 22,
  },
  aiEncouragement: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  continueBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.primaryDark,
  },
  continueBtnText: {
    color: theme.colors.textInverse,
    fontWeight: theme.typography.weights.extrabold,
    fontSize: theme.typography.sizes.base,
  },
  fallbackSection: { gap: theme.spacing.md, width: '100%' },
  fallbackText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textMuted,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
