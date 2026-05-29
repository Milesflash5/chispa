import { Router, Request, Response } from 'express';
import Anthropic from '@anthropic-ai/sdk';

export const speakingRouter = Router();

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

speakingRouter.post('/speaking-feedback', async (req: Request, res: Response) => {
  const { prompt, transcript, english, cefrLevel, type } = req.body as {
    prompt?: string;
    transcript?: string;
    english?: string;
    cefrLevel?: string;
    type?: 'word' | 'sentence';
  };

  if (!prompt || !transcript || !cefrLevel) {
    res.status(400).json({ error: 'Missing required fields: prompt, transcript, cefrLevel' });
    return;
  }

  const isWord = type === 'word';

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 300,
      system: `You are an encouraging Spanish pronunciation and speaking coach evaluating a ${cefrLevel} learner.
Be specific and motivating. Respond only with valid JSON.`,
      messages: [
        {
          role: 'user',
          content: `Target ${isWord ? 'word' : 'sentence'}: "${prompt}"${english ? ` (means: "${english}")` : ''}
Learner said: "${transcript}"

Evaluate their ${isWord ? 'pronunciation' : 'grammar, vocabulary, and fluency'} and respond:
{
  "score": number (0-100),
  "correct": boolean (true if reasonably correct),
  "feedback": "specific 1-sentence feedback on what to improve",
  "phonetic": "${isWord ? 'pronunciation guide like: EH-leh-FAN-teh (only if helpful)' : 'null'}",
  "encouragement": "a short genuine motivating phrase"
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
    console.error('speaking-feedback error:', err);
    res.status(500).json({ error: 'Failed to generate speaking feedback' });
  }
});
