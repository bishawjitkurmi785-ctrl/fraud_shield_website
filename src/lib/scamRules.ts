import type {
  ConfidenceLevel,
  JourneyResult,
  JourneyStage,
  JourneyStageId,
  LanguageCode,
  PaymentCheckEvaluation,
  RiskLevel,
  ScanInputType,
  ScanResult,
  UrlInspectionResult,
} from './types.ts';

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'rb.gy',
  'is.gd',
  'cutt.ly',
  'ow.ly',
  'buff.ly',
  'shorturl.at',
  'tiny.cc',
  'rebrand.ly',
]);

const RISKY_TLDS = [
  '.xyz',
  '.top',
  '.click',
  '.loan',
  '.tk',
  '.ml',
  '.ga',
  '.cf',
  '.gq',
  '.buzz',
  '.work',
  '.vip',
  '.icu',
  '.cfd',
  '.sbs',
];

const OFFICIAL_DOMAIN_HINTS = [
  'cybercrime.gov.in',
  'rbi.org.in',
  'npci.org.in',
  'uidai.gov.in',
  'incometax.gov.in',
  'sbi.co.in',
  'onlinesbi.sbi',
  'hdfcbank.com',
  'icicibank.com',
  'axisbank.com',
  'indiapost.gov.in',
  'pmkisan.gov.in',
];

const BRAND_IMPERSONATION_TOKENS = [
  'sbi',
  'hdfc',
  'icici',
  'axis',
  'pnb',
  'bob',
  'kotak',
  'paytm',
  'phonepe',
  'gpay',
  'bhim',
  'npci',
  'upi',
  'kyc',
  'aadhaar',
  'uidai',
  'pan',
  'epfo',
  'irctc',
  'indiapost',
  'kisan',
  'electricity',
  'bescom',
  'mseb',
  'refund',
  'reward',
  'lottery',
  'verify',
  'unblock',
];

export function sanitizeDisplayText(input: string, maxLength = 2000): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function extractUrlsFromText(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s<>"{}|\\^`[\]]+/gi) || [];
  return Array.from(new Set(matches.map((item) => item.replace(/[.,);!?]+$/, ''))));
}

export function inspectUrlSafety(rawUrl: string): UrlInspectionResult {
  const trimmed = sanitizeDisplayText(rawUrl, 500);
  if (!trimmed) {
    return {
      normalizedUrl: '',
      hostname: '',
      isValidSyntax: false,
      riskSignals: [],
      hasHighRiskSignals: false,
      isShortener: false,
      isOfficialGovOrBankHint: false,
      summary: 'No URL provided.',
    };
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return {
      normalizedUrl: trimmed,
      hostname: 'unsafe-scheme',
      isValidSyntax: false,
      riskSignals: ['Uses a dangerous script or data URI scheme instead of a website address.'],
      hasHighRiskSignals: true,
      isShortener: false,
      isOfficialGovOrBankHint: false,
      summary: 'Unsafe link format detected. Do not open or tap this link.',
    };
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withProtocol);
  } catch {
    return {
      normalizedUrl: trimmed,
      hostname: '',
      isValidSyntax: false,
      riskSignals: ['The text does not look like a valid standard web address.'],
      hasHighRiskSignals: true,
      isShortener: false,
      isOfficialGovOrBankHint: false,
      summary: 'Invalid web address format. Do not click unfamiliar malformed links.',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const riskSignals: string[] = [];

  if (parsed.protocol === 'http:') {
    riskSignals.push('Uses unencrypted http:// instead of secure https://.');
  }
  if (parsed.username || parsed.password || trimmed.includes('@')) {
    riskSignals.push('Contains an "@" sign inside the address, which scammers use to disguise the real website.');
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.includes(':')) {
    riskSignals.push('Uses a raw numeric IP address instead of an official organisation domain name.');
  }
  if (hostname.includes('xn--')) {
    riskSignals.push('Uses encoded international characters (punycode) that can imitate trusted bank names.');
  }

  const isShortener = URL_SHORTENERS.has(hostname);
  if (isShortener) {
    riskSignals.push('Uses a link shortener that hides the true destination website.');
  }

  const hasRiskyTld = RISKY_TLDS.some((tld) => hostname.endsWith(tld));
  if (hasRiskyTld) {
    riskSignals.push('Uses a domain ending frequently seen in temporary fraud websites.');
  }

  const dotCount = hostname.split('.').length - 1;
  if (dotCount >= 3) {
    riskSignals.push('Contains unusually many subdomains, a common trick to hide the real domain at the end.');
  }

  const isOfficialExact = OFFICIAL_DOMAIN_HINTS.some(
    (official) => hostname === official || hostname.endsWith(`.${official}`)
  );

  if (!isOfficialExact) {
    const matchedBrand = BRAND_IMPERSONATION_TOKENS.filter((token) =>
      hostname.includes(token) || parsed.pathname.toLowerCase().includes(token)
    );
    if (matchedBrand.length > 0) {
      riskSignals.push(
        `Mentions trusted financial or government words (${matchedBrand.slice(0, 3).join(', ')}) on an unverified domain (${hostname}).`
      );
    }
  }

  if (/apk|download|update-kyc|verify-pin|claim|prize|bonus/i.test(parsed.pathname + parsed.search)) {
    riskSignals.push('Path contains high-risk words such as APK download, KYC update, or prize claim.');
  }

  const hasHighRiskSignals = riskSignals.length >= 1 && !isOfficialExact;

  let summary = '';
  if (hasHighRiskSignals) {
    summary =
      'Warning signs found in this link. Do not open it, install apps from it, or enter any PIN/OTP.';
  } else if (isOfficialExact) {
    summary =
      'This address matches a known official domain format, though you should still open your bank or government portal directly from your own bookmark or official app rather than tapping links in messages.';
  } else {
    summary =
      'No obvious technical warning signs were found in the link text alone, but this is NOT a guarantee that the website is safe. Verify the sender independently before opening.';
  }

  return {
    normalizedUrl: parsed.toString(),
    hostname,
    isValidSyntax: true,
    riskSignals,
    hasHighRiskSignals,
    isShortener,
    isOfficialGovOrBankHint: isOfficialExact,
    summary,
  };
}

const VALID_RISK_LEVELS: RiskLevel[] = ['Low', 'Medium', 'High', 'Critical'];
const VALID_CONFIDENCE: ConfidenceLevel[] = ['Low', 'Moderate', 'High'];
const VALID_STAGE_IDS: JourneyStageId[] = [
  'CONTACT',
  'TRUST',
  'PRESSURE',
  'REQUEST',
  'POTENTIAL_LOSS',
];

export function normalizeRiskLevel(val: unknown): RiskLevel {
  if (typeof val === 'string') {
    const found = VALID_RISK_LEVELS.find(
      (level) => level.toLowerCase() === val.trim().toLowerCase()
    );
    if (found) return found;
  }
  return 'Medium';
}

export function normalizeConfidence(val: unknown): ConfidenceLevel {
  if (typeof val === 'string') {
    const found = VALID_CONFIDENCE.find(
      (level) => level.toLowerCase() === val.trim().toLowerCase()
    );
    if (found) return found;
  }
  return 'Moderate';
}

function toStringArray(val: unknown, fallback: string[]): string[] {
  if (Array.isArray(val)) {
    const cleaned = val
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .map((item) => sanitizeDisplayText(item, 320));
    if (cleaned.length > 0) return cleaned;
  }
  return fallback;
}

export function validateScanResult(
  raw: unknown,
  urlInspection?: UrlInspectionResult,
  source: 'gemini-ai' | 'offline-demo' = 'gemini-ai'
): ScanResult {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  let riskLevel = normalizeRiskLevel(obj.risk_level);

  if (urlInspection?.hasHighRiskSignals && riskLevel === 'Low') {
    riskLevel = 'High';
  }

  const recommendations = toStringArray(obj.safety_recommendations, [
    'Stop and do not click any links, scan QR codes, or share OTP/UPI PIN.',
    'Call the official bank, electricity board, or family member using a number you already trust.',
    'If money or banking details were shared, call 1930 or report at cybercrime.gov.in immediately.',
  ]).slice(0, 3);

  while (recommendations.length < 3) {
    recommendations.push('Verify with a trusted family member before taking any action.');
  }

  const baseUncertainty =
    typeof obj.uncertainty === 'string' && obj.uncertainty.trim().length > 0
      ? sanitizeDisplayText(obj.uncertainty, 400)
      : 'Automated analysis checks patterns in the text or link you provided, but cannot verify the real-world identity of the sender.';

  const uncertainty =
    riskLevel === 'Low'
      ? `${baseUncertainty} Note: A Low risk result is never a guarantee of safety — always verify unexpected requests independently.`
      : baseUncertainty;

  return {
    risk_level: riskLevel,
    scam_category:
      typeof obj.scam_category === 'string' && obj.scam_category.trim()
        ? sanitizeDisplayText(obj.scam_category, 140)
        : 'Suspicious or Unverified Request',
    manipulation_tactics: toStringArray(obj.manipulation_tactics, [
      'Needs independent verification before trusting',
    ]),
    suspicious_indicators: toStringArray(
      obj.suspicious_indicators,
      urlInspection?.riskSignals.length
        ? urlInspection.riskSignals
        : ['No clear proof that the sender is genuine from the message alone']
    ),
    sender_intention:
      typeof obj.sender_intention === 'string' && obj.sender_intention.trim()
        ? sanitizeDisplayText(obj.sender_intention, 350)
        : 'The sender appears to want a quick response or action from you without independent verification.',
    requested_action:
      typeof obj.requested_action === 'string' && obj.requested_action.trim()
        ? sanitizeDisplayText(obj.requested_action, 250)
        : 'Check carefully before replying, tapping links, or sending money.',
    possible_consequences:
      typeof obj.possible_consequences === 'string' && obj.possible_consequences.trim()
        ? sanitizeDisplayText(obj.possible_consequences, 350)
        : 'If this request is fraudulent, following instructions could lead to money loss or misuse of personal details.',
    explanation:
      typeof obj.explanation === 'string' && obj.explanation.trim()
        ? sanitizeDisplayText(obj.explanation, 600)
        : 'We recommend pausing and verifying this request through an official phone number or trusted family member.',
    safety_recommendations: recommendations,
    evidence_from_submission: toStringArray(obj.evidence_from_submission, [
      'Based on the message text or web link submitted for review.',
    ]),
    confidence: normalizeConfidence(obj.confidence),
    uncertainty,
    url_inspection: urlInspection,
    analysis_source: source,
    disclaimer:
      'AI and rule-based assessments can make mistakes. Never share OTPs, UPI PINs, or passwords, and never treat any result as a guarantee of safety.',
  };
}

export function validateJourneyResult(
  raw: unknown,
  source: 'gemini-ai' | 'offline-demo' = 'gemini-ai'
): JourneyResult {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const rawStages = Array.isArray(obj.stages) ? obj.stages : [];

  const defaultLabels: Record<JourneyStageId, string> = {
    CONTACT: 'Contact',
    TRUST: 'Trust Building',
    PRESSURE: 'Pressure & Urgency',
    REQUEST: 'Sensitive Request',
    POTENTIAL_LOSS: 'Potential Loss',
  };

  let stopStage: JourneyStageId = 'PRESSURE';
  if (
    typeof obj.stop_and_verify_stage === 'string' &&
    VALID_STAGE_IDS.includes(obj.stop_and_verify_stage as JourneyStageId)
  ) {
    stopStage = obj.stop_and_verify_stage as JourneyStageId;
  }

  const stages: JourneyStage[] = VALID_STAGE_IDS.map((stageId) => {
    const match = rawStages.find(
      (item): item is Record<string, unknown> =>
        Boolean(item && typeof item === 'object' && (item as Record<string, unknown>).stage === stageId)
    );
    return {
      stage: stageId,
      stage_label: defaultLabels[stageId],
      detected: Boolean(match?.detected ?? false),
      what_sender_said:
        typeof match?.what_sender_said === 'string' && match.what_sender_said.trim()
          ? sanitizeDisplayText(match.what_sender_said, 300)
          : 'Not explicitly shown in the submitted messages.',
      possible_goal:
        typeof match?.possible_goal === 'string' && match.possible_goal.trim()
          ? sanitizeDisplayText(match.possible_goal, 300)
          : 'Stage progression analysis.',
      why_suspicious:
        typeof match?.why_suspicious === 'string' && match.why_suspicious.trim()
          ? sanitizeDisplayText(match.why_suspicious, 300)
          : 'Always verify unfamiliar senders independently.',
      what_to_do:
        typeof match?.what_to_do === 'string' && match.what_to_do.trim()
          ? sanitizeDisplayText(match.what_to_do, 250)
          : 'Pause and confirm with a trusted family member or official helpline.',
      is_stop_point: stageId === stopStage,
    };
  });

  return {
    overall_risk: normalizeRiskLevel(obj.overall_risk),
    scam_pattern:
      typeof obj.scam_pattern === 'string' && obj.scam_pattern.trim()
        ? sanitizeDisplayText(obj.scam_pattern, 180)
        : 'Multi-step Social Engineering Progression',
    stop_and_verify_stage: stopStage,
    stop_and_verify_reason:
      typeof obj.stop_and_verify_reason === 'string' && obj.stop_and_verify_reason.trim()
        ? sanitizeDisplayText(obj.stop_and_verify_reason, 360)
        : 'Pause at this point before sharing any personal codes, clicking links, or sending money.',
    summary_explanation:
      typeof obj.summary_explanation === 'string' && obj.summary_explanation.trim()
        ? sanitizeDisplayText(obj.summary_explanation, 500)
        : 'Notice how the conversation moves from friendly or official-sounding contact toward urgency and a request for sensitive action.',
    stages,
    tactics_detected: toStringArray(obj.tactics_detected, [
      'Emotional pressure or false authority',
    ]),
    confidence: normalizeConfidence(obj.confidence),
    uncertainty:
      typeof obj.uncertainty === 'string' && obj.uncertainty.trim()
        ? sanitizeDisplayText(obj.uncertainty, 400)
        : 'We cannot be certain of a sender’s true identity from chat text alone. Treat unexpected requests for money or codes with caution.',
    analysis_source: source,
  };
}

export function runOfflineDemoScan(
  text: string,
  url: string,
  inputType: ScanInputType,
  language: LanguageCode = 'en'
): ScanResult {
  const combined = `${text} ${url}`.toLowerCase();
  const urlInspection = url ? inspectUrlSafety(url) : undefined;
  const embeddedUrls = extractUrlsFromText(text);
  const firstUrlInspection =
    urlInspection || (embeddedUrls[0] ? inspectUrlSafety(embeddedUrls[0]) : undefined);

  const isDigitalArrest =
    /police|cbi|ncb|customs|parcel|drugs|arrest|warrant|trai|aadhaar.*suspend|video call|skype/i.test(
      combined
    );
  const isOtpOrBankKyc =
    /otp|kyc|pan update|account.*block|suspend|debit card|sbi|hdfc|icici|netbanking|pin/i.test(
      combined
    );
  const isUpiOrQr =
    /qr|upi|collect|receive money|enter pin|paytm|phonepe|gpay|refund|cashback/i.test(
      combined
    );
  const isLotteryOrJob =
    /lottery|kbc|prize|winner|crore|lakh|job|work from home|part.?time|telegram|task|deposit|registration fee/i.test(
      combined
    );
  const isUtilityBill =
    /electricity|power.*disconnect|bill unpaid|tonight|9:?30\s*pm|meter/i.test(combined);

  let risk_level: RiskLevel = 'Medium';
  let scam_category = 'Unverified Message (Offline Demonstration Mode)';
  let sender_intention = 'Encourage you to reply quickly or click an unverified link.';
  let requested_action = 'Reply, click a link, or contact an unknown number.';
  let possible_consequences =
    'If fraudulent, this could lead to unauthorised bank transfers or misuse of personal details.';
  let explanation =
    'Demonstration mode noticed words that require caution. Pause and verify independently before acting.';
  const manipulation_tactics: string[] = [];
  const suspicious_indicators: string[] = [];
  const evidence: string[] = [];

  if (isDigitalArrest) {
    risk_level = 'Critical';
    scam_category = 'Fake Police / "Digital Arrest" Impersonation';
    sender_intention = 'Frighten you into staying on a call and transferring money to "clear" a fake case.';
    requested_action = 'Stay on video call or transfer money for verification/bail.';
    possible_consequences = 'Major financial loss and severe emotional distress.';
    explanation =
      'Real Indian police, CBI, or courts NEVER conduct "digital arrests" over WhatsApp or video calls, and never ask you to transfer money to verify innocence.';
    manipulation_tactics.push('Fear & Intimidation', 'Fake Government Authority', 'Isolation');
    suspicious_indicators.push('Threat of arrest, illegal parcel, or SIM disconnection');
    evidence.push('Mentions law enforcement, arrest, customs parcel, or urgent call demand.');
  } else if (isUpiOrQr) {
    risk_level = 'Critical';
    scam_category = 'UPI / QR Code Payment Fraud';
    sender_intention = 'Trick you into approving a payment out of your account instead of receiving money.';
    requested_action = 'Scan a QR code, approve a collect request, or enter your UPI PIN.';
    possible_consequences = 'Instant deduction of money from your linked bank account.';
    explanation =
      'Your UPI PIN is only needed to SEND money. You never have to scan a QR code or enter a UPI PIN to receive a refund, prize, or payment.';
    manipulation_tactics.push('Confusion about UPI mechanics', 'False promise of refund or payment');
    suspicious_indicators.push('Asks for UPI PIN, QR scan, or payment approval to receive funds');
    evidence.push('Mentions UPI, QR code, refund, or entering PIN to receive money.');
  } else if (isOtpOrBankKyc) {
    risk_level = 'Critical';
    scam_category = 'Bank KYC / OTP Phishing Scam';
    sender_intention = 'Steal your one-time password (OTP) or banking login details.';
    requested_action = 'Share OTP, update KYC via a link, or call an unverified mobile number.';
    possible_consequences = 'Full access to your bank account or unauthorised transactions.';
    explanation =
      'Someone is trying to scare you by claiming your bank account or SIM will be blocked. Banks never ask for your OTP, PIN, or password by message or call.';
    manipulation_tactics.push('Urgency & Panic', 'Fear of losing bank access');
    suspicious_indicators.push('Claims account/KYC will be blocked unless you act immediately');
    evidence.push('References OTP, KYC expiry, blocked account, or banking details.');
  } else if (isUtilityBill) {
    risk_level = 'High';
    scam_category = 'Fake Electricity / Utility Disconnection Threat';
    sender_intention = 'Panic you into calling a fake helpline and paying a fraudster or installing screen-sharing apps.';
    requested_action = 'Call a personal mobile number immediately to avoid power cut.';
    possible_consequences = 'Money theft via fake payment links or remote-access apps like AnyDesk.';
    explanation =
      'Electricity boards do not send personal 10-digit mobile numbers threatening same-night disconnection via SMS or WhatsApp.';
    manipulation_tactics.push('Artificial deadline ("tonight")', 'Fear of service cutoff');
    suspicious_indicators.push('Threatens immediate disconnection with a personal callback number');
    evidence.push('Mentions electricity bill disconnection tonight.');
  } else if (isLotteryOrJob) {
    risk_level = 'High';
    scam_category = 'Advance-Fee Job / Lottery Scam';
    sender_intention = 'Collect upfront "registration", "processing", or "task deposit" fees from you.';
    requested_action = 'Pay a small deposit or fee to unlock earnings or prize money.';
    possible_consequences = 'Loss of initial deposits and escalating demands for more money.';
    explanation =
      'Genuine employers and legitimate lotteries do not ask you to pay money first to receive a salary, task payout, or prize.';
    manipulation_tactics.push('Excitement & Greed', 'Too-good-to-be-true promise');
    suspicious_indicators.push('Promises easy daily income or unexpected prize money');
    evidence.push('Mentions prize, lottery, easy tasks, or upfront deposit.');
  } else if (firstUrlInspection?.hasHighRiskSignals) {
    risk_level = 'High';
    scam_category = 'Suspicious Web Link';
    sender_intention = 'Direct you to an unverified website that may collect personal details or install harmful apps.';
    requested_action = 'Tap an external link.';
    possible_consequences = 'Phishing of bank details or malware installation.';
    explanation = firstUrlInspection.summary;
    manipulation_tactics.push('Disguised link destination');
    suspicious_indicators.push(...firstUrlInspection.riskSignals);
    evidence.push(`Submitted URL: ${firstUrlInspection.normalizedUrl}`);
  } else {
    risk_level = 'Low';
    scam_category = 'No Strong Fraud Keywords Matched (Demo Check)';
    sender_intention = 'Unclear from the submitted text alone.';
    requested_action = 'Review carefully before replying.';
    possible_consequences = 'Unknown — automated keyword checks cannot detect every polite or subtle scam.';
    explanation =
      language === 'hi'
        ? 'डेमो जांच में कोई स्पष्ट चेतावनी शब्द नहीं मिला, लेकिन यह सुरक्षा की गारंटी नहीं है। अनजान संदेश पर भरोसा करने से पहले जांच करें।'
        : language === 'as'
        ? 'ডেমো পৰীক্ষাত স্পষ্ট সতৰ্কবাণী পোৱা নগ’ল, কিন্তু ই সুৰক্ষাৰ নিশ্চয়তা নহয়। অচিনাকি অনুৰোধৰ আগতে নিজেই পৰীক্ষা কৰক।'
        : 'Offline demonstration mode did not match common fraud keywords, but that is NOT a guarantee of safety. Always double-check unexpected requests.';
    manipulation_tactics.push('None clearly identified by keyword rules');
    suspicious_indicators.push('Source identity cannot be confirmed from text alone');
    evidence.push(`Input type checked: ${inputType}`);
  }

  return validateScanResult(
    {
      risk_level,
      scam_category,
      manipulation_tactics,
      suspicious_indicators,
      sender_intention,
      requested_action,
      possible_consequences,
      explanation,
      safety_recommendations: [
        'Do not click links, scan QR codes, or share any OTP or UPI PIN.',
        'Verify by calling your bank or family member using a saved, trusted phone number.',
        'If you already paid or shared a code, call 1930 or visit cybercrime.gov.in immediately.',
      ],
      evidence_from_submission: evidence,
      confidence: risk_level === 'Low' ? 'Low' : 'Moderate',
      uncertainty:
        'Shown in Offline Demonstration Mode (rule-based check) because live Gemini AI was unavailable or not selected.',
    },
    firstUrlInspection,
    'offline-demo'
  );
}

export function runOfflineDemoJourney(
  messages: string[],
  _language: LanguageCode = 'en'
): JourneyResult {
  const cleaned = messages.map((m) => sanitizeDisplayText(m, 500)).filter(Boolean);
  const fullText = cleaned.join(' ').toLowerCase();

  const findMatch = (regex: RegExp, fallbackIdx: number) => {
    const found = cleaned.find((m) => regex.test(m));
    return found || cleaned[Math.min(fallbackIdx, Math.max(0, cleaned.length - 1))] || '';
  };

  const hasPressure = /urgent|today|tonight|block|arrest|expire|immediately|minutes|last chance|police/i.test(
    fullText
  );
  const hasRequest = /otp|pin|upi|qr|pay|transfer|rupees|rs\.?|₹|aadhaar|pan|link|click|anydesk/i.test(
    fullText
  );

  const stopStage: JourneyStageId = hasPressure
    ? 'PRESSURE'
    : hasRequest
    ? 'REQUEST'
    : 'TRUST';

  return validateJourneyResult(
    {
      overall_risk: hasRequest || hasPressure ? 'High' : 'Medium',
      scam_pattern: 'Progressive Trust-to-Pressure Manipulation (Offline Demo)',
      stop_and_verify_stage: stopStage,
      stop_and_verify_reason:
        'Stop here when an unfamiliar person creates urgency or asks for sensitive codes or money. Legitimate organisations give you time to verify.',
      summary_explanation:
        'Scammers rarely demand money in the very first message. Notice how the tone shifts from polite contact to urgency and then a payment or OTP request.',
      tactics_detected: [
        'Friendly or official opening',
        hasPressure ? 'Artificial urgency / fear' : 'Gradual persuasion',
        hasRequest ? 'Request for money, OTP, or remote access' : 'Setup for sensitive request',
      ],
      confidence: 'Moderate',
      uncertainty:
        'Offline Demonstration Mode estimates conversation stages using text cues and cannot confirm the sender’s real identity.',
      stages: [
        {
          stage: 'CONTACT',
          detected: cleaned.length >= 1,
          what_sender_said: findMatch(/hello|hi|sir|madam|dear|greetings|calling from/i, 0),
          possible_goal: 'Start a conversation and appear harmless or official.',
          why_suspicious: 'Unsolicited messages from unknown numbers often imitate banks, delivery agents, or helpful strangers.',
          what_to_do: 'Note that you did not initiate this contact. Stay cautious.',
        },
        {
          stage: 'TRUST',
          detected: cleaned.length >= 2 || /bank|officer|manager|company|congratulations|verify|help/i.test(fullText),
          what_sender_said: findMatch(/bank|officer|company|manager|help|selected|prize|offer/i, 1),
          possible_goal: 'Make you feel safe or excited by claiming official authority or an opportunity.',
          why_suspicious: 'Anyone can type a company name or send a fake badge photo on WhatsApp.',
          what_to_do: 'Verify the claim directly through the official website or app, not through this chat.',
        },
        {
          stage: 'PRESSURE',
          detected: hasPressure,
          what_sender_said: hasPressure
            ? findMatch(/urgent|today|tonight|block|arrest|expire|immediately|minutes|police/i, 2)
            : 'No strong urgency phrase detected yet, though pressure often appears before payment.',
          possible_goal: 'Create fear or excitement so you act quickly without asking family for advice.',
          why_suspicious: 'Scammers rush you because calm verification exposes their lie.',
          what_to_do: 'STOP HERE. Put the phone down for 5 minutes and talk to a trusted family member.',
        },
        {
          stage: 'REQUEST',
          detected: hasRequest,
          what_sender_said: hasRequest
            ? findMatch(/otp|pin|upi|qr|pay|transfer|rupees|rs\.?|₹|aadhaar|link|anydesk/i, 3)
            : 'No direct payment or OTP demand detected yet.',
          possible_goal: 'Obtain money, an OTP, a UPI PIN approval, or remote control of your phone.',
          why_suspicious: 'You never need to pay a fee or enter a PIN/OTP to receive money or stay out of trouble.',
          what_to_do: 'Refuse the request completely. Never enter your UPI PIN or share an OTP.',
        },
        {
          stage: 'POTENTIAL_LOSS',
          detected: hasRequest,
          what_sender_said: 'Once money is sent or an OTP is shared, the sender often disappears or demands more fees.',
          possible_goal: 'Drain your account or take control of your banking access.',
          why_suspicious: 'Reversing authorised UPI transfers becomes very difficult after time passes.',
          what_to_do: 'If you already transferred money or shared codes, call 1930 and your bank immediately.',
        },
      ],
    },
    'offline-demo'
  );
}

export function evaluatePaymentScenario(input: {
  scenarioType: string;
  askedToEnterPinToReceive: 'yes' | 'no' | 'unsure';
  pressureToPayNow: 'yes' | 'no';
  verifiedIndependently: 'yes' | 'no';
  sharingOtpOrScreen: 'yes' | 'no';
}): PaymentCheckEvaluation {
  const highRiskTriggers = [
    'qr-receive',
    'pin-otp-request',
    'fake-refund',
    'upi-collect',
    'job-deposit',
    'fake-support',
    'investment-deposit',
  ];

  const isExplicitDanger =
    input.askedToEnterPinToReceive === 'yes' ||
    input.sharingOtpOrScreen === 'yes' ||
    highRiskTriggers.includes(input.scenarioType);

  if (isExplicitDanger) {
    let headline = 'HIGH RISK — Do NOT enter your UPI PIN or send money';
    let plain_explanation =
      'Your UPI PIN authorises money leaving your account. You NEVER need to enter your UPI PIN, scan a QR code, or approve a collect request to receive money or a refund.';
    let why_dangerous =
      'Fraudsters disguise a "Pay" request as a "Receive" reward or refund. The moment you type your PIN, money is debited from your bank account.';

    if (input.scenarioType === 'job-deposit') {
      headline = 'HIGH RISK — Advance-Fee Job or Task Scam Pattern';
      plain_explanation =
        'Genuine employers never ask you to pay a registration deposit, security fee, or "task recharge" before releasing your salary.';
      why_dangerous =
        'Scammers often give one tiny initial payout to win trust, then trap victims into paying larger deposits they never return.';
    } else if (input.scenarioType === 'investment-deposit') {
      headline = 'HIGH RISK — Unregulated Investment / Guaranteed Return Trap';
      plain_explanation =
        'Promises of doubled money, fixed daily profits, or secret WhatsApp/Telegram trading groups are common signs of investment fraud.';
      why_dangerous =
        'Fake dashboards show imaginary profits until you try to withdraw, at which point they demand taxes or disappear.';
    } else if (input.scenarioType === 'fake-support') {
      headline = 'HIGH RISK — Fake Customer Care Payment or Screen-Sharing Trap';
      plain_explanation =
        'Real customer support never asks you to download screen-sharing apps (AnyDesk, TeamViewer) or pay ₹10 to "activate" a refund.';
      why_dangerous =
        'Searching customer care numbers on random web pages often leads to fake call centers set up by scammers.';
    }

    if (input.sharingOtpOrScreen === 'yes') {
      plain_explanation +=
        ' Also, never share an OTP or install remote-screen apps during a payment call.';
    }

    return {
      verdict: 'HIGH RISK',
      headline,
      plain_explanation,
      why_dangerous,
      verification_steps: [
        'Close the payment app immediately without entering your UPI PIN.',
        'Do not tap "Pay", "Accept", or "Approve" on any incoming collect notification.',
        'Check your actual bank balance inside your official banking app or by calling your bank directly.',
      ],
      checklist: [
        'Have I confirmed I am SENDING money (not expecting to receive money)?',
        'Did I find this person or number from an official app, never from a random SMS or WhatsApp forward?',
        'Have I talked to a trusted family member if someone is rushing me?',
      ],
    };
  }

  if (input.pressureToPayNow === 'yes' || input.verifiedIndependently === 'no' || input.askedToEnterPinToReceive === 'unsure') {
    return {
      verdict: 'STOP AND VERIFY',
      headline: 'STOP AND VERIFY — Do not pay until you confirm independently',
      plain_explanation:
        'You have not yet independently verified who is asking for money, or they are pressuring you to hurry. Pausing for 5 minutes protects your savings.',
      why_dangerous:
        'Once a UPI or bank transfer is completed with your PIN, it cannot be undone with a single tap.',
      verification_steps: [
        'Call the person or organisation on a phone number you already had saved before today.',
        'If someone claims to be a relative in trouble, call their regular number or speak to another family member first.',
        'Verify the receiver’s registered banking name carefully on the payment confirmation screen.',
      ],
      checklist: [
        'I verified the receiver by calling a trusted number I already knew.',
        'Nobody is rushing me with threats of arrest, disconnection, or expiring offers.',
        'I am intentionally paying for a genuine purchase or to someone I know.',
      ],
    };
  }

  return {
    verdict: 'NO OBVIOUS WARNING FOUND — VERIFY INDEPENDENTLY',
    headline: 'NO OBVIOUS WARNING FOUND — Still verify independently before paying',
    plain_explanation:
      'Based on your answers, none of the classic UPI trap flags appeared. However, BachavSaathi never approves or guarantees any payment — always double-check the recipient name and amount yourself.',
    why_dangerous:
      'Even familiar contacts can have their WhatsApp hacked. Always check the verified bank name shown inside your UPI app before entering your PIN.',
    verification_steps: [
      'Confirm the recipient’s real banking name displayed in your UPI app matches who you intend to pay.',
      'Confirm the exact rupee amount carefully before entering your UPI PIN.',
      'Remember: BachavSaathi never initiates, approves, or guarantees payments.',
    ],
    checklist: [
      'I confirmed the recipient’s bank account name on screen.',
      'I double-checked the rupee amount.',
      'I am not entering my PIN to receive money or claim a refund.',
    ],
  };
}
