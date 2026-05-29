import { Router, Request, Response } from 'express';
import Anthropic from '@anthropic-ai/sdk';

export const conversationRouter = Router();

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const ROLE_PROMPTS: Record<string, string> = {
  waiter: 'You are a friendly waiter at a casual Spanish restaurant. The learner is ordering food.',
  coworker: 'You are a Spanish-speaking coworker in an office. Be collegial and helpful.',
  hotel_clerk: 'You are a professional hotel receptionist. Help the guest check in and answer questions.',
  shopkeeper: 'You are a market vendor selling fruits and vegetables. Be warm and chatty.',
  friend: 'You are a native Spanish speaker helping a friend practice conversation. Be natural and encouraging.',
  doctor: 'You are a Spanish-speaking doctor taking a patient history. Be calm and professional.',
};

interface HistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

conversationRouter.post('/conversation-turn', async (req: Request, res: Response) => {
  const { role, userMessage, history, cefrLevel } = req.body as {
    role?: string;
    userMessage?: string;
    history?: HistoryMessage[];
    cefrLevel?: string;
  };

  if (!role || !userMessage || !cefrLevel) {
    res.status(400).json({ error: 'Missing required fields: role, userMessage, cefrLevel' });
    return;
  }

  const rolePrompt = ROLE_PROMPTS[role] ?? ROLE_PROMPTS.friend;
  const levelNote =
    cefrLevel === 'B1'
      ? 'Use clear, moderately simple Spanish. Avoid complex subjunctive.'
      : 'Use natural, varied Spanish appropriate for an intermediate learner.';

  try {
    const messages: Anthropic.MessageParam[] = [
      ...(history ?? []).map((h) => ({
        role: h.role as 'user' | 'assistant',
        content: h.content,
      })),
      { role: 'user', content: userMessage },
    ];

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 350,
      system: `${rolePrompt} ${levelNote}

IMPORTANT: Respond in Spanish (1–3 sentences). Then add a coaching block on a new line:
[💡 Coaching: brief English tip about pronunciation, grammar, or vocabulary from this exchange — max 1 sentence]

Example format:
¡Claro! La reunión empieza a las nueve de la mañana.
[💡 Coaching: "A las" + time is the standard way to say "at [time]" in Spanish.]`,
      messages,
    });

    const content = message.content[0];
    if (content.type !== 'text') throw new Error('Unexpected content type');

    res.json({ reply: content.text.trim() });
  } catch (err) {
    console.error('conversation-turn error:', err);
    res.status(500).json({ error: 'Failed to generate conversation reply' });
  }
});

conversationRouter.post('/conversation-debrief', async (req: Request, res: Response) => {
  const { history, cefrLevel } = req.body as {
    history?: HistoryMessage[];
    cefrLevel?: string;
  };

  if (!history || !cefrLevel) {
    res.status(400).json({ error: 'Missing required fields: history, cefrLevel' });
    return;
  }

  const transcript = history
    .map((m) => `${m.role === 'user' ? 'Learner' : 'Partner'}: ${m.content}`)
    .join('\n');

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 700,
      system: `You are a Spanish language coach reviewing a conversation practice session.
Give specific, actionable feedback that will help the learner improve.
Respond only with valid JSON.`,
      messages: [
        {
          role: 'user',
          content: `Conversation transcript (CEFR level: ${cefrLevel}):
${transcript}

Provide a structured debrief in this exact JSON format:
{
  "overallScore": number (0-100),
  "whatWentWell": ["specific strength 1", "specific strength 2"],
  "errorsFound": [
    { "original": "what they said", "correction": "correct form", "explanation": "brief why" }
  ],
  "vocabularyToReview": ["word1", "word2"],
  "encouragement": "a genuine 1-2 sentence closing message"
}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== 'text') throw new Error('Unexpected content type');

    const match = content.text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('No JSON found in response');

    res.json(JSON.parse(match[0]));
  } catch (err) {
    console.error('conversation-debrief error:', err);
    res.status(500).json({ error: 'Failed to generate debrief' });
  }
});
