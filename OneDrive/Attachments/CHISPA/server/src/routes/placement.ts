import { Router, Request, Response } from 'express';
import Anthropic from '@anthropic-ai/sdk';

export const placementRouter = Router();

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface AnswerRecord {
  questionId: string;
  level: string;
  correct: boolean;
}

placementRouter.post('/placement-evaluate', async (req: Request, res: Response) => {
  const { answers } = req.body as { answers?: AnswerRecord[] };

  if (!answers || !Array.isArray(answers) || answers.length === 0) {
    res.status(400).json({ error: 'Missing or empty answers array' });
    return;
  }

  const byLevel: Record<string, { correct: number; total: number }> = {};
  for (const a of answers) {
    if (!byLevel[a.level]) byLevel[a.level] = { correct: 0, total: 0 };
    byLevel[a.level].total++;
    if (a.correct) byLevel[a.level].correct++;
  }

  const summary = Object.entries(byLevel)
    .map(([level, stats]) => {
      const pct = Math.round((stats.correct / stats.total) * 100);
      return `${level}: ${stats.correct}/${stats.total} correct (${pct}%)`;
    })
    .join('\n');

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 600,
      system: `You are a CEFR language assessment expert. Analyze placement test results and assign the appropriate starting level.
Respond only with valid JSON — no markdown, no text outside the JSON.`,
      messages: [
        {
          role: 'user',
          content: `Placement test accuracy by CEFR level:
${summary}

Determine the learner's appropriate starting CEFR level (where they should begin studying) and provide a personalized explanation.

Rules:
- Place them at the highest level where they scored >= 60%
- If they scored < 60% at A1, still place them at A1
- Never place above B2 without C1/C2 data

Respond with this exact JSON:
{
  "cefrLevel": "A1" | "A2" | "B1" | "B2" | "C1",
  "explanation": "2-3 warm, personal sentences about what this level means and what they'll work on",
  "strengths": ["specific strength based on their answers"],
  "focusAreas": ["area to improve 1", "area to improve 2"]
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
    console.error('placement-evaluate error:', err);
    res.status(500).json({ error: 'Failed to evaluate placement' });
  }
});
