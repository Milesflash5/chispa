import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Keyboard,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { FillBlankData } from '@/types';
import { theme } from '@/utils/theme';
import { Button } from '@/components/ui/Button';

interface FillBlankExerciseProps {
  data: FillBlankData;
  onComplete: (correct: boolean) => void;
}

export function FillBlankExercise({ data, onComplete }: FillBlankExerciseProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const isMultipleChoice = data.variant === 'multiple_choice';

  useEffect(() => {
    setSelected(null);
    setTyped('');
    setSubmitted(false);
  }, [data]);

  // Split sentence on ___ to render the blank inline
  const parts = data.sentence.split('___');

  const checkAnswer = (answer: string): boolean => {
    const normalize = (s: string) =>
      s
        .toLowerCase()
        .trim()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, ''); // strip accents for tolerance
    return normalize(answer) === normalize(data.answer);
  };

  const handleSelectOption = (option: string) => {
    if (submitted) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelected(option);
  };

  const handleSubmit = () => {
    if (submitted) return;
    const answer = isMultipleChoice ? selected ?? '' : typed;
    if (!answer) return;

    Keyboard.dismiss();
    setSubmitted(true);
    const correct = checkAnswer(answer);
    Haptics.notificationAsync(
      correct
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error
    );
    // Small delay so user sees the result state before parent transitions
    setTimeout(() => onComplete(correct), 700);
  };

  const currentAnswer = isMultipleChoice ? selected : typed;
  const canSubmit = !!currentAnswer;

  const getOptionStyle = (option: string) => {
    if (!submitted) {
      return option === selected ? styles.optionSelected : styles.option;
    }
    if (checkAnswer(option)) return styles.optionCorrect;
    if (option === selected && !checkAnswer(option)) return styles.optionWrong;
    return styles.optionDim;
  };

  const getOptionTextStyle = (option: string) => {
    if (!submitted) {
      return option === selected ? styles.optionTextSelected : styles.optionText;
    }
    if (checkAnswer(option)) return styles.optionTextCorrect;
    if (option === selected && !checkAnswer(option)) return styles.optionTextWrong;
    return styles.optionTextDim;
  };

  return (
    <View style={styles.container}>
      {/* English hint */}
      <Text style={styles.englishHint}>{data.english}</Text>

      {/* Sentence with blank */}
      <View style={styles.sentenceContainer}>
        {parts.map((part, i) => (
          <React.Fragment key={i}>
            <Text style={styles.sentenceText}>{part}</Text>
            {i < parts.length - 1 && (
              isMultipleChoice ? (
                <View style={[
                  styles.blankBox,
                  submitted && checkAnswer(selected ?? '') && styles.blankBoxCorrect,
                  submitted && !checkAnswer(selected ?? '') && styles.blankBoxWrong,
                ]}>
                  <Text style={[
                    styles.blankText,
                    submitted && styles.blankTextFilled,
                  ]}>
                    {selected ?? '???'}
                  </Text>
                </View>
              ) : (
                <TextInput
                  ref={inputRef}
                  value={typed}
                  onChangeText={setTyped}
                  onSubmitEditing={handleSubmit}
                  returnKeyType="done"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!submitted}
                  style={[
                    styles.typedInput,
                    submitted && checkAnswer(typed) && styles.typedInputCorrect,
                    submitted && !checkAnswer(typed) && styles.typedInputWrong,
                  ]}
                  placeholder="..."
                  placeholderTextColor={theme.colors.textMuted}
                />
              )
            )}
          </React.Fragment>
        ))}
      </View>

      {data.hint && !submitted && (
        <Text style={styles.hint}>💡 {data.hint}</Text>
      )}

      {submitted && (
        <View style={[
          styles.resultBox,
          checkAnswer(currentAnswer ?? '') ? styles.resultCorrect : styles.resultWrong,
        ]}>
          <Text style={styles.resultText}>
            {checkAnswer(currentAnswer ?? '') ? '✓ Correct!' : `✗ The answer is: ${data.answer}`}
          </Text>
        </View>
      )}

      {/* Multiple choice options */}
      {isMultipleChoice && data.options && (
        <View style={styles.optionsGrid}>
          {data.options.map((option) => (
            <Pressable
              key={option}
              style={getOptionStyle(option)}
              onPress={() => handleSelectOption(option)}
              disabled={submitted}
            >
              <Text style={getOptionTextStyle(option)}>{option}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* Submit button for typed variant */}
      {!isMultipleChoice && !submitted && (
        <Button
          label="Check"
          onPress={handleSubmit}
          disabled={!canSubmit}
          fullWidth
          variant="primary"
        />
      )}

      {/* For MC, auto-submits on selection — but show Check button if not auto-submitted */}
      {isMultipleChoice && selected && !submitted && (
        <Button
          label="Check"
          onPress={handleSubmit}
          fullWidth
          variant="primary"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
  },

  englishHint: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },

  sentenceContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: theme.spacing.md,
  },

  sentenceText: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text,
    lineHeight: theme.typography.sizes.xl * 1.4,
  },

  blankBox: {
    minWidth: 80,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryFaint,
    alignItems: 'center',
  },
  blankBoxCorrect: {
    borderBottomColor: theme.colors.success,
    backgroundColor: theme.colors.successLight,
  },
  blankBoxWrong: {
    borderBottomColor: theme.colors.error,
    backgroundColor: theme.colors.errorLight,
  },
  blankText: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
  },
  blankTextFilled: {
    color: theme.colors.text,
  },

  typedInput: {
    minWidth: 100,
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    textAlign: 'center',
  },
  typedInputCorrect: { borderBottomColor: theme.colors.success },
  typedInputWrong: { borderBottomColor: theme.colors.error },

  hint: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },

  resultBox: {
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    alignItems: 'center',
  },
  resultCorrect: { backgroundColor: theme.colors.successLight },
  resultWrong: { backgroundColor: theme.colors.errorLight },
  resultText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text,
  },

  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },

  option: {
    flex: 1,
    minWidth: '45%',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  optionSelected: {
    flex: 1,
    minWidth: '45%',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.primaryFaint,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.primaryDark,
    ...theme.shadows.sm,
  },
  optionCorrect: {
    flex: 1,
    minWidth: '45%',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.successLight,
    borderWidth: 2,
    borderColor: theme.colors.success,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.successDark,
  },
  optionWrong: {
    flex: 1,
    minWidth: '45%',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.errorLight,
    borderWidth: 2,
    borderColor: theme.colors.error,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.errorDark,
  },
  optionDim: {
    flex: 1,
    minWidth: '45%',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.borderLight,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.border,
    opacity: 0.5,
  },

  optionText: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text,
  },
  optionTextSelected: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
  },
  optionTextCorrect: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.successDark,
  },
  optionTextWrong: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.errorDark,
  },
  optionTextDim: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.textMuted,
  },
});
