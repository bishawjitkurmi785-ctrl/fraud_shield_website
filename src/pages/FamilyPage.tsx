import {
  Check,
  CheckCircle2,
  Copy,
  HeartHandshake,
  Phone,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { PageShell } from '../components/PageShell.tsx';
import { ReadAloudButton } from '../components/ReadAloudButton.tsx';
import { LANGUAGE_LABELS } from '../lib/i18n.ts';
import {
  DEFAULT_FAMILY_STATE,
  getFamilyGroupState,
  resetFamilyGroupState,
  saveFamilyGroupState,
} from '../lib/storage.ts';
import type { FamilyGroupState, LanguageCode } from '../lib/types.ts';

const FAMILY_CHECKLIST_ITEMS = [
  'We agreed on a "5-Minute Pause Rule" before sending money to any urgent caller.',
  'Everyone at home knows we NEVER share an OTP or enter a UPI PIN to receive money.',
  'Trusted family verifier numbers are saved on our phone and emergency card.',
  'If anyone threatens "Digital Arrest", we hang up immediately and call a family verifier.',
];

export function FamilyPage() {
  const [familyState, setFamilyState] = useState<FamilyGroupState>(DEFAULT_FAMILY_STATE);
  const [newName, setNewName] = useState('');
  const [newRelation, setNewRelation] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newLang, setNewLang] = useState<LanguageCode>('en');
  const [newNote, setNewNote] = useState('');
  const [formError, setFormError] = useState('');

  // Suspicious-request summary builder
  const [reqAmount, setReqAmount] = useState('₹5,000');
  const [reqIdentity, setReqIdentity] = useState('a government officer');
  const [reqReason, setReqReason] = useState('urgent verification fee');
  const [consentChecked, setConsentChecked] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState('');

  useEffect(() => {
    setFamilyState(getFamilyGroupState());
  }, []);

  const updateFamily = (next: FamilyGroupState) => {
    setFamilyState(next);
    saveFamilyGroupState(next);
  };

  const handleAddContact = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!newName.trim() || !newPhone.trim()) {
      setFormError('Please enter both a contact name and phone number.');
      return;
    }

    const updated: FamilyGroupState = {
      ...familyState,
      contacts: [
        ...familyState.contacts,
        {
          id: `contact-${Date.now()}`,
          name: newName.trim(),
          relationship: newRelation.trim() || 'Trusted Family Member',
          phone: newPhone.trim(),
          preferredLanguage: newLang,
          roleNote: newNote.trim() || 'Call before paying unexpected requests.',
        },
      ],
    };
    updateFamily(updated);
    setNewName('');
    setNewRelation('');
    setNewPhone('');
    setNewNote('');
  };

  const summaryText = `Someone is asking me to transfer ${reqAmount.trim() || 'money'} urgently, claiming to be ${
    reqIdentity.trim() || 'an official'
  } (${reqReason.trim() || 'unexpected request'}). Can you help me verify this before I pay?`;

  const handleCopySummary = async () => {
    setCopiedNotice('');
    if (!consentChecked) {
      setCopiedNotice('Please tick the permission checkbox above before copying or sharing.');
      return;
    }
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedNotice(
        'Summary copied to your clipboard. You can now paste it into WhatsApp or SMS yourself (BachavSaathi never sends messages automatically).'
      );
      const next: FamilyGroupState = {
        ...familyState,
        savedSummaries: [
          {
            id: `sum-${Date.now()}`,
            createdAt: new Date().toISOString(),
            amount: reqAmount,
            claimedIdentity: reqIdentity,
            reason: reqReason,
            summaryText,
          },
          ...familyState.savedSummaries,
        ].slice(0, 5),
      };
      updateFamily(next);
    } catch {
      setCopiedNotice('Copy manually from the box above — clipboard access was restricted.');
    }
  };

  const handleNativeShare = async () => {
    setCopiedNotice('');
    if (!consentChecked) {
      setCopiedNotice('Please tick the permission checkbox above before sharing.');
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Family Verification Request — BachavSaathi',
          text: summaryText,
        });
        setCopiedNotice('Share sheet opened so you can choose who receives this message.');
      } catch {
        setCopiedNotice('Share cancelled. Nothing was sent.');
      }
    } else {
      setCopiedNotice('Device share menu is not supported in this browser — use Copy Summary instead.');
    }
  };

  return (
    <PageShell activePage="family">
      {({ language }) => (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
          {/* Header */}
          <section className="rounded-3xl bg-gradient-to-br from-[#FCE7F3] via-[#FFF9FC] to-[#F3F0FF] border border-[#F5A6C8] p-8 sm:p-10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-2 max-w-3xl">
                <p className="text-sm font-semibold text-[#E84D91]">
                  Family Shield · Local Device Prototype
                </p>
                <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-[#171B35] tracking-tight">
                  Protect Your Parents & Loved Ones Together
                </h1>
                <p className="text-base text-[#171B35]/80 leading-relaxed">
                  Scammers isolate victims and say "do not tell anyone." Build your Family Shield card so everyone at home knows who to call before paying.
                </p>
              </div>
              <ReadAloudButton
                text={`${familyState.groupName}. ${familyState.emergencyNote}`}
                language={language}
              />
            </div>

            <div className="rounded-2xl bg-white/90 border border-[#F5A6C8]/70 p-4 text-xs sm:text-sm text-[#171B35]">
              <strong>Prototype & Privacy Notice:</strong> Contacts marked "(Simulated Demo)" are sample entries stored only in your browser’s LocalStorage. BachavSaathi does not send messages in the background — you decide when to copy or share a summary.
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Group & Contacts */}
            <div className="lg:col-span-7 space-y-6">
              {/* Group Settings */}
              <div className="bs-card bg-white border border-[#E6DDF5] rounded-3xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <h2 className="text-xl font-bold font-display text-[#171B35] flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#E84D91]" aria-hidden="true" />
                    <span>Family Safety Group</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setFamilyState(resetFamilyGroupState())}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4263EB] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Reset Demo Data
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="family-group-name" className="text-xs font-bold text-[#171B35]/75">
                      Group Name
                    </label>
                    <input
                      id="family-group-name"
                      type="text"
                      value={familyState.groupName}
                      onChange={(e) =>
                        updateFamily({ ...familyState, groupName: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#D4C7EC] bg-[#FFF9FC] px-3.5 py-2.5 text-sm text-[#171B35]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="family-protected-name" className="text-xs font-bold text-[#171B35]/75">
                      Primary Family Members Protected
                    </label>
                    <input
                      id="family-protected-name"
                      type="text"
                      value={familyState.protectedMemberName}
                      onChange={(e) =>
                        updateFamily({ ...familyState, protectedMemberName: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#D4C7EC] bg-[#FFF9FC] px-3.5 py-2.5 text-sm text-[#171B35]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="family-home-rule" className="text-xs font-bold text-[#171B35]/75">
                    House Safety Rule
                  </label>
                  <textarea
                    id="family-home-rule"
                    rows={2}
                    value={familyState.emergencyNote}
                    onChange={(e) =>
                      updateFamily({ ...familyState, emergencyNote: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#D4C7EC] bg-[#FFF9FC] p-3 text-sm text-[#171B35]"
                  />
                </div>
              </div>

              {/* Emergency Contact Card + Add Contact */}
              <div className="bs-card bg-white border border-[#E6DDF5] rounded-3xl p-6 space-y-5 shadow-sm">
                <h2 className="text-xl font-bold font-display text-[#171B35] flex items-center gap-2">
                  <HeartHandshake className="w-5 h-5 text-[#E84D91]" aria-hidden="true" />
                  <span>Emergency Contact Card ({familyState.contacts.length})</span>
                </h2>

                {familyState.contacts.length === 0 ? (
                  <p className="text-sm text-[#171B35]/70">
                    No trusted contacts added yet. Add a family member below.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {familyState.contacts.map((contact) => (
                      <div
                        key={contact.id}
                        className="rounded-2xl border border-[#F5A6C8] bg-[#FFF9FC] p-4 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-base font-bold text-[#171B35]">
                              {contact.name}
                            </h3>
                            <p className="text-xs text-[#E84D91] font-semibold">
                              {contact.relationship} · {LANGUAGE_LABELS[contact.preferredLanguage]}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              updateFamily({
                                ...familyState,
                                contacts: familyState.contacts.filter((c) => c.id !== contact.id),
                              })
                            }
                            aria-label={`Remove ${contact.name}`}
                            className="text-xs text-[#9D174D] hover:underline cursor-pointer p-1"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="text-sm font-mono-num font-bold text-[#4263EB] flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{contact.phone}</span>
                        </p>
                        <p className="text-xs text-[#171B35]/75">{contact.roleNote}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Trusted Contact Form */}
                <form onSubmit={handleAddContact} className="pt-4 border-t border-[#EAE2F6] space-y-4">
                  <h3 className="text-sm font-bold text-[#171B35] flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4 text-[#4263EB]" aria-hidden="true" />
                    <span>Add a Trusted Contact</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="contact-name" className="sr-only">Contact Name</label>
                      <input
                        id="contact-name"
                        type="text"
                        placeholder="Full name (e.g. Priya Devi)"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="w-full rounded-xl border border-[#D4C7EC] bg-[#FFF9FC] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-relation" className="sr-only">Relationship</label>
                      <input
                        id="contact-relation"
                        type="text"
                        placeholder="Relationship (e.g. Daughter)"
                        value={newRelation}
                        onChange={(e) => setNewRelation(e.target.value)}
                        className="w-full rounded-xl border border-[#D4C7EC] bg-[#FFF9FC] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-phone" className="sr-only">Phone Number</label>
                      <input
                        id="contact-phone"
                        type="tel"
                        placeholder="Phone (e.g. +91 98765 43210)"
                        value={newPhone}
                        onChange={(e) => setNewPhone(e.target.value)}
                        className="w-full rounded-xl border border-[#D4C7EC] bg-[#FFF9FC] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-lang" className="sr-only">Preferred Language</label>
                      <select
                        id="contact-lang"
                        value={newLang}
                        onChange={(e) => setNewLang(e.target.value as LanguageCode)}
                        className="w-full rounded-xl border border-[#D4C7EC] bg-[#FFF9FC] px-3.5 py-2.5 text-sm"
                      >
                        <option value="en">Prefers English</option>
                        <option value="hi">Prefers Hindi</option>
                        <option value="as">Prefers Assamese</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-note" className="sr-only">Role Note</label>
                    <input
                      id="contact-note"
                      type="text"
                      placeholder="When to call (e.g. Call before any UPI payment above ₹1,000)"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="w-full rounded-xl border border-[#D4C7EC] bg-[#FFF9FC] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  {formError && (
                    <p role="alert" className="text-xs font-semibold text-[#9F2712]">
                      {formError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E84D91] text-white font-semibold text-sm hover:bg-[#d63b7f] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Save Trusted Contact</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Right: Consent-based Verification Request Builder & Checklist */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bs-card bg-white border border-[#E6DDF5] rounded-3xl p-6 space-y-4 shadow-sm">
                <h2 className="text-xl font-bold font-display text-[#171B35]">
                  Ask a Family Member to Verify
                </h2>
                <p className="text-sm text-[#171B35]/75">
                  Create a clear, calm summary of a suspicious demand so you can check with someone you trust before paying.
                </p>

                <div className="space-y-3">
                  <div>
                    <label htmlFor="req-amount" className="block text-xs font-bold text-[#171B35]/75 mb-1">
                      Amount or item requested
                    </label>
                    <input
                      id="req-amount"
                      type="text"
                      value={reqAmount}
                      onChange={(e) => setReqAmount(e.target.value)}
                      className="w-full rounded-xl border border-[#D4C7EC] bg-[#FFF9FC] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="req-identity" className="block text-xs font-bold text-[#171B35]/75 mb-1">
                      Who they claim to be
                    </label>
                    <input
                      id="req-identity"
                      type="text"
                      value={reqIdentity}
                      onChange={(e) => setReqIdentity(e.target.value)}
                      className="w-full rounded-xl border border-[#D4C7EC] bg-[#FFF9FC] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="req-reason" className="block text-xs font-bold text-[#171B35]/75 mb-1">
                      Reason they gave
                    </label>
                    <input
                      id="req-reason"
                      type="text"
                      value={reqReason}
                      onChange={(e) => setReqReason(e.target.value)}
                      className="w-full rounded-xl border border-[#D4C7EC] bg-[#FFF9FC] px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F3F0FF] p-4 text-sm text-[#171B35] font-medium">
                  “{summaryText}”
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#171B35] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#E84D91]"
                  />
                  <span>
                    I confirm I want to copy or share this summary myself (no OTP or PIN is included).
                  </span>
                </label>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4263EB] text-white font-semibold text-sm hover:bg-[#3452d1] cursor-pointer"
                  >
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copy Summary</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D4C7EC] bg-white text-[#171B35] font-semibold text-sm hover:bg-[#F3F0FF] cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 text-[#E84D91]" aria-hidden="true" />
                    <span>Share</span>
                  </button>
                </div>

                {copiedNotice && (
                  <p className="text-xs font-semibold text-[#155E75] flex items-start gap-1.5">
                    <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{copiedNotice}</span>
                  </p>
                )}
              </div>

              {/* Family Safety Review Checklist */}
              <div className="bs-card bg-white border border-[#E6DDF5] rounded-3xl p-6 space-y-4 shadow-sm">
                <h2 className="text-lg font-bold font-display text-[#171B35] flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#4263EB]" aria-hidden="true" />
                  <span>Family Safety Review Checklist</span>
                </h2>
                <div className="space-y-2.5">
                  {FAMILY_CHECKLIST_ITEMS.map((item) => {
                    const checked = familyState.checklistCompleted.includes(item);
                    return (
                      <label
                        key={item}
                        className="flex items-start gap-3 p-3 rounded-xl border border-[#EAE2F6] bg-[#FFF9FC] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const nextList = e.target.checked
                              ? [...familyState.checklistCompleted, item]
                              : familyState.checklistCompleted.filter((x) => x !== item);
                            updateFamily({ ...familyState, checklistCompleted: nextList });
                          }}
                          className="mt-1 w-4 h-4 accent-[#4263EB]"
                        />
                        <span className="text-sm text-[#171B35]">{item}</span>
                      </label>
                    );
                  })}
                </div>
                <p className="text-xs font-semibold text-[#4263EB] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {familyState.checklistCompleted.length} of {FAMILY_CHECKLIST_ITEMS.length} family agreements reviewed
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
