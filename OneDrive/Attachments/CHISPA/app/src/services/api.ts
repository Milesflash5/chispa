import {
  GradeResponse,
  PlacementAnswer,
  PlacementResult,
  SpeakingFeedbackResponse,
  ConversationDebriefResponse,
} from '@/types';

const BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');

async function post<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(`${BASE_URL}/api${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error((err as { error?: string }).error ?? `HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function gradeSentence(
  english: string,
  userSpanish: string,
  cefrLevel: string
): Promise<GradeResponse> {
  return post<GradeResponse>('/grade-sentence', { english, userSpanish, cefrLevel });
}

export async function evaluatePlacement(
  answers: PlacementAnswer[]
): Promise<PlacementResult> {
  return post<PlacementResult>('/placement-evaluate', { answers });
}

export async function conversationTurn(
  role: string,
  userMessage: string,
  history: { role: 'user' | 'assistant'; content: string }[],
  cefrLevel: string
): Promise<{ reply: string }> {
  return post<{ reply: string }>('/conversation-turn', {
    role,
    userMessage,
    history,
    cefrLevel,
  });
}

export async function conversationDebrief(
  history: { role: 'user' | 'assistant'; content: string }[],
  cefrLevel: string
): Promise<ConversationDebriefResponse> {
  return post<ConversationDebriefResponse>('/conversation-debrief', { history, cefrLevel });
}

export async function getSpeakingFeedback(
  prompt: string,
  transcript: string,
  english: string,
  cefrLevel: string,
  type: 'word' | 'sentence' = 'word'
): Promise<SpeakingFeedbackResponse> {
  return post<SpeakingFeedbackResponse>('/speaking-feedback', {
    prompt,
    transcript,
    english,
    cefrLevel,
    type,
  });
}

export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE_URL}/api/health`, { method: 'GET' });
    return res.ok;
  } catch {
    return false;
  }
}
