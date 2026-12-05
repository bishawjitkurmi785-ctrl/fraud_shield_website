import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  CreditCard,
  HeartHandshake,
  MessageCircle,
  PhoneCall,
  SearchCheck,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { PageShell } from '../components/PageShell.tsx';
import { ReadAloudButton } from '../components/ReadAloudButton.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { TRANSLATIONS } from '../lib/i18n.ts';

const COMMON_SCAMS = [
  {
    title: 'Fake Bank KYC or Account Block',
    want: 'They want your OTP or want you to tap a fake link that steals your login.',
    sign: 'Threatens "Account blocked tonight" with an unknown link or 10-digit mobile number.',
    accentBorder: 'border-[#4263EB]/25',
    iconColor: 'text-[#4263EB]',
  },
  {
    title: '"Digital Arrest" Police / CBI Video Call',
    want: 'They scare you into staying on a video call and transferring savings for "verification".',
    sign: 'Real police, CBI, or courts never arrest people on video calls or ask for money online.',
    accentBorder: 'border-[#FF8066]/45',
    iconColor: 'text-[#FF8066]',
  },
  {
    title: 'Scan QR Code or Enter PIN to Receive Money',
    want: 'They trick you into sending money out of your own bank account.',
    sign: 'Remember: Your UPI PIN is ONLY for sending money, never for receiving refunds or prizes.',
    accentBorder: 'border-[#43C6D9]/45',
    iconColor: 'text-[#43C6D9]',
  },
  {
    title: 'Electricity Cut Tonight / Courier Parcel',
    want: 'They pressure you to call a fake helpline or install a screen-sharing app.',
    sign: 'Urgent midnight threats asking you to pay ₹10 or download AnyDesk/TeamViewer.',
    accentBorder: 'border-[#8957E5]/30',
    iconColor: 'text-[#8957E5]',
  },
];

export function HomePage() {
  return (
    <PageShell activePage="home">
      {({ language }) => {
        const t = TRANSLATIONS[language];
        return (
          <div>
            {/* Hero Section */}
            <section className="bs-hero-gradient border-b border-[#E6DDF5]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
                  <p className="text-sm font-semibold text-[#8957E5] tracking-normal">
                    {t.tagline}
                  </p>
                  <h1
                    className="font-display font-extrabold text-[#171B35] tracking-tight leading-[1.12] max-w-2xl"
                    style={{
                      fontSize: 'clamp(2.1rem, 3.7vw, 3.35rem)',
                      textWrap: 'balance',
                    }}
                  >
                    {t.home.heroTitle}
                  </h1>
                  <p className="text-lg text-[#171B35]/80 max-w-xl leading-relaxed">
                    {t.home.heroSubtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <a
                      href="/scan.html"
                      className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#4263EB] text-white font-semibold text-base shadow-sm hover:bg-[#3452d1] transition-colors whitespace-nowrap shrink-0"
                    >
                      <SearchCheck className="w-5 h-5" aria-hidden="true" />
                      <span>{t.home.primaryCta}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </a>

                    <a
                      href="/learn.html"
                      className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white text-[#171B35] font-semibold text-base border border-[#D4C7EC] hover:border-[#8957E5] hover:bg-[#F3F0FF]/50 transition-colors whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="w-5 h-5 text-[#8957E5]" aria-hidden="true" />
                      <span>{t.home.secondaryCta}</span>
                    </a>

                    <ReadAloudButton
                      text={`${t.home.heroTitle} ${t.home.heroSubtitle}`}
                      language={language}
                    />
                  </div>

                  {/* How a Scam Works — Visual 3-Step Strip */}
                  <div className="pt-4 border-t border-[#E2D6F3]">
                    <p className="text-xs font-semibold text-[#171B35]/70 mb-3">
                      How digital scams work — and where BachavSaathi helps you stop:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="bs-card bg-white/90 border border-[#E6DDF5] rounded-xl p-3.5">
                        <span className="text-xs font-semibold text-[#4263EB]">01. Contact</span>
                        <p className="text-sm font-medium text-[#171B35] mt-1">
                          A stranger pretends to be a bank, courier, or officer.
                        </p>
                      </div>
                      <div className="bs-card bg-white/90 border border-[#F5A6C8]/60 rounded-xl p-3.5">
                        <span className="text-xs font-semibold text-[#E84D91]">02. Pressure</span>
                        <p className="text-sm font-medium text-[#171B35] mt-1">
                          They create panic, secrecy, or sudden excitement.
                        </p>
                      </div>
                      <div className="bs-card bg-white/90 border border-[#FF8066]/60 rounded-xl p-3.5">
                        <span className="text-xs font-semibold text-[#D9482B]">03. Stop & Check</span>
                        <p className="text-sm font-medium text-[#171B35] mt-1">
                          Pause before sending money, OTP, or UPI PIN.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between bg-white bs-card border border-[#E6DDF5] rounded-3xl p-4 shadow-sm">
                  <SafeImage
                    src="/src/assets/images/hero_family_shield_1796457673639.jpg"
                    alt="Indian grandmother, grandfather, and younger family member calmly reviewing a smartphone together at home"
                    className="w-full h-72 sm:h-80 lg:h-full min-h-[280px] object-cover rounded-2xl"
                    fallbackTitle="Family Digital Safety Companion"
                  />
                  <div className="pt-3 px-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[#171B35]/75">
                    <span>Available in English, हिन्दी & অসমীয়া</span>
                    <span aria-hidden="true">·</span>
                    <span>Never asks for OTP or UPI PIN</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Signature Feature: Scam Journey Intelligence */}
            <section className="py-14 bg-white border-b border-[#EAE2F6]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5">
                  <SafeImage
                    src="/src/assets/images/scam_journey_visual_1796457674071.jpg"
                    alt="Illustration showing a glowing safety shield blocking a suspicious message along a conversation path before it reaches a family home"
                    className="w-full rounded-2xl border border-[#E6DDF5] shadow-sm object-cover aspect-video"
                    fallbackTitle="Scam Journey Intelligence"
                  />
                </div>
                <div className="lg:col-span-7 space-y-5">
                  <p className="text-sm font-semibold text-[#8957E5]">
                    Signature Feature · Conversation Timeline Analysis
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#171B35]">
                    {t.home.journeySectionTitle}
                  </h2>
                  <p className="text-base text-[#171B35]/80 leading-relaxed">
                    {t.home.journeySectionDesc}
                  </p>

                  {/* 5 Stage Strip */}
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold">
                    <span className="px-3 py-1.5 rounded-lg bg-[#F3F0FF] text-[#4263EB]">
                      1. Contact
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#8957E5]" aria-hidden="true" />
                    <span className="px-3 py-1.5 rounded-lg bg-[#F3F0FF] text-[#8957E5]">
                      2. Trust
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#E84D91]" aria-hidden="true" />
                    <span className="px-3 py-1.5 rounded-lg bg-[#FCE7F3] text-[#E84D91]">
                      3. Pressure
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#FF8066]" aria-hidden="true" />
                    <span className="px-3 py-1.5 rounded-lg bg-[#FFF0EC] text-[#C84327]">
                      4. Request
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#171B35]" aria-hidden="true" />
                    <span className="px-3 py-1.5 rounded-lg bg-[#171B35] text-white">
                      5. Potential Loss
                    </span>
                  </div>

                  <div>
                    <a
                      href="/journey.html"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#8957E5] text-white font-semibold text-sm hover:bg-[#7544d3] transition-colors"
                    >
                      <Compass className="w-4 h-4" aria-hidden="true" />
                      <span>Trace a Suspicious Conversation</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </section>

            {/* Core Tools Bento Grid */}
            <section className="py-14 bg-[#FFF9FC]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="max-w-2xl space-y-2">
                  <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#171B35]">
                    {t.home.toolsTitle}
                  </h2>
                  <p className="text-base text-[#171B35]/75">
                    Choose the tool that matches what happened on your phone right now.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <a
                    href="/scan.html"
                    className="bs-card group bg-white border border-[#E6DDF5] rounded-2xl p-6 hover:border-[#4263EB] transition-colors flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="w-11 h-11 rounded-xl bg-[#4263EB]/10 text-[#4263EB] flex items-center justify-center">
                        <SearchCheck className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <h3 className="text-xl font-bold font-display text-[#171B35] group-hover:text-[#4263EB]">
                        Scam Check
                      </h3>
                      <p className="text-sm text-[#171B35]/75 leading-relaxed">
                        Paste any SMS, WhatsApp forward, email, call transcript, link, or screenshot to understand what the sender wants.
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4263EB]">
                      Open Scam Check <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </a>

                  <a
                    href="/journey.html"
                    className="bs-card group bg-white border border-[#E6DDF5] rounded-2xl p-6 hover:border-[#8957E5] transition-colors flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="w-11 h-11 rounded-xl bg-[#8957E5]/10 text-[#8957E5] flex items-center justify-center">
                        <Compass className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <h3 className="text-xl font-bold font-display text-[#171B35] group-hover:text-[#8957E5]">
                        Scam Journey Intelligence
                      </h3>
                      <p className="text-sm text-[#171B35]/75 leading-relaxed">
                        Submit multiple messages from the same chat to spot where trust turns into pressure and where to stop.
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#8957E5]">
                      Analyse Conversation <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </a>

                  <a
                    href="/payment-check.html"
                    className="bs-card group bg-white border border-[#E6DDF5] rounded-2xl p-6 hover:border-[#43C6D9] transition-colors flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="w-11 h-11 rounded-xl bg-[#43C6D9]/15 text-[#0E7490] flex items-center justify-center">
                        <CreditCard className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <h3 className="text-xl font-bold font-display text-[#171B35] group-hover:text-[#0E7490]">
                        Before You Pay
                      </h3>
                      <p className="text-sm text-[#171B35]/75 leading-relaxed">
                        Guided check for UPI collect requests, QR codes to receive money, fake refunds, and job deposits.
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7490]">
                      Check Payment Safety <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </a>

                  <a
                    href="/family.html"
                    className="bs-card group bg-white border border-[#E6DDF5] rounded-2xl p-6 hover:border-[#E84D91] transition-colors flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="w-11 h-11 rounded-xl bg-[#F5A6C8]/30 text-[#E84D91] flex items-center justify-center">
                        <Users className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <h3 className="text-xl font-bold font-display text-[#171B35] group-hover:text-[#E84D91]">
                        Family Shield
                      </h3>
                      <p className="text-sm text-[#171B35]/75 leading-relaxed">
                        Save trusted family verifiers, prepare an emergency card, and share a calm verification note before paying.
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#E84D91]">
                      Open Family Shield <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </a>

                  <a
                    href="/assistant.html"
                    className="bs-card group bg-white border border-[#E6DDF5] rounded-2xl p-6 hover:border-[#4263EB] transition-colors flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="w-11 h-11 rounded-xl bg-[#4263EB]/10 text-[#4263EB] flex items-center justify-center">
                        <MessageCircle className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <h3 className="text-xl font-bold font-display text-[#171B35] group-hover:text-[#4263EB]">
                        Speak to Saathi
                      </h3>
                      <p className="text-sm text-[#171B35]/75 leading-relaxed">
                        Ask questions in everyday English, Hindi, or Assamese by typing or voice and hear clear step-by-step answers.
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4263EB]">
                      Talk to Saathi <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </a>

                  <a
                    href="/learn.html"
                    className="bs-card group bg-white border border-[#E6DDF5] rounded-2xl p-6 hover:border-[#8957E5] transition-colors flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="w-11 h-11 rounded-xl bg-[#8957E5]/10 text-[#8957E5] flex items-center justify-center">
                        <BookOpen className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <h3 className="text-xl font-bold font-display text-[#171B35] group-hover:text-[#8957E5]">
                        Learn & Protect
                      </h3>
                      <p className="text-sm text-[#171B35]/75 leading-relaxed">
                        Short, illustrated stories and "What would you do?" quizzes on UPI, OTPs, fake calls, and AI voice tricks.
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#8957E5]">
                      Start Learning <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </a>
                </div>
              </div>
            </section>

            {/* Common Indian Scam Scenarios */}
            <section className="py-14 bg-[#F3F0FF]/65 border-y border-[#E6DDF5]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="space-y-2 max-w-2xl">
                    <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#171B35]">
                      {t.home.scenariosTitle}
                    </h2>
                    <p className="text-base text-[#171B35]/75">
                      Recognising the pattern early is the strongest protection.
                    </p>
                  </div>
                  <a
                    href="/scan.html"
                    className="text-sm font-semibold text-[#4263EB] hover:underline inline-flex items-center gap-1.5"
                  >
                    Check a message you received <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {COMMON_SCAMS.map((item) => (
                    <div
                      key={item.title}
                      className={`bs-card bg-white border ${item.accentBorder} rounded-2xl p-6 space-y-3`}
                    >
                      <div className="flex items-start gap-3">
                        <ShieldAlert className={`w-6 h-6 shrink-0 mt-0.5 ${item.iconColor}`} aria-hidden="true" />
                        <h3 className="text-lg font-bold font-display text-[#171B35]">
                          {item.title}
                        </h3>
                      </div>
                      <p className="text-sm text-[#171B35]/85">
                        <strong>What they want:</strong> {item.want}
                      </p>
                      <p className="text-sm text-[#171B35]/75">
                        <strong>Warning sign:</strong> {item.sign}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Family Protection & Emergency CTA Split */}
            <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bs-card rounded-3xl bg-gradient-to-br from-[#FFF0F6] to-[#F3F0FF] border border-[#F5A6C8] p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#E84D91] text-white flex items-center justify-center">
                    <HeartHandshake className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h2 className="text-2xl font-bold font-display text-[#171B35]">
                    {t.home.familyTitle}
                  </h2>
                  <p className="text-base text-[#171B35]/80 leading-relaxed">
                    {t.home.familyDesc}
                  </p>
                  <ul className="space-y-2 text-sm text-[#171B35]/85 pt-1">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#E84D91] shrink-0" aria-hidden="true" />
                      <span>Save trusted family phone numbers in one emergency card</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#E84D91] shrink-0" aria-hidden="true" />
                      <span>Create a clear summary to share with a relative before paying</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <a
                    href="/family.html"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#E84D91] text-white font-semibold text-sm hover:bg-[#d63b7f] transition-colors"
                  >
                    <span>Set Up Family Shield</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="bs-card rounded-3xl bg-[#171B35] text-white border border-[#2D335B] p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#FF8066] text-[#171B35] flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h2 className="text-2xl font-bold font-display text-white">
                    {t.home.emergencyTitle}
                  </h2>
                  <p className="text-base text-white/85 leading-relaxed">
                    {t.home.emergencyDesc}
                  </p>
                  <p className="text-sm text-[#43C6D9]">
                    Call India Cyber Crime Helpline 1930 or report at cybercrime.gov.in immediately.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <a
                    href="/emergency.html"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF8066] text-[#171B35] font-bold text-sm hover:bg-[#ff6d4f] transition-colors"
                  >
                    <PhoneCall className="w-4 h-4" aria-hidden="true" />
                    <span>Open Emergency Help Guide</span>
                  </a>
                </div>
              </div>
            </section>
          </div>
        );
      }}
    </PageShell>
  );
}
