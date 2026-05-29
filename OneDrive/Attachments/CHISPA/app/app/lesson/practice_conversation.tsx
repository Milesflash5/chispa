import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { SafeLayout } from '@/components/layout/SafeLayout';
import { theme } from '@/utils/theme';
import { useUserStore } from '@/stores/userStore';
import { conversationTurn, conversationDebrief } from '@/services/api';
import { completeLessonRecord } from '@/services/database';
import { speak } from '@/services/tts';
import { CEFRLevel } from '@/types';

interface Message {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  translation?: string;
  coaching?: string;
}

function parseCoaching(text: string): { content: string; coaching: string | undefined } {
  const match = text.match(/\[💡 Coaching: ([^\]]+)\]/);
  if (!match) return { content: text.trim(), coaching: undefined };
  const coaching = match[1].trim();
  const content = text.replace(/\[💡 Coaching:[^\]]+\]/, '').trim();
  return { content, coaching };
}

const SCRIPTED: Record<CEFRLevel, { message: string; translation: string; coaching?: string }[]> = {
  A1: [
    { message: '¡Hola! Me llamo Carlos. ¿Cómo te llamas?', translation: 'Hello! My name is Carlos. What\'s your name?', coaching: '"Me llamo" = "My name is" (literally: I call myself). Use it to introduce yourself.' },
    { message: '¡Mucho gusto! ¿De dónde eres?', translation: 'Nice to meet you! Where are you from?', coaching: '"Mucho gusto" = "Nice to meet you." A key greeting phrase for any introduction.' },
    { message: '¡Qué interesante! ¿Cuántos años tienes?', translation: 'How interesting! How old are you?', coaching: 'Spanish uses "tener" (to have) for age: "tengo veinte años" = I\'m twenty.' },
    { message: '¿Hablas otros idiomas?', translation: 'Do you speak other languages?', coaching: '"Hablas" is the tú (informal you) form of "hablar" (to speak). -as ending = tú.' },
    { message: '¡Perfecto! Ha sido un placer hablar contigo. ¡Hasta luego!', translation: 'Perfect! It\'s been a pleasure talking with you. Goodbye!', coaching: '"Hasta luego" = See you later. "Hasta pronto" = See you soon. "Adiós" = Goodbye (final).' },
  ],
  A2: [
    { message: '¡Hola! ¿Qué tal tu día?', translation: 'Hello! How is your day going?', coaching: '"¿Qué tal?" is an informal "How\'s it going?" — more casual than "¿Cómo estás?".' },
    { message: '¿A qué hora te levantas normalmente por las mañanas?', translation: 'What time do you normally wake up in the mornings?', coaching: '"Levantarse" is a reflexive verb. "Me levanto" = I get up. The "me" is the reflexive pronoun.' },
    { message: '¿Y qué desayunas generalmente?', translation: 'And what do you generally have for breakfast?', coaching: '"Desayunar" means both "to have breakfast" and "to eat breakfast." Very common in daily talk.' },
    { message: '¿Trabajas o estudias?', translation: 'Do you work or study?', coaching: 'Notice no subject pronoun — Spanish often drops "tú" because the -as verb ending already tells you it\'s "you".' },
    { message: '¡Qué bien! ¿Cuáles son tus hobbies o pasatiempos?', translation: 'Great! What are your hobbies or pastimes?', coaching: '"¡Qué bien!" = "How great!" The "qué + adjective" pattern is great for exclamations.' },
    { message: '¡Interesante! Ha sido estupendo hablar contigo. ¡Hasta la próxima!', translation: 'Interesting! It\'s been great talking with you. Until next time!', coaching: '"Hasta la próxima" = Until next time. "La próxima (vez)" = next time.' },
  ],
  B1: [
    { message: '¡Buenas! ¿Cómo te ha ido esta semana?', translation: 'Hey! How has your week been?', coaching: '"¿Cómo te ha ido?" uses the present perfect (ha ido) — for recent past events that still feel relevant.' },
    { message: '¿Qué haces normalmente en tu tiempo libre?', translation: 'What do you normally do in your free time?', coaching: '"Normalmente" is a great frequency adverb. Others: siempre, a veces, nunca, generalmente.' },
    { message: '¿Has viajado a algún país hispanohablante?', translation: 'Have you traveled to any Spanish-speaking country?', coaching: '"¿Has + past participle?" is the present perfect for experiences: "¿Has comido paella?" = Have you eaten paella?' },
    { message: '¿Qué aspectos del español te resultan más difíciles?', translation: 'Which aspects of Spanish do you find most difficult?', coaching: '"Resultar" + adjective is a useful construction: "me resulta difícil" = I find it difficult.' },
    { message: '¡Sigue practicando y llegarás muy lejos!', translation: 'Keep practicing and you\'ll go far!', coaching: '"Sigue + gerundio" = Keep doing something. "Sigue hablando" = Keep talking.' },
  ],
  B2: [
    { message: '¡Hola! ¿Qué opinas sobre el aprendizaje de idiomas en la era digital?', translation: 'Hello! What do you think about language learning in the digital age?', coaching: '"¿Qué opinas sobre...?" = What do you think about...? More formal than "¿Qué piensas?".' },
    { message: '¿Crees que es mejor aprender un idioma de forma inmersiva o en clases tradicionales?', translation: 'Do you think it\'s better to learn a language through immersion or in traditional classes?', coaching: '"¿Crees que...?" + indicative for facts, + subjunctive for doubt/opinion.' },
    { message: '¿Qué diferencias culturales has notado entre los hispanohablantes?', translation: 'What cultural differences have you noticed among Spanish speakers?', coaching: '"Hispanohablante" = Spanish speaker. Knowing these compound nouns sounds very natural.' },
    { message: '¡Muy bien argumentado!', translation: 'Well argued!', coaching: '"Argumentar" = to argue (in the debate sense, not fight). "Bien argumentado" is a nice compliment.' },
  ],
  C1: [
    { message: '¡Bienvenido! ¿Qué te llevó a aprender español a un nivel tan avanzado?', translation: 'Welcome! What led you to learn Spanish at such an advanced level?', coaching: '"¿Qué te llevó a...?" = What led you to...? An elegant way to ask about motivation.' },
    { message: '¿Cómo describirías los matices entre el español peninsular y el latinoamericano?', translation: 'How would you describe the nuances between Peninsular and Latin American Spanish?', coaching: '"Describirías" is the conditional — used for hypothetical questions. "¿Cómo lo harías?" = How would you do it?' },
    { message: '¿Qué obras literarias en español te han marcado más?', translation: 'Which Spanish literary works have impacted you the most?', coaching: '"Marcar" here means to leave a mark/impact. "Me ha marcado mucho" = It\'s really affected me.' },
  ],
  C2: [
    { message: '¡Es un placer conocerte! ¿Hay algún registro lingüístico del español que todavía te resulte desafiante?', translation: 'A pleasure to meet you! Is there any linguistic register in Spanish that you still find challenging?', coaching: '"Registro lingüístico" = linguistic register (formal vs. casual speech). A C2-level concept.' },
    { message: '¿Cómo percibes la evolución del español como lengua global?', translation: 'How do you perceive the evolution of Spanish as a global language?', coaching: '"Percibir" is more sophisticated than "ver" or "notar" for expressing perception or awareness.' },
  ],
};

function getScripted(level: CEFRLevel): { message: string; translation: string }[] {
  return SCRIPTED[level] ?? SCRIPTED.A1;
}

export default function PracticeConversationScreen() {
  const { user, addXP } = useUserStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [finished, setFinished] = useState(false);
  const [debrief, setDebrief] = useState<string | null>(null);
  const [scriptIndex, setScriptIndex] = useState(0);
  const [startTime] = useState(Date.now());
  const listRef = useRef<FlatList>(null);
  const scriptedLines = useRef(getScripted(user?.cefrLevel ?? 'A1'));

  useEffect(() => {
    const first = scriptedLines.current[0];
    if (first) {
      setMessages([{
        id: '0',
        role: 'assistant',
        content: first.message,
        translation: first.translation,
      }]);
      setScriptIndex(1);
      speak(first.message);
    }
  }, []);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }, []);

  const addMessage = useCallback((msg: Message) => {
    setMessages((prev) => [...prev, msg]);
    scrollToBottom();
  }, [scrollToBottom]);

  const handleSend = useCallback(async () => {
    if (!inputText.trim() || loading || finished) return;

    const userMsg: Message = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: inputText.trim(),
    };
    addMessage(userMsg);
    setInputText('');
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      const history = messages.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));
      const result = await conversationTurn(
        'Carlos',
        inputText.trim(),
        history,
        user?.cefrLevel ?? 'A1'
      );

      const { content: replyContent, coaching: replyCoaching } = parseCoaching(result.reply);
      addMessage({
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: replyContent,
        coaching: replyCoaching,
      });
      speak(replyContent);
    } catch {
      const scripted = scriptedLines.current[scriptIndex];
      if (scripted) {
        addMessage({
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: scripted.message,
          translation: scripted.translation,
        });
        speak(scripted.message);
        setScriptIndex((i) => Math.min(i + 1, scriptedLines.current.length - 1));
      }
    } finally {
      setLoading(false);
    }
  }, [inputText, loading, finished, messages, scriptIndex, addMessage, user]);

  const handleFinish = useCallback(async () => {
    if (messages.length < 3) {
      Alert.alert('Keep going!', 'Have a few more exchanges before finishing.');
      return;
    }

    setFinished(true);
    setLoading(true);

    const duration = Math.round((Date.now() - startTime) / 1000);
    const userTurns = messages.filter((m) => m.role === 'user').length;
    const xpEarned = Math.min(50 + userTurns * 5, 100);

    try {
      await addXP(xpEarned);
      await completeLessonRecord(
        'practice_conversation',
        userTurns,
        userTurns,
        xpEarned,
        duration,
        'conversation'
      );
    } catch {
      // Non-fatal
    }

    try {
      const history = messages.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));
      const result = await conversationDebrief(history, user?.cefrLevel ?? 'A1');
      setDebrief(result.encouragement ?? '¡Buen trabajo!');
    } catch {
      setDebrief(`Great conversation! You had ${userTurns} exchanges in Spanish. You earned ${xpEarned} XP. ¡Muy bien!`);
    } finally {
      setLoading(false);
    }
  }, [messages, startTime, addXP, user]);

  const handleExit = () => {
    if (!finished && messages.length > 1) {
      Alert.alert('Leave Conversation?', 'Your progress won\'t be saved.', [
        { text: 'Stay', style: 'cancel' },
        { text: 'Leave', style: 'destructive', onPress: () => router.back() },
      ]);
    } else {
      router.back();
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    return (
      <Animated.View entering={FadeIn.duration(300)} style={styles.messageWrapper}>
        <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAssistant]}>
          {!isUser && <Text style={styles.senderName}>🤖 Carlos</Text>}
          <Text style={[styles.bubbleText, isUser && styles.bubbleTextUser]}>
            {item.content}
          </Text>
          {item.translation && !isUser && (
            <Text style={styles.translation}>{item.translation}</Text>
          )}
        </View>
        {item.coaching && !isUser && (
          <View style={styles.coachingBubble}>
            <Text style={styles.coachingText}>💡 {item.coaching}</Text>
          </View>
        )}
      </Animated.View>
    );
  };

  if (debrief) {
    return (
      <SafeLayout edges={['top', 'left', 'right', 'bottom']}>
        <Animated.View entering={SlideInDown.duration(400)} style={styles.debriefContainer}>
          <Text style={styles.debriefEmoji}>🎉</Text>
          <Text style={styles.debriefTitle}>Conversation Complete!</Text>
          <Text style={styles.debriefText}>{debrief}</Text>
          <View style={styles.debriefStats}>
            <Text style={styles.debriefStat}>
              💬 {messages.filter((m) => m.role === 'user').length} exchanges
            </Text>
            <Text style={styles.debriefStat}>
              ⭐ +{Math.min(50 + messages.filter((m) => m.role === 'user').length * 5, 100)} XP
            </Text>
          </View>
          <Pressable style={styles.doneBtn} onPress={() => router.replace('/(tabs)/practice')}>
            <Text style={styles.doneBtnText}>Back to Practice</Text>
          </Pressable>
        </Animated.View>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable onPress={handleExit} style={styles.exitBtn} hitSlop={8}>
          <Text style={styles.exitText}>✕</Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>💬 Conversation</Text>
          <Text style={styles.headerSub}>Chat with Carlos in Spanish</Text>
        </View>
        <Pressable
          style={[styles.finishBtn, finished && styles.finishBtnDisabled]}
          onPress={handleFinish}
          disabled={finished || loading}
        >
          <Text style={styles.finishBtnText}>Finish</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={scrollToBottom}
          showsVerticalScrollIndicator={false}
        />

        {loading && (
          <View style={styles.typingIndicator}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text style={styles.typingText}>Carlos is typing...</Text>
          </View>
        )}

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Type in Spanish..."
            placeholderTextColor={theme.colors.textMuted}
            multiline
            maxLength={300}
            editable={!loading && !finished}
            returnKeyType="send"
            blurOnSubmit={false}
            onSubmitEditing={handleSend}
          />
          <Pressable
            style={[styles.sendBtn, (!inputText.trim() || loading) && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim() || loading}
          >
            <Text style={styles.sendIcon}>➤</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeLayout>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    gap: theme.spacing.md,
  },
  exitBtn: {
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
  headerCenter: { flex: 1 },
  headerTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.text,
  },
  headerSub: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textSecondary,
    marginTop: 1,
  },
  finishBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
  },
  finishBtnDisabled: {
    backgroundColor: theme.colors.borderLight,
  },
  finishBtnText: {
    color: theme.colors.textInverse,
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.bold,
  },
  messageList: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    gap: 4,
  },
  bubbleAssistant: {
    backgroundColor: theme.colors.surface,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderTopLeftRadius: 4,
    ...theme.shadows.sm,
  },
  bubbleUser: {
    backgroundColor: theme.colors.primary,
    alignSelf: 'flex-end',
    borderTopRightRadius: 4,
  },
  senderName: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textMuted,
    marginBottom: 2,
  },
  bubbleText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text,
    lineHeight: 22,
  },
  bubbleTextUser: {
    color: theme.colors.textInverse,
  },
  translation: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 4,
  },
  messageWrapper: {
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
  },
  coachingBubble: {
    backgroundColor: theme.colors.primaryFaint,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.primary,
    maxWidth: '85%',
    alignSelf: 'flex-start',
  },
  coachingText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.primary,
    lineHeight: 17,
    fontStyle: 'italic',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.sm,
  },
  typingText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  inputRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? theme.spacing.xl : theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text,
    maxHeight: 100,
    backgroundColor: theme.colors.background,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: theme.colors.borderLight,
  },
  sendIcon: {
    fontSize: 18,
    color: theme.colors.textInverse,
  },
  debriefContainer: {
    flex: 1,
    padding: theme.spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.spacing.xl,
  },
  debriefEmoji: { fontSize: 80 },
  debriefTitle: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.text,
    textAlign: 'center',
  },
  debriefText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 300,
  },
  debriefStats: {
    flexDirection: 'row',
    gap: theme.spacing.xl,
  },
  debriefStat: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  doneBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.xxxl,
    paddingVertical: theme.spacing.lg,
    borderBottomWidth: 4,
    borderBottomColor: theme.colors.primaryDark,
    ...theme.shadows.md,
  },
  doneBtnText: {
    color: theme.colors.textInverse,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.extrabold,
  },
});
