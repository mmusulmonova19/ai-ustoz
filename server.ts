import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type, type GenerateContentResponse } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message:
        "Gemini API kaliti yaroqsiz yoki ruxsat berilmagan. Settings > Secrets bo'limini tekshiring.",
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message:
        "Hozircha so'rovlar limiti tugadi. Biroz kutib, qayta urinib ko'ring.",
    };
  }
  return {
    status: 500,
    message:
      "Ma'ruzani tahlil qilishda xatolik yuz berdi. Iltimos, qayta urinib ko'ring.",
  };
}

interface AnalyzeRequestBody {
  title?: string;
  text?: string;
  pdfBase64?: string;
  fileName?: string;
}

interface AskRequestBody {
  topicTitle?: string;
  topicContext?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  question?: string;
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as AnalyzeRequestBody;
      const rawText = typeof body.text === 'string' ? body.text.trim() : '';
      const pdfBase64 = typeof body.pdfBase64 === 'string' ? body.pdfBase64.trim() : '';
      const customTitle = typeof body.title === 'string' ? body.title.trim() : '';
      const fileName = typeof body.fileName === 'string' ? body.fileName.trim() : '';

      if (!pdfBase64 && rawText.length < 40) {
        res.status(400).json({
          error: "Kamida 40 ta belgidan iborat ma'ruza matnini kiriting yoki PDF yuklang.",
        });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "Serverda GEMINI_API_KEY sozlanmagan. Iltimos, Settings > Secrets panelida API kalitni tekshiring.",
        });
        return;
      }

      const instruction = `Sen tajribali universitet o'qituvchisi va metodistsan. Talaba bergan ma'ruza matni yoki PDF hujjati asosida o'quv materiallarini tuzib ber.

QOIDALAR:
1. Barcha matnlar faqat o'zbek tilida (lotin alifbosida) bo'lsin. Emoji va ortiqcha shiorlar ishlatma.
2. Javob faqat berilgan ma'ruza mazmuniga tayansin, tashqi taxminlar qo'shma.
3. "summary" bo'limi 2 ta qisqa, tushunarli xatboshidan iborat bo'lsin.
4. "keyPoints" 4 ta eng muhim fikrni qisqa jumlada bersin.
5. "terms" bo'limida 5-7 ta asosiy atama va ularning aniq ta'rifi bo'lsin.
6. "flashcards" bo'limida 6-8 ta o'zini sinash kartasi (old tomoni savol/atama, orqa tomoni lo'nda javob) bo'lsin.
7. "questions" bo'limida ANIQ 10 ta test savoli bo'lsin. Har bir savolda 4 ta variant (options), to'g'ri javob indeksi (0..3), mavzu qismi (subtopic — 2-4 xil kichik bo'lim nomlariga guruhlangan) va xato javobni tushuntiruvchi lo'nda "explanation" bo'lsin.
8. "sourceContext" maydonida keyinchalik talaba savollariga javob berish uchun ma'ruzaning barcha asosiy faktlari va ta'riflarini jamlagan ixcham matn (1500-2500 belgi) qaytar.
9. "suggestedQuestions" maydonida talaba Ustozdan so'rashi mumkin bo'lgan 3 ta tabiiy savol ber.`;

      const parts: Array<
        { text: string } | { inlineData: { mimeType: string; data: string } }
      > = [];

      if (pdfBase64) {
        const cleanedBase64 = pdfBase64.replace(/^data:application\/pdf;base64,/i, '');
        parts.push({
          inlineData: {
            mimeType: 'application/pdf',
            data: cleanedBase64,
          },
        });
      }

      const promptLines = [
        customTitle ? `Talaba ko'rsatgan mavzu nomi: ${customTitle}` : '',
        fileName ? `Yuklangan fayl nomi: ${fileName}` : '',
        rawText ? `Ma'ruza matni:\n${rawText.slice(0, 60000)}` : "Yuklangan PDF ma'ruzani to'liq tahlil qil.",
      ]
        .filter(Boolean)
        .join('\n\n');

      parts.push({ text: promptLines });

      const response: GenerateContentResponse = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          systemInstruction: instruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              keyPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              terms: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    definition: { type: Type.STRING },
                  },
                  required: ['term', 'definition'],
                },
              },
              flashcards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    front: { type: Type.STRING },
                    back: { type: Type.STRING },
                  },
                  required: ['front', 'back'],
                },
              },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    subtopic: { type: Type.STRING },
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: [
                    'subtopic',
                    'question',
                    'options',
                    'correctIndex',
                    'explanation',
                  ],
                },
              },
              sourceContext: { type: Type.STRING },
              suggestedQuestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'title',
              'summary',
              'keyPoints',
              'terms',
              'flashcards',
              'questions',
              'sourceContext',
              'suggestedQuestions',
            ],
          },
        },
      });

      const rawJson = (response.text ?? '').trim();
      if (!rawJson) {
        res.status(502).json({
          error: "Modeldan bo'sh javob qaytdi. Iltimos, qayta urinib ko'ring.",
        });
        return;
      }

      const parsed = JSON.parse(rawJson) as {
        title?: string;
        summary?: string;
        keyPoints?: string[];
        terms?: Array<{ term: string; definition: string }>;
        flashcards?: Array<{ front: string; back: string }>;
        questions?: Array<{
          subtopic: string;
          question: string;
          options: string[];
          correctIndex: number;
          explanation: string;
        }>;
        sourceContext?: string;
        suggestedQuestions?: string[];
      };

      const sanitizedQuestions = (parsed.questions ?? [])
        .filter(
          (q) =>
            q &&
            typeof q.question === 'string' &&
            Array.isArray(q.options) &&
            q.options.length >= 2
        )
        .slice(0, 10)
        .map((q, idx) => {
          const safeOptions = q.options.slice(0, 4);
          const safeIndex =
            typeof q.correctIndex === 'number' &&
            q.correctIndex >= 0 &&
            q.correctIndex < safeOptions.length
              ? q.correctIndex
              : 0;
          return {
            id: `q_${Date.now()}_${idx + 1}`,
            subtopic: q.subtopic?.trim() || 'Asosiy tushunchalar',
            question: q.question.trim(),
            options: safeOptions,
            correctIndex: safeIndex,
            explanation:
              q.explanation?.trim() ||
              "To'g'ri javob ma'ruza matnidagi asosiy ta'rifga asoslanadi.",
          };
        });

      if (sanitizedQuestions.length === 0) {
        res.status(502).json({
          error:
            "Ma'ruzadan test savollarini ajratib bo'lmadi. Matnni aniqroq ko'rinishda yuklab ko'ring.",
        });
        return;
      }

      const topicId = `topic_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const sourceLabel = fileName
        ? `PDF · ${fileName}`
        : "Matnli ma'ruza";

      const resultTopic = {
        id: topicId,
        title:
          customTitle ||
          parsed.title?.trim() ||
          (fileName ? fileName.replace(/\.pdf$/i, '') : "Yangi ma'ruza"),
        sourceLabel,
        createdAt: new Date().toISOString(),
        summary: parsed.summary?.trim() || '',
        keyPoints: (parsed.keyPoints ?? []).slice(0, 6),
        terms: (parsed.terms ?? []).slice(0, 10),
        flashcards: (parsed.flashcards ?? []).slice(0, 10).map((fc, idx) => ({
          id: `fc_${Date.now()}_${idx + 1}`,
          front: fc.front,
          back: fc.back,
        })),
        questions: sanitizedQuestions,
        sourceContext:
          parsed.sourceContext?.trim() ||
          rawText.slice(0, 6000) ||
          parsed.summary?.trim() ||
          '',
        suggestedQuestions: (parsed.suggestedQuestions ?? []).slice(0, 3),
      };

      res.json({ topic: resultTopic });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ask', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as AskRequestBody;
      const question = typeof body.question === 'string' ? body.question.trim() : '';
      const topicTitle = typeof body.topicTitle === 'string' ? body.topicTitle.trim() : '';
      const topicContext = typeof body.topicContext === 'string' ? body.topicContext.trim() : '';
      const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

      if (!question) {
        res.status(400).json({ error: 'Savol matnini kiriting.' });
        return;
      }

      if (!topicContext) {
        res.status(400).json({
          error: "Avval mavzu tanlang yoki ma'ruza yuklang.",
        });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "Serverda GEMINI_API_KEY sozlanmagan. Iltimos, Settings > Secrets panelida API kalitni tekshiring.",
        });
        return;
      }

      const systemInstruction = `Sen "AI Ustoz" — talabaga faqat yuklangan ma'ruza mavzusi doirasida yordam beradigan aniq va samimiy o'qituvchisan.

QOIDALAR:
1. Faqat o'zbek tilida (lotin alifbosida) javob ber. Emoji ishlatma.
2. Javobing FAQAT quyidagi ma'ruza materialiga tayansin. Agar talabaning savoli ushbu ma'ruzada yoritilmagan bo'lsa, buni ochiq ayt: "Bu savol yuklangan ma'ruzada yoritilmagan" deb tushuntir va mavzuga bog'liq qismini taklif qil.
3. Qisqa, ravon va o'quvchiga tushunarli tilda yoz (odatda 2-4 jumla).

MAVZU NOMI: ${topicTitle}
MA'RUZA MATERIALI:
${topicContext.slice(0, 24000)}`;

      const historyText = history
        .map((m) => `${m.role === 'user' ? 'Talaba' : 'Ustoz'}: ${m.content}`)
        .join('\n');

      const prompt = historyText
        ? `Oldingi suhbat:\n${historyText}\n\nTalabaning yangi savoli: ${question}`
        : question;

      const response: GenerateContentResponse = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      const answer = (response.text ?? '').trim();
      if (!answer) {
        res.status(502).json({
          error: "Javob olib bo'lmadi. Qayta urinib ko'ring.",
        });
        return;
      }

      res.json({ answer });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (
      err &&
      typeof err === 'object' &&
      'type' in err &&
      (err as { type?: string }).type === 'entity.too.large'
    ) {
      res.status(413).json({
        error: 'Yuklangan fayl hajmi juda katta. 12 MB dan kichik PDF tanlang.',
      });
      return;
    }
    next(err);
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
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Ustoz server listening on http://localhost:${PORT}`);
  });
}

startServer();
