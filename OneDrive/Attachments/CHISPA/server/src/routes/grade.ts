import { Router, Request, Response } from 'express';
import Anthropic from '@anthropic-ai/sdk';

export const gradeRouter = Router();

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

gradeRouter.post('/grade-sentence', async (req: Request, res: Response) => {
  const { english, userSpanish, cefrLevel } = req.body as {
    english?: string;
    userSpanish?: string;
    cefrLevel?: string;
  };

  if (!english || !userSpanish || !cefrLevel) {
    res.status(400).json({ error: 'Missing required fields: english, userSpanish, cefrLevel' });
    return;
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      system: `You are a Spanish language teacher grading student translations at the ${cefrLevel} CEFR level.
Be encouraging, accurate, and brief. Respond only with valid JSON — no markdown, no explanation outside the JSON.`,
      messages: [
        {
          role: 'user',
          content: `English original: "${english}"
Student's Spanish: "${userSpanish}"

Grade this translation. Respond with this exact JSON structure:
{
  "correct": boolean,
  "score": number (0-100),
  "feedback": "specific 1-sentence explanation of what was right or wrong",
  "correction": "the best Spanish translation (include even if correct, as confirmation)",
  "encouragement": "a short, genuine motivating phrase"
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
    console.error('grade-sentence error:', err);
    res.status(500).json({ error: 'Failed to grade sentence' });
  }
});
