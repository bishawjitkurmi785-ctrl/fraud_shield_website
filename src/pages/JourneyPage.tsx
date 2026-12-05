import {
  AlertTriangle,
  ArrowRight,
  Compass,
  Loader2,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { PageShell } from '../components/PageShell.tsx';
import { ReadAloudButton } from '../components/ReadAloudButton.tsx';
import { TRANSLATIONS } from '../lib/i18n.ts';
import { runOfflineDemoJourney } from '../lib/scamRules.ts';
import type { JourneyResult, LanguageCode } from '../lib/types.ts';

const JOURNEY_PRESETS: Array<{ title: string; messages: string[] }> = [
  {
    title: 'Fake Bank Officer Escalation',
    messages: [
      'Hello sir, I am Rajesh calling from SBI Regional Customer Support.',
      'We noticed your senior citizen account KYC is pending and we want to help you avoid trouble.',
      'If not updated within 30 minutes, your pension account will be frozen tonight.',
      'Please read out the 6-digit OTP that just arrived on your phone so I can unlock it.',
    ],
  },
  {
    title: 'Telegram Work-From-Home Task Trap',
    messages: [
      'Hi! We found your number for a flexible part-time job liking YouTube videos from home.',
      'Our manager will guide you. Here is Rs 150 bonus just for completing 3 simple tasks!',
      'To unlock higher VIP tasks paying Rs 4,500 today, the batch closes in 10 minutes.',
      'Deposit Rs 2,000 into this merchant UPI ID now to receive Rs 3,200 back immediately.',
    ],
  },
  {
    title: '"Digital Arrest" Parcel Scam',
    messages: [
      'Good morning, this is FedEx Compliance calling about a parcel booked under your Aadhaar.',
      'Our senior CBI officer is joining this call to help clear your name.',
      'Do not disconnect or tell family members — an arrest warrant is ready if you hang up.',
      'Transfer Rs 45,000 to this Reserve Bank verification account right now.',
    ],
  },
];

export function JourneyPage() {
  const [messages, setMessages] = useState<string[]>([
    '',
    '',
    '',
  ]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [aiUnavailable, setAiUnavailable] = useState(false);
  const [result, setResult] = useState<JourneyResult | null>(null);

  const updateMessage = (idx: number, val: string) => {
    setMessages((prev) => prev.map((m, i) => (i === idx ? val : m)));
  };

  const handleAnalyse = async (language: LanguageCode) => {
    setErrorMsg('');
    setAiUnavailable(false);
    const nonEmpty = messages.map((m) => m.trim()).filter(Boolean);
    if (nonEmpty.length === 0) {
      setErrorMsg('Please enter at least one or two messages from the conversation.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/journey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nonEmpty, language }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 503 || data?.code === 'AI_UNAVAILABLE') {
          setAiUnavailable(true);
        }
        setErrorMsg(data?.error || 'Could not analyse conversation right now.');
        return;
      }
      setResult(data as JourneyResult);
    } catch {
      setAiUnavailable(true);
      setErrorMsg('Could not reach the AI server. You can run the Offline Demonstration Check below.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = (language: LanguageCode) => {
    setErrorMsg('');
    const nonEmpty = messages.map((m) => m.trim()).filter(Boolean);
    setResult(runOfflineDemoJourney(nonEmpty, language));
  };

  return (
    <PageShell activePage="journey">
      {({ language }) => {
        const t = TRANSLATIONS[language];
        const speakTextBody = result
          ? `Scam Journey Summary: ${result.scam_pattern}. ${result.summary_explanation} Stop and verify at stage ${result.stop_and_verify_stage}. ${result.stop_and_verify_reason}`
          : '';

        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
            {/* Hero */}
            <section className="rounded-3xl bg-[#171B35] text-white p-8 sm:p-10 border border-[#2D335B]">
              <div className="max-w-3xl space-y-3">
                <p className="text-sm font-semibold text-[#F5A6C8]">
                  Scam Journey Intelligence · Spot Manipulation Before Loss
                </p>
                <h1 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight">
                  See How a Suspicious Conversation Escalates
                </h1>
                <p className="text-base sm:text-lg text-white/85 leading-relaxed">
                  Paste messages from the same chat in order. We trace how the sender moves from friendly contact to trust, pressure, and a request for money or codes — and highlight exactly where to stop.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold">
                  <span className="text-[#43C6D9]">CONTACT</span>
                  <ArrowRight className="w-3.5 h-3.5 text-white/60" aria-hidden="true" />
                  <span className="text-[#F5A6C8]">TRUST</span>
                  <ArrowRight className="w-3.5 h-3.5 text-white/60" aria-hidden="true" />
                  <span className="text-[#FF8066]">PRESSURE</span>
                  <ArrowRight className="w-3.5 h-3.5 text-white/60" aria-hidden="true" />
                  <span className="text-[#E84D91]">REQUEST</span>
                  <ArrowRight className="w-3.5 h-3.5 text-white/60" aria-hidden="true" />
                  <span className="text-white">POTENTIAL LOSS</span>
                </div>
              </div>
            </section>

            {/* Input & Timeline Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Messages Input */}
              <div className="lg:col-span-5 bs-card bg-white border border-[#E6DDF5] rounded-3xl p-6 space-y-5 shadow-sm">
                <div className="space-y-2">
                  <h2 className="text-lg font-bold font-display text-[#171B35]">
                    Enter Conversation Messages in Order
                  </h2>
                  <p className="text-xs text-[#171B35]/70">
                    Try a realistic conversation example or enter messages you received:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {JOURNEY_PRESETS.map((preset) => (
                      <button
                        key={preset.title}
                        type="button"
                        onClick={() => {
                          setMessages(preset.messages);
                          setErrorMsg('');
                        }}
                        className="px-3 py-1.5 rounded-lg border border-[#D4C7EC] bg-[#F3F0FF] text-xs font-semibold text-[#171B35] hover:border-[#8957E5] cursor-pointer"
                      >
                        {preset.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {messages.map((msg, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor={`journey-msg-${idx}`}
                          className="text-xs font-bold text-[#4263EB]"
                        >
                          Message {idx + 1}
                        </label>
                        {messages.length > 2 && (
                          <button
                            type="button"
                            onClick={() =>
                              setMessages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label={`Remove message ${idx + 1}`}
                            className="text-xs text-[#9D174D] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" />
                            Remove
                          </button>
                        )}
                      </div>
                      <textarea
                        id={`journey-msg-${idx}`}
                        rows={2}
                        value={msg}
                        onChange={(e) => updateMessage(idx, e.target.value)}
                        placeholder={`Paste message ${idx + 1} here...`}
                        className="w-full rounded-xl border border-[#D4C7EC] bg-[#FFF9FC] p-3 text-sm text-[#171B35] focus:border-[#8957E5] focus:outline-none"
                      />
                    </div>
                  ))}

                  {messages.length < 7 && (
                    <button
                      type="button"
                      onClick={() => setMessages((prev) => [...prev, ''])}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8957E5] hover:underline cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      Add Another Message
                    </button>
                  )}
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleAnalyse(language)}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#8957E5] text-white font-bold text-sm hover:bg-[#7544d3] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Compass className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{loading ? t.common.analysing : 'Analyse Conversation Journey'}</span>
                  </button>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-2xl border border-[#FF8066] bg-[#FFF0EC] p-4 space-y-2.5 text-sm"
                  >
                    <p className="font-semibold text-[#9F2712]">{errorMsg}</p>
                    {aiUnavailable && (
                      <button
                        type="button"
                        onClick={() => handleDemo(language)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#171B35] text-white font-semibold text-xs hover:bg-[#272c54] cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#43C6D9]" aria-hidden="true" />
                        <span>{t.common.useDemoMode}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Timeline Result */}
              <div className="lg:col-span-7 space-y-6">
                {!result && !loading && (
                  <div className="bs-card bg-white border border-[#E6DDF5] rounded-3xl p-8 space-y-4">
                    <h2 className="text-xl font-bold font-display text-[#171B35]">
                      How the 5-Stage Timeline Works
                    </h2>
                    <p className="text-sm text-[#171B35]/80 leading-relaxed">
                      Load one of the examples on the left or paste messages from your phone, then click Analyse Conversation Journey. We map each stage so you can clearly see where manipulation starts — without claiming certainty about who the sender really is.
                    </p>
                  </div>
                )}

                {loading && (
                  <div className="bs-card bg-white border border-[#8957E5]/40 rounded-3xl p-10 text-center space-y-3">
                    <Loader2 className="w-10 h-10 mx-auto text-[#8957E5] animate-spin" aria-hidden="true" />
                    <p className="font-bold text-[#171B35]">Mapping conversation stages...</p>
                  </div>
                )}

                {result && (
                  <div className="space-y-6" aria-live="polite">
                    {result.analysis_source === 'offline-demo' && (
                      <div className="rounded-xl bg-[#F3F0FF] border border-[#8957E5]/40 p-3 text-xs font-semibold text-[#5B21B6]">
                        {t.common.demoBanner}
                      </div>
                    )}

                    {/* Stop & Verify Highlight Card */}
                    <div className="bs-card rounded-3xl bg-[#FFF0EC] border border-[#FF8066] p-6 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[#9F2712]">
                          <ShieldAlert className="w-5 h-5" aria-hidden="true" />
                          <span>
                            {result.overall_risk} Risk · {result.scam_pattern}
                          </span>
                        </span>
                        <ReadAloudButton text={speakTextBody} language={language} />
                      </div>
                      <p className="text-base font-medium text-[#171B35]">
                        {result.summary_explanation}
                      </p>
                      <div className="rounded-2xl bg-white border border-[#FF8066]/60 p-4 space-y-1">
                        <p className="text-sm font-extrabold text-[#9F2712]">
                          STOP AND VERIFY AT STAGE: {result.stop_and_verify_stage}
                        </p>
                        <p className="text-sm text-[#171B35]">
                          {result.stop_and_verify_reason}
                        </p>
                      </div>
                    </div>

                    {/* Visual Progression Cards */}
                    <div className="space-y-4">
                      {result.stages.map((st, idx) => (
                        <div
                          key={st.stage}
                          className={`bs-card rounded-2xl border p-5 space-y-3 ${
                            st.is_stop_point
                              ? 'bg-[#FFF5F2] border-[#FF8066] shadow-sm'
                              : st.detected
                              ? 'bg-white border-[#8957E5]/45'
                              : 'bg-[#FFF9FC] border-[#E6DDF5]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-base font-bold font-display text-[#171B35]">
                              0{idx + 1}. {st.stage_label} ({st.stage})
                            </h3>
                            <span
                              className={`text-xs font-bold ${
                                st.is_stop_point
                                  ? 'text-[#9F2712]'
                                  : st.detected
                                  ? 'text-[#4263EB]'
                                  : 'text-[#171B35]/55'
                              }`}
                            >
                              {st.is_stop_point
                                ? 'STOP & VERIFY POINT'
                                : st.detected
                                ? 'Pattern Observed'
                                : 'Not Yet Seen'}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                            <div>
                              <span className="text-xs font-bold text-[#171B35]/65">
                                What the sender said:
                              </span>
                              <p className="text-[#171B35] mt-0.5">{st.what_sender_said}</p>
                            </div>
                            <div>
                              <span className="text-xs font-bold text-[#171B35]/65">
                                What they may be trying to achieve:
                              </span>
                              <p className="text-[#171B35] mt-0.5">{st.possible_goal}</p>
                            </div>
                            <div>
                              <span className="text-xs font-bold text-[#9D174D]">
                                Why this behaviour is suspicious:
                              </span>
                              <p className="text-[#171B35] mt-0.5">{st.why_suspicious}</p>
                            </div>
                            <div>
                              <span className="text-xs font-bold text-[#4263EB]">
                                What you should do:
                              </span>
                              <p className="text-[#171B35] mt-0.5 font-medium">{st.what_to_do}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Uncertainty Note */}
                    <div className="rounded-2xl bg-[#F3F0FF] p-4 text-xs text-[#171B35]/80 space-y-1">
                      <p className="inline-flex items-center gap-1.5 font-bold text-[#171B35]">
                        <AlertTriangle className="w-4 h-4 text-[#8957E5]" aria-hidden="true" />
                        <span>Confidence: {result.confidence}</span>
                      </p>
                      <p>{result.uncertainty}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      }}
    </PageShell>
  );
}
