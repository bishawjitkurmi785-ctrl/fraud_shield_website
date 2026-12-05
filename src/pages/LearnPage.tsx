import {
  BookOpen,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageShell } from '../components/PageShell.tsx';
import { ReadAloudButton } from '../components/ReadAloudButton.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import {
  clearLearnProgress,
  getLearnProgress,
  type LearnProgressState,
  saveLearnProgress,
} from '../lib/storage.ts';

interface LessonItem {
  id: string;
  title: string;
  story: string;
  keyRule: string;
  quizQuestion: string;
  options: string[];
  correctIndex: number;
  feedbackCorrect: string;
  feedbackWrong: string;
}

const LESSONS: LessonItem[] = [
  {
    id: 'upi-fraud',
    title: '01. UPI Fraud & Collect Traps',
    story:
      'Ramesh listed an old bicycle online. A buyer said he was sending ₹3,000 via UPI and told Ramesh to tap "Pay" on a notification and enter his UPI PIN.',
    keyRule: 'UPI PIN only sends money OUT of your account. Never enter it to receive money.',
    quizQuestion: 'What happens if Ramesh enters his UPI PIN on the buyer’s collect request?',
    options: [
      'He receives ₹3,000 from the buyer.',
      '₹3,000 is deducted from Ramesh’s own bank account.',
      'His bank verifies his identity safely.',
    ],
    correctIndex: 1,
    feedbackCorrect: 'Correct! Approving a collect request with your UPI PIN sends your money away.',
    feedbackWrong: 'Watch out — entering your UPI PIN always sends money out, never in.',
  },
  {
    id: 'fake-bank-calls',
    title: '02. Fake Bank KYC Calls',
    story:
      'Meena received a call from someone claiming to be her bank manager saying her KYC expired and her pension account would freeze tonight unless she clicked an SMS link.',
    keyRule: 'Banks never threaten instant closure over personal mobile numbers or ask for KYC via SMS links.',
    quizQuestion: 'What should Meena do first?',
    options: [
      'Hang up and visit her bank branch or call the official toll-free number on her passbook.',
      'Click the SMS link right away so her pension is not stopped.',
      'Read her debit card CVV to the caller.',
    ],
    correctIndex: 0,
    feedbackCorrect: 'Right choice! Always verify using the official number on your passbook or bank card.',
    feedbackWrong: 'Never click an SMS link from a panicked caller. Call the official bank number yourself.',
  },
  {
    id: 'digital-arrest',
    title: '03. "Digital Arrest" Video Calls',
    story:
      'A caller in a police uniform on WhatsApp video accused Harish of having an illegal parcel and ordered him not to leave his room or tell his children.',
    keyRule: 'Indian police, CBI, or courts NEVER conduct arrests over WhatsApp or Skype video calls.',
    quizQuestion: 'What would you do if someone threatens "Digital Arrest" on a video call?',
    options: [
      'Transfer bail money to prove innocence.',
      'Stay silent on video for hours as instructed.',
      'Disconnect the call immediately, inform family, and report on 1930 or cybercrime.gov.in.',
    ],
    correctIndex: 2,
    feedbackCorrect: 'Exactly right! Disconnecting and speaking to family breaks the scammer’s fear trap.',
    feedbackWrong: 'No real police officer demands isolation or online transfers over video calls.',
  },
  {
    id: 'job-scams',
    title: '04. Work-From-Home & Job Scams',
    story:
      'Anita joined a Telegram group offering ₹2,000 daily for liking posts. After paying a small ₹150 reward, they asked her to deposit ₹5,000 to unlock bigger payouts.',
    keyRule: 'Real employers pay you a salary. Never pay registration or "task deposit" fees for a job.',
    quizQuestion: 'Why did the scammers pay Anita ₹150 at the start?',
    options: [
      'To build false trust so she would deposit much larger sums later.',
      'Because liking posts genuinely pays ₹2,000 per day.',
      'Because it is a government employment scheme.',
    ],
    correctIndex: 0,
    feedbackCorrect: 'Spot on! Small initial payouts are bait used in task-deposit scams.',
    feedbackWrong: 'Small early payouts are a classic trick to win trust before stealing large deposits.',
  },
  {
    id: 'lottery-scams',
    title: '05. Lottery & Prize Scams',
    story:
      'Suresh got a WhatsApp voice note saying he won ₹25 lakh in a lucky draw and only needed to pay ₹4,500 "processing tax" first.',
    keyRule: 'You cannot win a lottery you never entered, and real prizes never ask for upfront tax transfers.',
    quizQuestion: 'How should Suresh respond to the ₹4,500 processing fee demand?',
    options: [
      'Pay ₹4,500 since ₹25 lakh is much bigger.',
      'Ignore and block the sender — it is an advance-fee scam.',
      'Send his Aadhaar and bank passbook photo.',
    ],
    correctIndex: 1,
    feedbackCorrect: 'Correct! Upfront "tax" or "processing" demands are always warning signs.',
    feedbackWrong: 'Never pay upfront fees to claim a surprise prize — scammers keep asking for more.',
  },
  {
    id: 'investment-scams',
    title: '06. Fake Investment & Doubling Schemes',
    story:
      'A stranger invited Prakash into a VIP stock-tip group showing screenshots of doubled money in 7 days using an unknown trading app.',
    keyRule: 'No genuine investment guarantees fast doubled returns. Only invest via SEBI-registered platforms.',
    quizQuestion: 'What is the biggest danger of unknown trading apps shared on WhatsApp?',
    options: [
      'The numbers shown on the app screen can be completely fake while your real money goes to fraudsters.',
      'The app simply runs slowly on older phones.',
      'Nothing, if someone in the group shares a profit screenshot.',
    ],
    correctIndex: 0,
    feedbackCorrect: 'Yes! Scammers control fake app dashboards to show imaginary profits.',
    feedbackWrong: 'Profit screenshots and unknown apps are easily faked to lure larger deposits.',
  },
  {
    id: 'qr-code-fraud',
    title: '07. QR Code Fraud',
    story:
      'A shop customer told Kavita he sent a QR code on WhatsApp so she could scan it and receive ₹1,200 advance.',
    keyRule: 'Scanning a QR code in a payment app is ONLY for paying money out, never receiving.',
    quizQuestion: 'Do you ever need to scan a QR code to receive money?',
    options: [
      'Yes, for business accounts.',
      'No — receiving money never requires scanning a QR code or entering a PIN.',
      'Only when the amount is above ₹1,000.',
    ],
    correctIndex: 1,
    feedbackCorrect: 'Correct! Receiving money into your bank account is automatic.',
    feedbackWrong: 'Never scan a QR code sent by someone claiming they want to pay you.',
  },
  {
    id: 'otp-theft',
    title: '08. OTP Theft & Screen-Sharing',
    story:
      'A courier caller asked Deepak for a 6-digit OTP saying it was needed to "cancel" a fake delivery.',
    keyRule: 'An OTP is your digital house key. Never read it out to anyone on a call or SMS.',
    quizQuestion: 'Could an OTP labelled "verification" actually authorise a bank payment or SIM swap?',
    options: [
      'Yes — fraudsters lie about why an OTP arrived.',
      'No, OTPs only work for courier deliveries.',
      'It is safe if the caller sounds polite.',
    ],
    correctIndex: 0,
    feedbackCorrect: 'Right! Always read the full SMS carefully and never share OTPs with callers.',
    feedbackWrong: 'Scammers regularly disguise banking or login OTPs as "cancellation" codes.',
  },
  {
    id: 'fake-customer-care',
    title: '09. Fake Customer-Care Numbers',
    story:
      'Bina searched online for a travel refund helpline and called the first number she saw on a blog. The agent asked her to install AnyDesk.',
    keyRule: 'Find helpline numbers ONLY inside the official app or official website, never from random search results.',
    quizQuestion: 'Why do scammers ask you to install AnyDesk or TeamViewer?',
    options: [
      'To improve your internet speed.',
      'To see your phone screen, read your OTPs, and control your banking apps remotely.',
      'To print your refund receipt.',
    ],
    correctIndex: 1,
    feedbackCorrect: 'Correct! Screen-sharing apps let fraudsters watch your PIN and OTP live.',
    feedbackWrong: 'Remote access apps give strangers direct visibility into your banking apps and OTPs.',
  },
  {
    id: 'ai-voice-impersonation',
    title: '10. AI Voice Impersonation Calls',
    story:
      'Grandma received a frantic voice call that sounded just like her grandson saying his phone broke and he needed ₹15,000 sent immediately to a friend’s UPI.',
    keyRule: 'AI can mimic a loved one’s voice from short social media clips. Always call their saved number directly.',
    quizQuestion: 'What is the safest step when a panicked relative’s voice asks for urgent money from a new number?',
    options: [
      'Send ₹15,000 immediately to help.',
      'Hang up and call the relative’s regular saved number or ask a family-only question.',
      'Ask the stranger on the line to promise they are real.',
    ],
    correctIndex: 1,
    feedbackCorrect: 'Wise move! Calling the saved number directly immediately exposes voice-cloning scams.',
    feedbackWrong: 'Even if the voice sounds identical, verify on their real saved number before sending money.',
  },
];

export function LearnPage() {
  const [activeId, setActiveId] = useState(LESSONS[0].id);
  const [progress, setProgress] = useState<LearnProgressState>({
    completedLessonIds: [],
    quizAnswers: {},
  });

  useEffect(() => {
    setProgress(getLearnProgress());
  }, []);

  const activeLesson = LESSONS.find((l) => l.id === activeId) || LESSONS[0];
  const answerRecord = progress.quizAnswers[activeLesson.id];

  const handleSelectOption = (optionIdx: number) => {
    const isCorrect = optionIdx === activeLesson.correctIndex;
    const completed = progress.completedLessonIds.includes(activeLesson.id)
      ? progress.completedLessonIds
      : isCorrect
      ? [...progress.completedLessonIds, activeLesson.id]
      : progress.completedLessonIds;

    const next: LearnProgressState = {
      completedLessonIds: completed,
      quizAnswers: {
        ...progress.quizAnswers,
        [activeLesson.id]: { selectedIndex: optionIdx, correct: isCorrect },
      },
    };
    setProgress(next);
    saveLearnProgress(next);
  };

  const completedCount = progress.completedLessonIds.length;

  return (
    <PageShell activePage="learn">
      {({ language }) => (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
          {/* Header */}
          <section className="rounded-3xl bg-gradient-to-br from-[#F3F0FF] via-[#FFF9FC] to-[#FCE7F3] border border-[#DFD5F6] p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-sm font-semibold text-[#8957E5]">
                Learn & Protect · Digital Literacy Hub
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-[#171B35] tracking-tight">
                Short Stories & Practical Safety Lessons
              </h1>
              <p className="text-base text-[#171B35]/80 leading-relaxed">
                Explore ten common Indian digital scams through short stories, audio explanations, and "What would you do?" quizzes.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <div className="text-sm font-bold text-[#4263EB] tabular-nums">
                  Progress: {completedCount} of {LESSONS.length} lessons completed
                </div>
                {completedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setProgress(clearLearnProgress())}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#9D174D] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Reset Progress
                  </button>
                )}
              </div>
            </div>
            <div className="lg:col-span-5">
              <SafeImage
                src="/src/assets/images/learn_digital_literacy_1796457675231.jpg"
                alt="An Indian senior citizen and younger family member learning smartphone safety together over tea"
                className="w-full max-w-sm mx-auto rounded-2xl border border-[#E6DDF5] object-cover aspect-[4/3]"
                fallbackTitle="Digital Safety Learning"
              />
            </div>
          </section>

          {/* Lesson Explorer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Lesson List */}
            <aside className="lg:col-span-4 bs-card bg-white border border-[#E6DDF5] rounded-3xl p-4 space-y-1.5 shadow-sm">
              <h2 className="px-3 py-2 text-sm font-bold text-[#171B35] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#8957E5]" aria-hidden="true" />
                <span>All 10 Lessons</span>
              </h2>
              {LESSONS.map((lesson) => {
                const isActive = lesson.id === activeLesson.id;
                const isDone = progress.completedLessonIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setActiveId(lesson.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#4263EB] text-white font-semibold'
                        : 'text-[#171B35] hover:bg-[#F3F0FF]'
                    }`}
                  >
                    <span className="truncate">{lesson.title}</span>
                    {isDone && (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#43C6D9]'}`}
                        aria-label="Completed"
                      />
                    )}
                  </button>
                );
              })}
            </aside>

            {/* Active Lesson Stage */}
            <div className="lg:col-span-8 bs-card bg-white border border-[#E6DDF5] rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="text-2xl font-extrabold font-display text-[#171B35]">
                  {activeLesson.title}
                </h2>
                <ReadAloudButton
                  text={`${activeLesson.title}. ${activeLesson.story}. Remember: ${activeLesson.keyRule}`}
                  language={language}
                  label="Listen to Lesson"
                />
              </div>

              {/* Story */}
              <div className="rounded-2xl bg-[#FFF9FC] border border-[#EAE2F6] p-5 space-y-2">
                <span className="text-xs font-bold text-[#E84D91]">Real-World Story</span>
                <p className="text-base text-[#171B35] leading-relaxed">{activeLesson.story}</p>
              </div>

              {/* Golden Rule */}
              <div className="rounded-2xl bg-[#F3F0FF] border border-[#D4C7EC] p-5 flex items-start gap-3">
                <ShieldCheck className="w-6 h-6 text-[#4263EB] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="text-xs font-bold text-[#4263EB]">Key Safety Rule</span>
                  <p className="text-base font-bold text-[#171B35] mt-0.5">{activeLesson.keyRule}</p>
                </div>
              </div>

              {/* What Would You Do Quiz */}
              <div className="space-y-4 pt-2 border-t border-[#EAE2F6]">
                <h3 className="text-lg font-bold font-display text-[#171B35]">
                  What Would You Do?
                </h3>
                <p className="text-base font-medium text-[#171B35]">{activeLesson.quizQuestion}</p>

                <div className="space-y-2.5">
                  {activeLesson.options.map((opt, idx) => {
                    const isSelected = answerRecord?.selectedIndex === idx;
                    const isRightOption = idx === activeLesson.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full text-left p-4 rounded-2xl border text-sm sm:text-base font-medium transition-colors cursor-pointer flex items-start gap-3 ${
                          isSelected
                            ? isRightOption
                              ? 'bg-[#ECFEFF] border-[#43C6D9] text-[#155E75]'
                              : 'bg-[#FFF0EC] border-[#FF8066] text-[#9F2712]'
                            : 'bg-white border-[#D4C7EC] text-[#171B35] hover:border-[#4263EB] hover:bg-[#F3F0FF]/50'
                        }`}
                      >
                        <span className="font-mono-num font-bold shrink-0">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {answerRecord && (
                  <div
                    role="status"
                    className={`rounded-2xl p-4 flex items-start gap-3 text-sm font-semibold ${
                      answerRecord.correct
                        ? 'bg-[#ECFEFF] text-[#155E75] border border-[#43C6D9]'
                        : 'bg-[#FFF0EC] text-[#9F2712] border border-[#FF8066]'
                    }`}
                  >
                    {answerRecord.correct ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span>
                      {answerRecord.correct
                        ? activeLesson.feedbackCorrect
                        : activeLesson.feedbackWrong}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
