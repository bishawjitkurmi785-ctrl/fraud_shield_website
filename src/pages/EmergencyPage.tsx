import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Landmark,
  Lock,
  PhoneCall,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { PageShell } from '../components/PageShell.tsx';
import { ReadAloudButton } from '../components/ReadAloudButton.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { TRANSLATIONS } from '../lib/i18n.ts';

const EMERGENCY_STEPS = [
  {
    number: '01',
    title: 'Contact Your Bank or Payment Provider Immediately',
    detail:
      'Call your bank’s official fraud helpline (on the back of your card or passbook) or freeze UPI / net banking inside your official bank app.',
    icon: Landmark,
  },
  {
    number: '02',
    title: 'Call India’s National Cyber Fraud Helpline 1930',
    detail:
      'Dial 1930 as soon as possible. Early reporting helps authorities flag the receiving account quickly.',
    icon: PhoneCall,
  },
  {
    number: '03',
    title: 'Report on the Official Portal: cybercrime.gov.in',
    detail:
      'File a formal report at https://cybercrime.gov.in/ and save your complaint acknowledgement number.',
    icon: ExternalLink,
  },
  {
    number: '04',
    title: 'Preserve All Evidence',
    detail:
      'Take screenshots of chat messages, payment receipts, Transaction IDs (UTR numbers), caller phone numbers, and fake links.',
    icon: FileText,
  },
  {
    number: '05',
    title: 'Secure Affected Accounts',
    detail:
      'Change banking/email passwords from a clean device, uninstall any remote screen-sharing apps (AnyDesk/TeamViewer), and follow your bank’s instructions.',
    icon: Lock,
  },
  {
    number: '06',
    title: 'Warn Trusted Family Members',
    detail:
      'Let family members know right away so scammers cannot impersonate you or target your relatives next.',
    icon: Users,
  },
];

const EVIDENCE_ITEMS = [
  'Transaction ID / UTR number and exact amount',
  'Date and time of the transaction or call',
  'Screenshots of WhatsApp / SMS messages or QR codes',
  'Phone number or UPI ID of the suspected sender',
  'Your bank name and affected account / card last 4 digits (never share your PIN)',
];

export function EmergencyPage() {
  const [checkedEvidence, setCheckedEvidence] = useState<Record<number, boolean>>({});

  return (
    <PageShell activePage="emergency">
      {({ language }) => {
        const t = TRANSLATIONS[language];
        const fullVoiceScript = `${t.emergency.headline} ${t.emergency.subheadline} ${EMERGENCY_STEPS.map(
          (s) => `Step ${s.number}: ${s.title}. ${s.detail}`
        ).join(' ')}`;

        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
            {/* High-Visibility Emergency Hero */}
            <section className="rounded-3xl bg-[#171B35] text-white p-8 sm:p-10 border border-[#2D335B] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <p className="text-sm font-bold text-[#FF8066] inline-flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                  <span>Immediate Cyber Fraud Response · India</span>
                </p>
                <h1 className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight leading-tight">
                  {t.emergency.headline}
                </h1>
                <p className="text-lg text-white/85 leading-relaxed max-w-2xl">
                  {t.emergency.subheadline}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href="tel:1930"
                    className="inline-flex items-center gap-3 px-7 py-4 rounded-2xl bg-[#FF8066] text-[#171B35] font-extrabold text-lg hover:bg-[#ff6d4f] transition-colors shadow-sm"
                  >
                    <PhoneCall className="w-6 h-6" aria-hidden="true" />
                    <span>{t.emergency.call1930}</span>
                  </a>

                  <a
                    href="https://cybercrime.gov.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-6 py-4 rounded-2xl bg-[#43C6D9] text-[#171B35] font-bold text-base hover:bg-[#32b5c8] transition-colors"
                  >
                    <span>{t.emergency.reportPortal}</span>
                    <ExternalLink className="w-5 h-5" aria-hidden="true" />
                  </a>
                </div>

                <div className="pt-1">
                  <ReadAloudButton
                    text={fullVoiceScript}
                    language={language}
                    label="Listen to Emergency Steps"
                    className="bg-white/15 text-white border-white/30 hover:bg-white/25"
                  />
                </div>
              </div>

              <div className="lg:col-span-5">
                <SafeImage
                  src="/src/assets/images/emergency_support_beacon_1796457675176.jpg"
                  alt="Protective shield sheltering a helpline phone and emergency beacon"
                  className="w-full max-w-sm mx-auto rounded-2xl border border-white/15 object-cover aspect-[4/3]"
                  fallbackTitle="Helpline 1930 Support"
                />
              </div>
            </section>

            {/* Honest Scope Disclaimer */}
            <section className="rounded-2xl bg-[#FFF0EC] border border-[#FF8066] p-5 text-sm sm:text-base text-[#171B35] font-medium">
              <strong>Important Note:</strong> BachavSaathi provides guidance only. BachavSaathi cannot freeze bank accounts, block transactions, or recover lost money. Please contact your bank and call <strong>1930</strong> or report on{' '}
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-bold text-[#9F2712]"
              >
                https://cybercrime.gov.in/
              </a>{' '}
              immediately.
            </section>

            {/* 6 Clear Steps */}
            <section className="space-y-6">
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#171B35]">
                Follow These 6 Steps Right Now
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {EMERGENCY_STEPS.map((step) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.number}
                      className="bs-card bg-white border border-[#E6DDF5] rounded-2xl p-6 space-y-3 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-num text-lg font-extrabold text-[#4263EB]">
                          Step {step.number}
                        </span>
                        <Icon className="w-5 h-5 text-[#FF8066]" aria-hidden="true" />
                      </div>
                      <h3 className="text-lg font-bold font-display text-[#171B35]">
                        {step.title}
                      </h3>
                      <p className="text-sm sm:text-base text-[#171B35]/80 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Evidence Preparation Checklist */}
            <section className="bs-card bg-white border border-[#E6DDF5] rounded-3xl p-6 sm:p-8 space-y-4">
              <h2 className="text-xl font-bold font-display text-[#171B35]">
                Keep These Details Ready Before Calling 1930
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {EVIDENCE_ITEMS.map((item, idx) => (
                  <label
                    key={idx}
                    className="flex items-start gap-3 p-3.5 rounded-xl border border-[#EAE2F6] bg-[#FFF9FC] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checkedEvidence[idx])}
                      onChange={(e) =>
                        setCheckedEvidence((prev) => ({
                          ...prev,
                          [idx]: e.target.checked,
                        }))
                      }
                      className="mt-1 w-4 h-4 accent-[#4263EB]"
                    />
                    <span className="text-sm sm:text-base text-[#171B35]">{item}</span>
                  </label>
                ))}
              </div>
              {Object.values(checkedEvidence).filter(Boolean).length > 0 && (
                <p className="text-xs font-semibold text-[#155E75] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {Object.values(checkedEvidence).filter(Boolean).length} of {EVIDENCE_ITEMS.length} items gathered. Call 1930 as soon as possible.
                  </span>
                </p>
              )}
            </section>
          </div>
        );
      }}
    </PageShell>
  );
}
