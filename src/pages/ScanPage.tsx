import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Eye,
  History,
  Info,
  Link2,
  Loader2,
  Mic,
  MicOff,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { PageShell } from '../components/PageShell.tsx';
import { ReadAloudButton } from '../components/ReadAloudButton.tsx';
import { TRANSLATIONS } from '../lib/i18n.ts';
import { runOfflineDemoScan } from '../lib/scamRules.ts';
import {
  isSpeechRecognitionSupported,
  startVoiceRecognition,
  type VoiceListenerController,
} from '../lib/speech.ts';
import {
  addScanHistoryItem,
  clearScanHistory,
  getScanHistory,
} from '../lib/storage.ts';
import type {
  LanguageCode,
  RiskLevel,
  ScanHistoryItem,
  ScanInputType,
  ScanResult,
} from '../lib/types.ts';

const INPUT_TABS: Array<{ id: ScanInputType; label: string }> = [
  { id: 'sms', label: 'SMS' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'email', label: 'Email' },
  { id: 'url', label: 'Website Link' },
  { id: 'screenshot', label: 'Screenshot' },
  { id: 'transcript', label: 'Call Transcript' },
];

const SAMPLE_CASES: Array<{
  title: string;
  inputType: ScanInputType;
  text: string;
  url: string;
}> = [
  {
    title: 'Bank KYC Block Threat',
    inputType: 'sms',
    text: 'Dear Customer, your SBI YONO account will be blocked within 2 hours because PAN KYC is expired. Click the link below immediately and enter OTP to verify.',
    url: 'http://sbi-kyc-update-alert.xyz/verify',
  },
  {
    title: 'QR Code Refund Trick',
    inputType: 'whatsapp',
    text: 'Hello sir, I am sending Rs 3,500 refund for your cancelled order. Scan this QR code and enter your UPI PIN to receive the money in your bank.',
    url: '',
  },
  {
    title: 'Electricity Cut Tonight',
    inputType: 'sms',
    text: 'Dear consumer, your electricity power will be disconnected tonight at 9:30 PM because your last month bill was not updated. Call our officer immediately on 98110XXXXX.',
    url: '',
  },
  {
    title: 'Digital Arrest Call',
    inputType: 'transcript',
    text: 'I am Inspector Sharma from Mumbai Narcotics Bureau. A parcel with your Aadhaar has illegal items. Do not hang up or tell anyone. Stay on video call for digital arrest verification and transfer Rs 50,000 security deposit.',
    url: '',
  },
];

function riskBadgeStyle(level: RiskLevel): {
  bg: string;
  text: string;
  border: string;
  icon: typeof ShieldCheck;
  label: string;
} {
  switch (level) {
    case 'Critical':
      return {
        bg: 'bg-[#FFF0EC]',
        text: 'text-[#9F2712]',
        border: 'border-[#FF8066]',
        icon: AlertOctagon,
        label: 'CRITICAL RISK — Stop Immediately',
      };
    case 'High':
      return {
        bg: 'bg-[#FCE7F3]',
        text: 'text-[#9D174D]',
        border: 'border-[#E84D91]',
        icon: ShieldAlert,
        label: 'HIGH RISK — Do Not Trust or Pay',
      };
    case 'Medium':
      return {
        bg: 'bg-[#F3F0FF]',
        text: 'text-[#5B21B6]',
        border: 'border-[#8957E5]',
        icon: AlertTriangle,
        label: 'MEDIUM RISK — Verify Carefully',
      };
    case 'Low':
    default:
      return {
        bg: 'bg-[#ECFEFF]',
        text: 'text-[#155E75]',
        border: 'border-[#43C6D9]',
        icon: Info,
        label: 'LOW RISK — Not a Safety Guarantee',
      };
  }
}

export function ScanPage() {
  const [inputType, setInputType] = useState<ScanInputType>('sms');
  const [messageText, setMessageText] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [imageBase64, setImageBase64] = useState<string | undefined>(undefined);
  const [imageMimeType, setImageMimeType] = useState<string | undefined>(undefined);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | undefined>(undefined);
  const [imageFileName, setImageFileName] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [aiUnavailable, setAiUnavailable] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);

  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const [speechSupported, setSpeechSupported] = useState(false);
  const voiceRef = useRef<VoiceListenerController | null>(null);

  useEffect(() => {
    setHistory(getScanHistory());
    setSpeechSupported(isSpeechRecognitionSupported());
    return () => {
      voiceRef.current?.stop();
    };
  }, []);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    setErrorMsg('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) {
      setErrorMsg('Please upload a PNG, JPG, or WebP screenshot image.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setErrorMsg('Screenshot is too large. Please choose an image smaller than 4 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx !== -1) {
        setImageBase64(dataUrl.slice(commaIdx + 1));
        setImageMimeType(file.type);
        setImagePreviewUrl(dataUrl);
        setImageFileName(file.name);
        setInputType('screenshot');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleVoice = (language: LanguageCode) => {
    setVoiceNote('');
    if (listening) {
      voiceRef.current?.stop();
      setListening(false);
      return;
    }
    setListening(true);
    voiceRef.current = startVoiceRecognition(
      language,
      (transcript) => {
        setMessageText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      },
      (msg) => {
        setVoiceNote(msg);
        setListening(false);
      },
      () => setListening(false)
    );
  };

  const saveResultToHistory = (scanResult: ScanResult) => {
    const snippetSource =
      messageText.trim() || urlInput.trim() || (imageFileName ? `Screenshot: ${imageFileName}` : 'Submitted content');
    const updated = addScanHistoryItem({
      id: `scan-${Date.now()}`,
      createdAt: new Date().toISOString(),
      inputType,
      snippet: snippetSource.slice(0, 90),
      url: urlInput.trim() || undefined,
      result: scanResult,
    });
    setHistory(updated);
  };

  const handleAnalyse = async (language: LanguageCode) => {
    setErrorMsg('');
    setAiUnavailable(false);

    if (!messageText.trim() && !urlInput.trim() && !imageBase64) {
      setErrorMsg('Please paste a message, enter a web link, or upload a screenshot first.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: messageText,
          url: urlInput,
          inputType,
          language,
          imageBase64,
          imageMimeType,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 503 || data?.code === 'AI_UNAVAILABLE') {
          setAiUnavailable(true);
        }
        setErrorMsg(
          data?.error || 'Could not reach the AI safety analyser. Please try again.'
        );
        return;
      }

      const scanRes = data as ScanResult;
      setResult(scanRes);
      saveResultToHistory(scanRes);
    } catch {
      setAiUnavailable(true);
      setErrorMsg('Network error reaching the safety server. You can run the Offline Demonstration Check below.');
    } finally {
      setLoading(false);
    }
  };

  const handleRunDemoMode = (language: LanguageCode) => {
    setErrorMsg('');
    const demoResult = runOfflineDemoScan(
      messageText || (imageFileName ? `Uploaded screenshot ${imageFileName}` : ''),
      urlInput,
      inputType,
      language
    );
    setResult(demoResult);
    saveResultToHistory(demoResult);
  };

  return (
    <PageShell activePage="scan">
      {({ language }) => {
        const t = TRANSLATIONS[language];
        const badge = result ? riskBadgeStyle(result.risk_level) : null;
        const BadgeIcon = badge?.icon || ShieldCheck;

        const speakSummary = result
          ? `${result.risk_level} risk. ${result.scam_category}. ${result.explanation} Three safety steps: ${result.safety_recommendations.join('. ')}`
          : '';

        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
            {/* Page Header */}
            <section className="rounded-3xl bg-gradient-to-r from-[#4263EB] via-[#8957E5] to-[#E84D91] text-white p-8 sm:p-10 shadow-sm">
              <div className="max-w-3xl space-y-3">
                <p className="text-sm font-semibold text-white/90">
                  {t.common.aiPoweredLabel} · {t.tagline}
                </p>
                <h1 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight">
                  Scam Check Workspace
                </h1>
                <p className="text-base sm:text-lg text-white/90 leading-relaxed">
                  Paste a suspicious message, website link, call transcript, or upload a screenshot. We explain what the sender wants and what to do next in plain language.
                </p>
                <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/90">
                  <span>1. Choose message type</span>
                  <span aria-hidden="true">·</span>
                  <span>2. Paste text, link, or screenshot</span>
                  <span aria-hidden="true">·</span>
                  <span>3. Read or listen to your safety result</span>
                </div>
              </div>
            </section>

            {/* Main Workspace Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Input Panel */}
              <div className="lg:col-span-7 bs-card bg-white border border-[#E6DDF5] rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
                {/* Input Type Tabs */}
                <div className="space-y-2">
                  <span className="block text-sm font-semibold text-[#171B35]">
                    What did you receive?
                  </span>
                  <div className="flex flex-wrap gap-2" role="tablist" aria-label="Message source type">
                    {INPUT_TABS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={inputType === tab.id}
                        onClick={() => setInputType(tab.id)}
                        className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          inputType === tab.id
                            ? 'bg-[#4263EB] text-white'
                            : 'bg-[#F3F0FF] text-[#171B35] hover:bg-[#E6DDF5]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sample Presets */}
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-[#171B35]/70">
                    {t.common.trySample}:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {SAMPLE_CASES.map((sample) => (
                      <button
                        key={sample.title}
                        type="button"
                        onClick={() => {
                          setInputType(sample.inputType);
                          setMessageText(sample.text);
                          setUrlInput(sample.url);
                          setErrorMsg('');
                        }}
                        className="px-3 py-1.5 rounded-lg border border-[#D4C7EC] bg-[#FFF9FC] text-xs sm:text-sm font-medium text-[#171B35] hover:border-[#8957E5] hover:bg-[#F3F0FF] transition-colors cursor-pointer"
                      >
                        {sample.title}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message Textarea */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <label htmlFor="scan-message-input" className="text-sm font-semibold text-[#171B35]">
                      Paste message text or describe what the caller said
                    </label>
                    <button
                      type="button"
                      onClick={() => handleToggleVoice(language)}
                      disabled={!speechSupported}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        listening
                          ? 'bg-[#E84D91] text-white'
                          : 'bg-[#F3F0FF] text-[#4263EB] hover:bg-[#E6DDF5]'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {listening ? (
                        <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{listening ? t.a11y.listening : t.a11y.voiceInput}</span>
                    </button>
                  </div>

                  <textarea
                    id="scan-message-input"
                    rows={6}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Example: Dear customer, your bank account will be blocked today. Share your OTP or tap this link..."
                    className="w-full rounded-2xl border border-[#D4C7EC] bg-[#FFF9FC] p-4 text-base text-[#171B35] placeholder:text-[#171B35]/45 focus:border-[#4263EB] focus:outline-none"
                  />
                  {!speechSupported && (
                    <p className="text-xs text-[#171B35]/65">
                      Voice typing is unavailable in this browser — type or paste text above.
                    </p>
                  )}
                  {voiceNote && <p className="text-xs text-[#9D174D]">{voiceNote}</p>}
                </div>

                {/* URL Input */}
                <div className="space-y-2">
                  <label htmlFor="scan-url-input" className="flex items-center gap-1.5 text-sm font-semibold text-[#171B35]">
                    <Link2 className="w-4 h-4 text-[#4263EB]" aria-hidden="true" />
                    <span>Suspicious Website Link (Optional — we never open it)</span>
                  </label>
                  <input
                    id="scan-url-input"
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example-bank-kyc.xyz/..."
                    className="w-full rounded-xl border border-[#D4C7EC] bg-[#FFF9FC] px-4 py-3 text-base text-[#171B35] placeholder:text-[#171B35]/45 focus:border-[#4263EB] focus:outline-none"
                  />
                </div>

                {/* Screenshot Upload */}
                <div className="space-y-2">
                  <label htmlFor="scan-screenshot-input" className="flex items-center gap-1.5 text-sm font-semibold text-[#171B35]">
                    <Upload className="w-4 h-4 text-[#8957E5]" aria-hidden="true" />
                    <span>Upload Screenshot (Optional — PNG/JPG, max 4 MB)</span>
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      id="scan-screenshot-input"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageUpload}
                      className="block w-full sm:w-auto text-sm text-[#171B35] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-[#F3F0FF] file:text-[#4263EB] hover:file:bg-[#E6DDF5] cursor-pointer"
                    />
                    {imagePreviewUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setImageBase64(undefined);
                          setImageMimeType(undefined);
                          setImagePreviewUrl(undefined);
                          setImageFileName('');
                        }}
                        className="text-xs font-semibold text-[#9D174D] hover:underline cursor-pointer"
                      >
                        Remove screenshot
                      </button>
                    )}
                  </div>
                  {imagePreviewUrl && (
                    <div className="mt-2 p-2 rounded-xl border border-[#E6DDF5] bg-[#FFF9FC] inline-block">
                      <img
                        src={imagePreviewUrl}
                        alt="Uploaded suspicious message preview"
                        className="max-h-44 rounded-lg object-contain"
                      />
                    </div>
                  )}
                </div>

                {/* Privacy Note + Primary Action */}
                <div className="pt-2 space-y-3">
                  <p className="text-xs text-[#171B35]/70">
                    Do not type your real OTP, UPI PIN, or bank passwords here. Treat suspicious links with caution — BachavSaathi never opens links you paste.
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleAnalyse(language)}
                      disabled={loading}
                      className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#4263EB] text-white font-bold text-base hover:bg-[#3452d1] transition-colors disabled:opacity-60 cursor-pointer shadow-sm"
                    >
                      {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                      ) : (
                        <SearchCheck className="w-5 h-5" aria-hidden="true" />
                      )}
                      <span>{loading ? t.common.analysing : t.common.analyse}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMessageText('');
                        setUrlInput('');
                        setImageBase64(undefined);
                        setImageMimeType(undefined);
                        setImagePreviewUrl(undefined);
                        setImageFileName('');
                        setResult(null);
                        setErrorMsg('');
                        setAiUnavailable(false);
                      }}
                      className="px-4 py-3 rounded-xl border border-[#D4C7EC] text-sm font-semibold text-[#171B35] hover:bg-[#F3F0FF] cursor-pointer"
                    >
                      Clear Form
                    </button>
                  </div>
                </div>

                {/* Error & Explicit Demonstration Mode Offer */}
                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-2xl border border-[#FF8066] bg-[#FFF0EC] p-4 space-y-3 text-sm text-[#171B35]"
                  >
                    <p className="font-semibold text-[#9F2712]">{errorMsg}</p>
                    {aiUnavailable && (
                      <button
                        type="button"
                        onClick={() => handleRunDemoMode(language)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#171B35] text-white font-semibold text-sm hover:bg-[#262c54] cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#43C6D9]" aria-hidden="true" />
                        <span>{t.common.useDemoMode}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Right Output & Guidance Panel */}
              <div className="lg:col-span-5 space-y-6">
                {!result && !loading && (
                  <div className="bs-card bg-white border border-[#E6DDF5] rounded-3xl p-8 space-y-4 text-center">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F3F0FF] text-[#8957E5] flex items-center justify-center">
                      <Eye className="w-7 h-7" aria-hidden="true" />
                    </div>
                    <h2 className="text-xl font-bold font-display text-[#171B35]">
                      Your Safety Explanation Will Appear Here
                    </h2>
                    <p className="text-sm text-[#171B35]/75 leading-relaxed">
                      We will show you: the risk level, what the sender is trying to get from you, which psychological trick they are using, evidence from the text, and three simple steps to stay safe.
                    </p>
                  </div>
                )}

                {loading && (
                  <div
                    aria-live="polite"
                    className="bs-card bg-white border border-[#4263EB]/35 rounded-3xl p-8 space-y-4 text-center"
                  >
                    <Loader2 className="w-10 h-10 mx-auto text-[#4263EB] animate-spin" aria-hidden="true" />
                    <h2 className="text-xl font-bold font-display text-[#171B35]">
                      {t.common.analysing}
                    </h2>
                    <p className="text-sm text-[#171B35]/75">
                      Checking for urgency tricks, fake authority claims, OTP or UPI traps, and unsafe link patterns.
                    </p>
                  </div>
                )}

                {result && badge && (
                  <div
                    aria-live="polite"
                    className="bs-card bg-white border border-[#E6DDF5] rounded-3xl p-6 sm:p-7 space-y-6 shadow-sm"
                  >
                    {result.analysis_source === 'offline-demo' && (
                      <div className="rounded-xl bg-[#F3F0FF] border border-[#8957E5]/40 p-3 text-xs font-semibold text-[#5B21B6]">
                        {t.common.demoBanner}
                      </div>
                    )}

                    {/* Risk Banner */}
                    <div className={`rounded-2xl border p-4 flex items-start gap-3 ${badge.bg} ${badge.border}`}>
                      <BadgeIcon className={`w-6 h-6 shrink-0 mt-0.5 ${badge.text}`} aria-hidden="true" />
                      <div className="space-y-1">
                        <p className={`text-sm font-extrabold ${badge.text}`}>
                          {badge.label}
                        </p>
                        <p className="text-base font-bold text-[#171B35]">
                          {result.scam_category}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <ReadAloudButton
                        text={speakSummary}
                        language={language}
                        label="Read Result Aloud"
                      />
                      <span className="text-xs font-medium text-[#171B35]/70">
                        Confidence: {result.confidence}
                      </span>
                    </div>

                    {/* Plain Explanation */}
                    <div className="space-y-1.5">
                      <h3 className="text-sm font-bold text-[#4263EB]">
                        What is happening?
                      </h3>
                      <p className="text-base text-[#171B35] leading-relaxed font-medium">
                        {result.explanation}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 pt-2 border-t border-[#EAE2F6]">
                      <div>
                        <h4 className="text-xs font-bold text-[#171B35]/70">
                          What the sender may want
                        </h4>
                        <p className="text-sm text-[#171B35] mt-1">{result.sender_intention}</p>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-[#171B35]/70">
                          What they are asking you to do
                        </h4>
                        <p className="text-sm text-[#171B35] mt-1">{result.requested_action}</p>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-[#171B35]/70">
                          Psychological manipulation tactics
                        </h4>
                        <ul className="mt-1 space-y-1 text-sm text-[#171B35]">
                          {result.manipulation_tactics.map((tac, idx) => (
                            <li key={idx}>• {tac}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-[#171B35]/70">
                          Suspicious indicators & evidence
                        </h4>
                        <ul className="mt-1 space-y-1 text-sm text-[#171B35]">
                          {result.suspicious_indicators.map((ind, idx) => (
                            <li key={idx}>• {ind}</li>
                          ))}
                          {result.evidence_from_submission.map((ev, idx) => (
                            <li key={`ev-${idx}`} className="text-[#171B35]/80">
                              — Evidence: {ev}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-[#9F2712]">
                          Possible consequences if you follow it
                        </h4>
                        <p className="text-sm text-[#171B35] mt-1">{result.possible_consequences}</p>
                      </div>
                    </div>

                    {/* URL Inspection */}
                    {result.url_inspection && result.url_inspection.normalizedUrl && (
                      <div className="rounded-2xl bg-[#FFF9FC] border border-[#DFD5F6] p-4 space-y-2">
                        <h4 className="text-xs font-bold text-[#4263EB]">
                          Link Safety Inspection (Not Opened)
                        </h4>
                        <p className="text-xs font-mono-num break-all text-[#171B35]/80">
                          {result.url_inspection.normalizedUrl}
                        </p>
                        <p className="text-sm text-[#171B35]">{result.url_inspection.summary}</p>
                      </div>
                    )}

                    {/* 3 Recommended Safety Actions */}
                    <div className="rounded-2xl bg-[#F3F0FF] p-4 space-y-2.5">
                      <h3 className="text-sm font-bold text-[#171B35]">
                        3 Steps You Should Take Next
                      </h3>
                      <ol className="space-y-2">
                        {result.safety_recommendations.map((rec, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-sm text-[#171B35]">
                            <CheckCircle2 className="w-4 h-4 text-[#4263EB] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {/* Uncertainty & Disclaimer */}
                    <div className="text-xs text-[#171B35]/75 space-y-1 border-t border-[#EAE2F6] pt-3">
                      <p>
                        <strong>Uncertainty note:</strong> {result.uncertainty}
                      </p>
                      <p>{result.disclaimer}</p>
                    </div>
                  </div>
                )}

                {/* Scan History */}
                <div className="bs-card bg-white border border-[#E6DDF5] rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold font-display text-[#171B35] inline-flex items-center gap-2">
                      <History className="w-4 h-4 text-[#8957E5]" aria-hidden="true" />
                      <span>Recent Checks on This Device</span>
                    </h2>
                    {history.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          clearScanHistory();
                          setHistory([]);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#9D174D] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.common.clearHistory}</span>
                      </button>
                    )}
                  </div>

                  {history.length === 0 ? (
                    <p className="text-sm text-[#171B35]/65">
                      No saved checks yet. Only short snippets and risk summaries are kept locally on your device.
                    </p>
                  ) : (
                    <ul className="space-y-2.5">
                      {history.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-xl border border-[#EAE2F6] bg-[#FFF9FC] p-3 flex items-start justify-between gap-3"
                        >
                          <div className="space-y-1 min-w-0">
                            <p className="text-xs font-semibold text-[#4263EB]">
                              {item.result.risk_level} Risk · {item.inputType.toUpperCase()}
                            </p>
                            <p className="text-sm text-[#171B35] truncate">{item.snippet}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setResult(item.result)}
                            className="text-xs font-semibold text-[#8957E5] hover:underline shrink-0 cursor-pointer"
                          >
                            View
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </PageShell>
  );
}
