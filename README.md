# BachavSaathi — Your Digital Safety Companion

**Stop. Understand. Verify. Stay Safe.**

BachavSaathi is an AI-powered multipage digital safety web application designed for Indian households, senior citizens, rural communities, and first-time smartphone users.

## Eight Separate Pages

1. `index.html` — Home & Scam Overview
2. `scan.html` — Scam Check Workspace (SMS, WhatsApp, Email, URL, Screenshot, Call Transcript)
3. `journey.html` — Scam Journey Intelligence (`CONTACT → TRUST → PRESSURE → REQUEST → POTENTIAL LOSS`)
4. `payment-check.html` — Before You Pay (Interactive UPI/QR/Refund safety assistant)
5. `family.html` — Family Shield (LocalStorage prototype with simulated demo contacts & consent-based verification summary)
6. `assistant.html` — Speak to Saathi (English, Hindi, Assamese Q&A with voice & read-aloud support)
7. `learn.html` — Learn & Protect (10 illustrated lessons, audio, quizzes, progress tracker)
8. `emergency.html` — Emergency Help (Helpline `1930`, `https://cybercrime.gov.in/`, 6-step action plan)

## Secure Gemini API Setup

Gemini AI requests are routed through the Express server (`server.ts` -> `src/server/geminiService.ts`) so `GEMINI_API_KEY` stays strictly on the server and is never exposed in browser JavaScript.

1. Set `GEMINI_API_KEY` in your environment or AI Studio **Settings > Secrets** panel.
2. Install dependencies: `npm install`
3. Start the development server on port 3000: `npm run dev`
4. Run unit tests: `npx --yes tsx --test src/lib/scamRules.test.ts`
5. Build for production: `npm run build` and run `npm start`

If `GEMINI_API_KEY` is not configured or unavailable, the server reports an explicit error and users can choose the clearly labelled **Offline Demonstration Mode** (`runOfflineDemoScan` / `runOfflineDemoJourney`) without fabricating live AI results.
