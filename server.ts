import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  analyzeJourneyWithGemini,
  analyzeScamWithGemini,
  askSaathiWithGemini,
} from './src/server/geminiService.ts';
import type { LanguageCode, ScanInputType } from './src/lib/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const VALID_PAGES = [
  'index.html',
  'scan.html',
  'journey.html',
  'payment-check.html',
  'family.html',
  'assistant.html',
  'learn.html',
  'emergency.html',
];

function normalizeLang(val: unknown): LanguageCode {
  if (val === 'hi' || val === 'as') return val;
  return 'en';
}

function normalizeInputType(val: unknown): ScanInputType {
  const allowed: ScanInputType[] = [
    'sms',
    'whatsapp',
    'email',
    'url',
    'screenshot',
    'transcript',
  ];
  if (typeof val === 'string' && allowed.includes(val as ScanInputType)) {
    return val as ScanInputType;
  }
  return 'sms';
}

function handleAiError(res: express.Response, err: unknown) {
  const errorObj = err as Error & { statusCode?: number; code?: string; status?: number };
  const rawMessage = errorObj?.message || 'AI analysis service is currently unavailable.';
  const status = errorObj?.statusCode || errorObj?.status || 502;

  if (status === 403 || status === 400 || rawMessage.includes('API_KEY')) {
    return res.status(503).json({
      error:
        'Live Gemini AI service is not configured or the API key could not be verified. Check Settings -> Secrets, or use the clearly labelled Offline Demonstration Mode.',
      code: 'AI_UNAVAILABLE',
    });
  }

  if (
    status === 503 ||
    status === 429 ||
    rawMessage.includes('503') ||
    rawMessage.includes('UNAVAILABLE') ||
    rawMessage.includes('high demand')
  ) {
    return res.status(503).json({
      error:
        'Live AI is experiencing temporary high demand right now. Please try again in a few seconds, or use the clearly labelled Offline Demonstration Mode below.',
      code: 'AI_UNAVAILABLE',
    });
  }

  return res.status(status >= 400 && status < 600 ? status : 502).json({
    error: 'Could not complete live AI analysis right now. You can try again or use Offline Demonstration Mode.',
    code: errorObj?.code || 'AI_ERROR',
  });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY.trim() !== '' &&
        process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({ ok: true, aiConfigured: hasKey });
  });

  const handleScanRoute = async (req: express.Request, res: express.Response) => {
    try {
      const { text, url, inputType, language, imageBase64, imageMimeType } = req.body || {};
      const hasText = typeof text === 'string' && text.trim().length > 0;
      const hasUrl = typeof url === 'string' && url.trim().length > 0;
      const hasImage = typeof imageBase64 === 'string' && imageBase64.trim().length > 0;

      if (!hasText && !hasUrl && !hasImage) {
        return res.status(400).json({
          error: 'Please enter a message, paste a link, or upload a screenshot to analyse.',
          code: 'EMPTY_INPUT',
        });
      }

      const result = await analyzeScamWithGemini({
        text: typeof text === 'string' ? text : '',
        url: typeof url === 'string' ? url : '',
        inputType: normalizeInputType(inputType),
        language: normalizeLang(language),
        imageBase64: typeof imageBase64 === 'string' ? imageBase64 : undefined,
        imageMimeType: typeof imageMimeType === 'string' ? imageMimeType : undefined,
      });

      return res.json(result);
    } catch (err) {
      return handleAiError(res, err);
    }
  };

  const handleJourneyRoute = async (req: express.Request, res: express.Response) => {
    try {
      const { messages, language } = req.body || {};
      if (!Array.isArray(messages) || messages.every((m) => typeof m !== 'string' || !m.trim())) {
        return res.status(400).json({
          error: 'Please enter at least one or two messages from the conversation.',
          code: 'EMPTY_INPUT',
        });
      }

      const result = await analyzeJourneyWithGemini({
        messages: messages.filter((m): m is string => typeof m === 'string' && m.trim().length > 0),
        language: normalizeLang(language),
      });

      return res.json(result);
    } catch (err) {
      return handleAiError(res, err);
    }
  };

  const handleAssistantRoute = async (req: express.Request, res: express.Response) => {
    try {
      const { question, language, history } = req.body || {};
      if (typeof question !== 'string' || !question.trim()) {
        return res.status(400).json({
          error: 'Please type or speak your question first.',
          code: 'EMPTY_INPUT',
        });
      }

      const result = await askSaathiWithGemini({
        question,
        language: normalizeLang(language),
        history: Array.isArray(history) ? history : [],
      });

      return res.json({ ...result, source: 'gemini-ai' });
    } catch (err) {
      return handleAiError(res, err);
    }
  };

  app.post('/api/scan', handleScanRoute);
  app.post('/api/journey', handleJourneyRoute);
  app.post('/api/assistant', handleAssistantRoute);

  app.post('/api/gemini-proxy', async (req, res) => {
    const task = req.body?.task;
    if (task === 'scan') {
      return handleScanRoute(req, res);
    }
    if (task === 'journey') {
      return handleJourneyRoute(req, res);
    }
    if (task === 'assistant') {
      return handleAssistantRoute(req, res);
    }
    return res.status(400).json({ error: 'Unsupported proxy task.', code: 'BAD_TASK' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'mpa',
    });
    app.use(vite.middlewares);

    // Explicitly transform each of the 8 HTML pages in dev mode
    app.get(
      ['/', ...VALID_PAGES.map((p) => `/${p}`), ...VALID_PAGES.map((p) => `/${p.replace('.html', '')}`)],
      async (req, res, next) => {
        try {
          const cleanPath = req.path === '/' ? '/index.html' : req.path.endsWith('.html') ? req.path : `${req.path}.html`;
          const fileName = cleanPath.replace(/^\//, '');
          if (!VALID_PAGES.includes(fileName)) return next();

          const fullPath = path.resolve(__dirname, fileName);
          if (!fullPath.startsWith(__dirname + path.sep) || !fs.existsSync(fullPath)) {
            return next();
          }

          let template = fs.readFileSync(fullPath, 'utf-8');
          template = await vite.transformIndexHtml(req.originalUrl, template);
          res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
        } catch (e) {
          next(e);
        }
      }
    );
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      const cleanPath = req.path === '/' ? 'index.html' : req.path.replace(/^\//, '');
      const candidate = VALID_PAGES.includes(cleanPath)
        ? cleanPath
        : VALID_PAGES.includes(`${cleanPath}.html`)
        ? `${cleanPath}.html`
        : 'index.html';
      const target = path.resolve(distDir, candidate);
      if (target.startsWith(distDir + path.sep) && fs.existsSync(target)) {
        return res.sendFile(target);
      }
      return res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BachavSaathi server listening on http://localhost:${PORT}`);
  });
}

createServer();
