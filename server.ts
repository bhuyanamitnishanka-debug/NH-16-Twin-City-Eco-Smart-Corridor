import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  CORRIDOR_OVERVIEW,
  CORRIDOR_ZONES,
  PHASE_1_CLEARANCES,
  TEN_YEAR_CASHFLOW,
} from './src/data/corridorData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const CORRIDOR_KNOWLEDGE_CONTEXT = JSON.stringify(
  {
    overview: CORRIDOR_OVERVIEW,
    zones: CORRIDOR_ZONES.map((z) => ({
      index: z.index,
      id: z.id,
      name: z.name,
      locationContext: z.locationContext,
      category: z.category,
      summary: z.summary,
      specs: z.specs,
      capexCr: z.capexCr,
      opexCr: z.opexCr,
      annualRevenueCr: z.annualRevenueCr,
      paybackYears: z.paybackYears,
    })),
    tenYearCashflow: TEN_YEAR_CASHFLOW,
    phase1Clearances: PHASE_1_CLEARANCES,
  },
  null,
  2,
);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/corridor-qa', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    const { question, activeZoneId, history } = req.body ?? {};
    if (typeof question !== 'string' || !question.trim()) {
      res.status(400).json({ error: 'Please provide a valid question.' });
      return;
    }

    const activeZone = CORRIDOR_ZONES.find((z) => z.id === activeZoneId);
    const zoneContextLine = activeZone
      ? `The user is currently inspecting Zone ${activeZone.index}: ${activeZone.name} (${activeZone.locationContext}).`
      : 'The user is viewing the full 35 km NH-16 corridor overview.';

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .map((m: { role?: string; text?: string }) =>
            `${m.role === 'user' ? 'User' : 'Vasuki-Indicus-AI'}: ${String(m.text ?? '').slice(0, 400)}`,
          )
          .join('\n')
      : '';

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        'You are Vasuki-Indicus-AI, the specialist urban infrastructure, civil engineering, and PPP financial advisor for the NH-16 Twin-City Eco-Smart Corridor (Cuttack-Gopalpur to Khandagiri-Bhubaneswar, 35 km).',
        'Answer concisely, accurately, and in crisp executive language suitable for NHAI, BDA, CDA, and PPP infrastructure investors.',
        'Always cite exact figures in ₹ Crores, percentages, MWp, dB, or km/h strictly from the verified corridor knowledge pack below. Never invent numbers outside this dataset.',
        'Keep responses well-structured (2–4 concise sentences or tight bullet points) without filler.',
        '',
        'VERIFIED CORRIDOR KNOWLEDGE PACK:',
        CORRIDOR_KNOWLEDGE_CONTEXT,
      ].join('\n');

      const userPrompt = [
        zoneContextLine,
        recentHistory ? `Recent Conversation:\n${recentHistory}` : '',
        `Current Question: ${question.trim()}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const answer = response.text?.trim();
      if (!answer) {
        res.status(502).json({ error: 'Received an empty response from Gemini.' });
        return;
      }

      res.json({ answer });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to query Vasuki-Indicus-AI.';
      console.error('Corridor Q&A error:', message);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NH-16 Digital Twin server listening on http://localhost:${PORT}`);
  });
}

startServer();
