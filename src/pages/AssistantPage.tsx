import {
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { PageShell } from '../components/PageShell.tsx';
import { ReadAloudButton } from '../components/ReadAloudButton.tsx';
import { TRANSLATIONS } from '../lib/i18n.ts';
import { runOfflineDemoScan } from '../lib/scamRules.ts';
import {
  isSpeechRecognitionSupported,
  startVoiceRecognition,
  type VoiceListenerController,
} from '../lib/speech.ts';
import type { AssistantMessage, LanguageCode } from '../lib/types.ts';

const QUICK_QUESTIONS = [
  'Someone says my bank account will be blocked. What should I do?',
  'Someone wants me to scan a QR code to receive money.',
  'A person says I have won a lottery.',
  'Someone is threatening me on a video call.',
  'I accidentally shared my OTP. What should I do?',
];

export function AssistantPage() {
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Namaste! I am Saathi, your digital safety companion. Ask me about any suspicious call, message, payment request, or link in simple words.',
      steps: [
        'Tell me what the caller or message is asking you to do.',
        'Never type your real OTP, UPI PIN, or passwords here.',
        'You can type or tap Speak if your browser supports voice input.',
      ],
      warningNote:
        'Automated advice helps you pause and think, but always verify directly with your bank or a trusted family member.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [pendingQuestionForDemo, setPendingQuestionForDemo] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState('');
  const [speechSupported, setSpeechSupported] = useState(false);
  const voiceRef = useRef<VoiceListenerController | null>(null);

  useEffect(() => {
    setSpeechSupported(isSpeechRecognitionSupported());
    return () => {
      voiceRef.current?.stop();
    };
  }, []);

  const sendQuestion = async (questionText: string, language: LanguageCode) => {
    const trimmed = questionText.trim();
    if (!trimmed) {
      setErrorMsg('Please type or choose a question first.');
      return;
    }

    setErrorMsg('');
    setPendingQuestionForDemo('');
    const userMsg: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          language,
          history: nextMessages.slice(-4).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data?.error || 'Live AI assistant is temporarily unavailable.');
        setPendingQuestionForDemo(trimmed);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `saathi-${Date.now()}`,
          role: 'assistant',
          text: data.answer,
          steps: data.steps,
          warningNote: data.warningNote,
          source: 'gemini-ai',
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch {
      setErrorMsg('Could not reach the Saathi server. You can generate an Offline Demonstration Reply below.');
      setPendingQuestionForDemo(trimmed);
    } finally {
      setLoading(false);
    }
  };

  const handleOfflineDemoReply = (language: LanguageCode) => {
    const q = pendingQuestionForDemo || input.trim();
    if (!q) return;
    const demo = runOfflineDemoScan(q, '', 'transcript', language);
    setErrorMsg('');
    setPendingQuestionForDemo('');
    setMessages((prev) => [
      ...prev,
      {
        id: `demo-${Date.now()}`,
        role: 'assistant',
        text: `${demo.explanation} (${demo.scam_category})`,
        steps: demo.safety_recommendations,
        warningNote:
          'Offline Demonstration Mode reply — live Gemini AI was unavailable. Call 1930 immediately if money was lost.',
        source: 'offline-demo',
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const handleToggleVoice = (language: LanguageCode) => {
    setVoiceNotice('');
    if (listening) {
      voiceRef.current?.stop();
      setListening(false);
      return;
    }
    setListening(true);
    voiceRef.current = startVoiceRecognition(
      language,
      (transcript) => setInput((prev) => (prev ? `${prev} ${transcript}` : transcript)),
      (msg) => {
        setVoiceNotice(msg);
        setListening(false);
      },
      () => setListening(false)
    );
  };

  return (
    <PageShell activePage="assistant">
      {({ language }) => {
        const t = TRANSLATIONS[language];

        const handleSubmit = (e: FormEvent) => {
          e.preventDefault();
          sendQuestion(input, language);
        };

        return (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
            <section className="rounded-3xl bg-gradient-to-r from-[#4263EB] to-[#43C6D9] text-white p-8 space-y-3">
              <p className="text-sm font-semibold text-white/90">
                Speak to Saathi · English, हिन्दी & অসমীয়া
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight">
                Ask Saathi Any Digital Safety Question
              </h1>
              <p className="text-base text-white/90 max-w-2xl">
                Ask in ordinary everyday words. Listen to answers aloud, or tap one of the common worries below.
              </p>
            </section>

            {/* Quick Questions */}
            <section className="space-y-2">
              <p className="text-xs font-bold text-[#171B35]/75">
                Common questions — tap one to ask immediately:
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendQuestion(q, language)}
                    disabled={loading}
                    className="px-3.5 py-2 rounded-xl border border-[#D4C7EC] bg-white text-xs sm:text-sm font-medium text-[#171B35] hover:border-[#4263EB] hover:bg-[#F3F0FF] transition-colors cursor-pointer text-left"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </section>

            {/* Chat Conversation Box */}
            <section className="bs-card bg-white border border-[#E6DDF5] rounded-3xl p-5 sm:p-7 space-y-6 shadow-sm">
              <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1" aria-live="polite">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-2xl rounded-2xl p-4 sm:p-5 space-y-3 ${
                        msg.role === 'user'
                          ? 'bg-[#4263EB] text-white'
                          : 'bg-[#F3F0FF] text-[#171B35] border border-[#E2D9F3]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <span className="text-xs font-bold opacity-80 inline-flex items-center gap-1.5">
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {msg.role === 'user'
                              ? 'You'
                              : msg.source === 'offline-demo'
                              ? 'Saathi (Offline Demo Mode)'
                              : 'Saathi'}
                          </span>
                        </span>
                        {msg.role === 'assistant' && (
                          <ReadAloudButton
                            text={`${msg.text} ${(msg.steps || []).join('. ')}`}
                            language={language}
                            className="py-1.5 px-3 text-xs"
                          />
                        )}
                      </div>

                      <p className="text-base leading-relaxed">{msg.text}</p>

                      {msg.steps && msg.steps.length > 0 && (
                        <ol className="space-y-1.5 text-sm pt-1 border-t border-[#D4C7EC]">
                          {msg.steps.map((step, i) => (
                            <li key={i} className="font-medium">
                              {i + 1}. {step}
                            </li>
                          ))}
                        </ol>
                      )}

                      {msg.warningNote && (
                        <p className="text-xs text-[#171B35]/75">{msg.warningNote}</p>
                      )}
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#4263EB] p-3">
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Saathi is preparing a clear answer...</span>
                  </div>
                )}
              </div>

              {errorMsg && (
                <div role="alert" className="rounded-2xl border border-[#FF8066] bg-[#FFF0EC] p-4 space-y-2.5 text-sm">
                  <p className="font-semibold text-[#9F2712]">{errorMsg}</p>
                  {pendingQuestionForDemo && (
                    <button
                      type="button"
                      onClick={() => handleOfflineDemoReply(language)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#171B35] text-white font-semibold text-xs hover:bg-[#272c54] cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#43C6D9]" aria-hidden="true" />
                      <span>Show Offline Demonstration Reply</span>
                    </button>
                  )}
                </div>
              )}

              {/* Input Form */}
              <form onSubmit={handleSubmit} className="space-y-3 pt-3 border-t border-[#EAE2F6]">
                <div className="flex flex-col sm:flex-row gap-3">
                  <label htmlFor="saathi-question-input" className="sr-only">
                    Ask Saathi a question
                  </label>
                  <input
                    id="saathi-question-input"
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your question in English, Hindi, or Assamese..."
                    className="flex-1 rounded-2xl border border-[#D4C7EC] bg-[#FFF9FC] px-4 py-3.5 text-base text-[#171B35] focus:border-[#4263EB] focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleVoice(language)}
                      disabled={!speechSupported}
                      className={`inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl font-semibold text-sm cursor-pointer ${
                        listening
                          ? 'bg-[#E84D91] text-white'
                          : 'bg-[#F3F0FF] text-[#4263EB] hover:bg-[#E6DDF5]'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {listening ? (
                        <MicOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Mic className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{listening ? t.a11y.listening : t.a11y.voiceInput}</span>
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#4263EB] text-white font-bold text-sm hover:bg-[#3452d1] disabled:opacity-60 cursor-pointer"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Ask</span>
                    </button>
                  </div>
                </div>
                {!speechSupported && (
                  <p className="text-xs text-[#171B35]/65">
                    Voice input is unavailable in this browser — type your question above.
                  </p>
                )}
                {voiceNotice && <p className="text-xs text-[#9D174D]">{voiceNotice}</p>}
              </form>
            </section>
          </div>
        );
      }}
    </PageShell>
  );
}
