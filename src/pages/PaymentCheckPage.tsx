import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { PageShell } from '../components/PageShell.tsx';
import { ReadAloudButton } from '../components/ReadAloudButton.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { evaluatePaymentScenario } from '../lib/scamRules.ts';

const PAYMENT_SCENARIOS = [
  {
    id: 'qr-receive',
    title: 'Scan a QR code to receive money or a refund',
    summary: 'Someone says they will send you money if you scan their QR code.',
  },
  {
    id: 'pin-otp-request',
    title: 'Asked to enter UPI PIN or share OTP',
    summary: 'Caller says typing your UPI PIN or OTP is required to credit a reward.',
  },
  {
    id: 'upi-collect',
    title: 'Unexpected UPI Collect / Pay Notification',
    summary: 'An app popup asks you to press "Pay" or "Approve" to receive funds.',
  },
  {
    id: 'fake-refund',
    title: 'Fake Order / Ticket Refund Request',
    summary: 'A refund agent asks you to pay ₹1 or ₹10 first to verify your account.',
  },
  {
    id: 'job-deposit',
    title: 'Advance Fee for Job or Task Payout',
    summary: 'Asked to pay a registration fee, training fee, or task deposit before earning.',
  },
  {
    id: 'investment-deposit',
    title: 'High-Return Investment / Trading Group Deposit',
    summary: 'WhatsApp or Telegram group promising doubled returns or guaranteed daily profit.',
  },
  {
    id: 'fake-support',
    title: 'Customer Care Number Found Online',
    summary: 'Support person asks to install AnyDesk/TeamViewer or pay a fee.',
  },
  {
    id: 'unknown-payment-link',
    title: 'Unknown Payment Link Sent via SMS/WhatsApp',
    summary: 'Link claiming to settle a fine, bill, courier fee, or prize.',
  },
  {
    id: 'other',
    title: 'Other Payment Check',
    summary: 'A regular payment to a person, shop, or biller you want to verify.',
  },
];

export function PaymentCheckPage() {
  const [scenarioType, setScenarioType] = useState('qr-receive');
  const [askedPin, setAskedPin] = useState<'yes' | 'no' | 'unsure'>('yes');
  const [pressureNow, setPressureNow] = useState<'yes' | 'no'>('yes');
  const [verifiedIndependently, setVerifiedIndependently] = useState<'yes' | 'no'>('no');
  const [sharingOtpOrScreen, setSharingOtpOrScreen] = useState<'yes' | 'no'>('no');
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  const evaluation = evaluatePaymentScenario({
    scenarioType,
    askedToEnterPinToReceive: askedPin,
    pressureToPayNow: pressureNow,
    verifiedIndependently,
    sharingOtpOrScreen,
  });

  const verdictStyle =
    evaluation.verdict === 'HIGH RISK'
      ? {
          bg: 'bg-[#FFF0EC]',
          border: 'border-[#FF8066]',
          text: 'text-[#9F2712]',
          icon: AlertOctagon,
        }
      : evaluation.verdict === 'STOP AND VERIFY'
      ? {
          bg: 'bg-[#FCE7F3]',
          border: 'border-[#E84D91]',
          text: 'text-[#9D174D]',
          icon: AlertTriangle,
        }
      : {
          bg: 'bg-[#ECFEFF]',
          border: 'border-[#43C6D9]',
          text: 'text-[#155E75]',
          icon: Info,
        };

  const VerdictIcon = verdictStyle.icon;

  return (
    <PageShell activePage="payment">
      {({ language }) => (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
          {/* Header Split */}
          <section className="rounded-3xl bg-gradient-to-br from-[#ECFEFF] via-[#FFF9FC] to-[#F3F0FF] border border-[#43C6D9]/45 p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-sm font-semibold text-[#0E7490]">
                Before You Pay · Guided Payment Safety Assistant
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-[#171B35] tracking-tight">
                Never Enter Your UPI PIN to Receive Money
              </h1>
              <p className="text-base sm:text-lg text-[#171B35]/80 leading-relaxed">
                Answer four quick questions before tapping Pay, scanning a QR code, or approving any collect request. BachavSaathi never initiates, approves, or executes payments.
              </p>
              <div className="rounded-2xl bg-white border border-[#43C6D9]/50 p-4 text-sm text-[#171B35]">
                <strong>Golden Rule:</strong> Your UPI PIN authorises a payment leaving your account. You do <strong>not</strong> need to enter it to receive money, cashback, or a refund.
              </div>
            </div>
            <div className="lg:col-span-5">
              <SafeImage
                src="/src/assets/images/payment_safety_upi_1796457673860.jpg"
                alt="Illustration of a smartphone displaying a protective padlock and shield above a QR code"
                className="w-full max-w-sm mx-auto rounded-2xl border border-[#E6DDF5] object-cover aspect-[4/3]"
                fallbackTitle="UPI Payment Safety"
              />
            </div>
          </section>

          {/* Guided Interactive Assistant */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Questions */}
            <div className="lg:col-span-6 bs-card bg-white border border-[#E6DDF5] rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
              <h2 className="text-xl font-bold font-display text-[#171B35] flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#4263EB]" aria-hidden="true" />
                <span>Guided Payment Check</span>
              </h2>

              <div className="space-y-2">
                <label htmlFor="payment-scenario-select" className="block text-sm font-semibold text-[#171B35]">
                  1. Which situation matches what is happening?
                </label>
                <select
                  id="payment-scenario-select"
                  value={scenarioType}
                  onChange={(e) => {
                    const next = e.target.value;
                    setScenarioType(next);
                    if (next === 'other') {
                      setAskedPin('no');
                      setPressureNow('no');
                    }
                  }}
                  className="w-full rounded-xl border border-[#D4C7EC] bg-[#FFF9FC] p-3 text-sm font-medium text-[#171B35] focus:border-[#4263EB] focus:outline-none"
                >
                  {PAYMENT_SCENARIOS.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.title}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-[#171B35]/70">
                  {PAYMENT_SCENARIOS.find((s) => s.id === scenarioType)?.summary}
                </p>
              </div>

              {/* Q2 */}
              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold text-[#171B35]">
                  2. Someone says they will send you money, or asks you to enter UPI PIN / scan QR to receive funds?
                </legend>
                <div className="flex flex-wrap gap-2">
                  {(['yes', 'no', 'unsure'] as const).map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAskedPin(val)}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize cursor-pointer border ${
                        askedPin === val
                          ? 'bg-[#4263EB] text-white border-[#4263EB]'
                          : 'bg-[#FFF9FC] text-[#171B35] border-[#D4C7EC]'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </fieldset>

              {/* Q3 */}
              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold text-[#171B35]">
                  3. Are they hurrying you ("pay right now", "offer expires in 5 minutes", or threatening trouble)?
                </legend>
                <div className="flex flex-wrap gap-2">
                  {(['yes', 'no'] as const).map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setPressureNow(val)}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize cursor-pointer border ${
                        pressureNow === val
                          ? 'bg-[#4263EB] text-white border-[#4263EB]'
                          : 'bg-[#FFF9FC] text-[#171B35] border-[#D4C7EC]'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </fieldset>

              {/* Q4 */}
              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold text-[#171B35]">
                  4. Have you independently called this person or organisation on a trusted number you already knew?
                </legend>
                <div className="flex flex-wrap gap-2">
                  {(['yes', 'no'] as const).map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setVerifiedIndependently(val)}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize cursor-pointer border ${
                        verifiedIndependently === val
                          ? 'bg-[#4263EB] text-white border-[#4263EB]'
                          : 'bg-[#FFF9FC] text-[#171B35] border-[#D4C7EC]'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </fieldset>

              {/* Q5 */}
              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold text-[#171B35]">
                  5. Did they ask for an OTP or ask you to install AnyDesk / TeamViewer / screen sharing?
                </legend>
                <div className="flex flex-wrap gap-2">
                  {(['yes', 'no'] as const).map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSharingOtpOrScreen(val)}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize cursor-pointer border ${
                        sharingOtpOrScreen === val
                          ? 'bg-[#4263EB] text-white border-[#4263EB]'
                          : 'bg-[#FFF9FC] text-[#171B35] border-[#D4C7EC]'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            {/* Result & Pre-payment Checklist */}
            <div className="lg:col-span-6 space-y-6">
              <div
                aria-live="polite"
                className={`bs-card rounded-3xl border p-6 sm:p-8 space-y-5 ${verdictStyle.bg} ${verdictStyle.border}`}
              >
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-start gap-3">
                    <VerdictIcon className={`w-7 h-7 shrink-0 mt-0.5 ${verdictStyle.text}`} aria-hidden="true" />
                    <div>
                      <p className={`text-xs font-extrabold ${verdictStyle.text}`}>
                        VERDICT: {evaluation.verdict}
                      </p>
                      <h2 className="text-xl font-bold font-display text-[#171B35] mt-1">
                        {evaluation.headline}
                      </h2>
                    </div>
                  </div>
                  <ReadAloudButton
                    text={`${evaluation.verdict}. ${evaluation.plain_explanation} ${evaluation.verification_steps.join('. ')}`}
                    language={language}
                  />
                </div>

                <p className="text-base text-[#171B35] leading-relaxed font-medium">
                  {evaluation.plain_explanation}
                </p>

                <div className="rounded-2xl bg-white/90 border border-[#E6DDF5] p-4 space-y-1.5">
                  <h3 className="text-xs font-bold text-[#9F2712]">Why this is risky:</h3>
                  <p className="text-sm text-[#171B35]">{evaluation.why_dangerous}</p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[#171B35]">What to do right now:</h3>
                  <ul className="space-y-2">
                    {evaluation.verification_steps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-[#171B35]">
                        <ShieldCheck className="w-4 h-4 text-[#4263EB] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Final Pre-payment Self-Checklist */}
              <div className="bs-card bg-white border border-[#E6DDF5] rounded-3xl p-6 space-y-4 shadow-sm">
                <h3 className="text-lg font-bold font-display text-[#171B35]">
                  Final Checklist Before You Ever Send Money
                </h3>
                <p className="text-xs text-[#171B35]/70">
                  Tick each point yourself before making any genuine payment:
                </p>
                <div className="space-y-2.5">
                  {evaluation.checklist.map((item, idx) => (
                    <label
                      key={idx}
                      className="flex items-start gap-3 p-3 rounded-xl border border-[#EAE2F6] bg-[#FFF9FC] cursor-pointer hover:border-[#4263EB]"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(checkedItems[idx])}
                        onChange={(e) =>
                          setCheckedItems((prev) => ({
                            ...prev,
                            [idx]: e.target.checked,
                          }))
                        }
                        className="mt-1 w-4 h-4 accent-[#4263EB]"
                      />
                      <span className="text-sm text-[#171B35]">{item}</span>
                    </label>
                  ))}
                </div>
                {Object.values(checkedItems).filter(Boolean).length === evaluation.checklist.length && (
                  <p className="text-xs font-semibold text-[#155E75] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>
                      Checklist reviewed. Always confirm the receiver’s registered name inside your own UPI app.
                    </span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
