import type { LanguageCode } from './types.ts';

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'हिन्दी',
  as: 'অসমীয়া',
};

export const SPEECH_LANG_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  as: 'bn-IN', // Fallback voice locale when Assamese TTS voice is unavailable on device
};

export interface UiStrings {
  brandName: string;
  tagline: string;
  nav: {
    home: string;
    scan: string;
    journey: string;
    payment: string;
    family: string;
    assistant: string;
    learn: string;
    emergency: string;
  };
  a11y: {
    language: string;
    largeText: string;
    highContrast: string;
    readAloud: string;
    stopReading: string;
    voiceInput: string;
    listening: string;
  };
  home: {
    heroTitle: string;
    heroSubtitle: string;
    primaryCta: string;
    secondaryCta: string;
    journeySectionTitle: string;
    journeySectionDesc: string;
    toolsTitle: string;
    scenariosTitle: string;
    familyTitle: string;
    familyDesc: string;
    emergencyTitle: string;
    emergencyDesc: string;
  };
  common: {
    analyse: string;
    analysing: string;
    clearHistory: string;
    trySample: string;
    useDemoMode: string;
    demoBanner: string;
    aiPoweredLabel: string;
    disclaimerShort: string;
  };
  emergency: {
    call1930: string;
    reportPortal: string;
    headline: string;
    subheadline: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, UiStrings> = {
  en: {
    brandName: 'BachavSaathi',
    tagline: 'Stop. Understand. Verify. Stay Safe.',
    nav: {
      home: 'Home',
      scan: 'Scam Check',
      journey: 'Scam Journey',
      payment: 'Before You Pay',
      family: 'Family Shield',
      assistant: 'Speak to Saathi',
      learn: 'Learn & Protect',
      emergency: 'Emergency 1930',
    },
    a11y: {
      language: 'Language',
      largeText: 'Large Text',
      highContrast: 'High Contrast',
      readAloud: 'Read Aloud',
      stopReading: 'Stop Audio',
      voiceInput: 'Speak',
      listening: 'Listening...',
    },
    home: {
      heroTitle: 'Before You Trust. Before You Pay. Check With BachavSaathi.',
      heroSubtitle:
        'Understand suspicious messages, recognise digital fraud and protect the people you love.',
      primaryCta: 'Check Something Suspicious',
      secondaryCta: 'Learn Digital Safety',
      journeySectionTitle: 'Scam Journey Intelligence',
      journeySectionDesc:
        'Scams rarely start by asking for money. See how a stranger builds trust, creates fear or excitement, and pressures you into sharing an OTP or sending money.',
      toolsTitle: 'Six Ways BachavSaathi Protects Your Family',
      scenariosTitle: 'Common Scams Across India — Know the Signs',
      familyTitle: 'Protect Your Parents & Loved Ones Together',
      familyDesc:
        'Set up a Family Shield card with trusted relatives so nobody has to face a frightening call or urgent payment request alone.',
      emergencyTitle: 'Already Sent Money or Shared Your OTP?',
      emergencyDesc:
        'Act calmly and quickly. Call 1930 right away, contact your bank, and preserve screenshots as evidence.',
    },
    common: {
      analyse: 'Analyse Now',
      analysing: 'Checking carefully...',
      clearHistory: 'Delete Saved History',
      trySample: 'Try a Real-World Example',
      useDemoMode: 'Run Offline Demonstration Check',
      demoBanner:
        'Demonstration Mode (Offline Rules) — Live AI is unavailable right now, so this check uses basic keyword rules only.',
      aiPoweredLabel: 'AI Safety Analysis',
      disclaimerShort:
        'BachavSaathi never asks for OTPs, UPI PINs, or passwords. Automated checks can make mistakes — always verify independently.',
    },
    emergency: {
      call1930: 'Call Helpline 1930',
      reportPortal: 'Open cybercrime.gov.in',
      headline: 'Act Quickly. Stay Calm. Report Cyber Fraud Now.',
      subheadline:
        'If money was taken or an OTP/PIN was shared, every minute helps. Follow these clear steps immediately.',
    },
  },
  hi: {
    brandName: 'बचावसाथी',
    tagline: 'रुकें। समझें। जांचें। सुरक्षित रहें।',
    nav: {
      home: 'होम',
      scan: 'स्कैम जांच',
      journey: 'स्कैम यात्रा',
      payment: 'भुगतान से पहले',
      family: 'परिवार सुरक्षा',
      assistant: 'साथी से पूछें',
      learn: 'सीखें और बचें',
      emergency: 'आपातकालीन 1930',
    },
    a11y: {
      language: 'भाषा',
      largeText: 'बड़ा अक्षर',
      highContrast: 'हाई कॉन्ट्रास्ट',
      readAloud: 'सुनें',
      stopReading: 'रोकें',
      voiceInput: 'बोलकर लिखें',
      listening: 'सुन रहे हैं...',
    },
    home: {
      heroTitle: 'भरोसा करने से पहले। पैसे भेजने से पहले। बचावसाथी से जांचें।',
      heroSubtitle:
        'संदिग्ध संदेशों को आसान भाषा में समझें, डिजिटल धोखाधड़ी पहचानें और अपने परिवार को सुरक्षित रखें।',
      primaryCta: 'संदिग्ध संदेश जांचें',
      secondaryCta: 'डिजिटल सुरक्षा सीखें',
      journeySectionTitle: 'स्कैम जर्नी इंटेलिजेंस',
      journeySectionDesc:
        'ठगी अक्सर सीधे पैसे मांगकर शुरू नहीं होती। देखें कि कैसे अनजान व्यक्ति पहले भरोसा बनाता है, फिर डर या लालच दिखाकर OTP या पैसे मांगता है।',
      toolsTitle: 'बचावसाथी आपके परिवार की रक्षा कैसे करता है',
      scenariosTitle: 'भारत में होने वाले आम डिजिटल फ्रॉड',
      familyTitle: 'माता-पिता और अपनों की मिलकर सुरक्षा करें',
      familyDesc:
        'परिवार के भरोसेमंद लोगों का सुरक्षा कार्ड बनाएं ताकि कोई भी डर या जल्दबाजी में अकेले पैसे न भेजे।',
      emergencyTitle: 'क्या आपने पहले ही पैसे भेज दिए या OTP बता दिया?',
      emergencyDesc:
        'घबराएं नहीं, तुरंत कदम उठाएं। 1930 पर कॉल करें, अपने बैंक को बताएं और स्क्रीनशॉट संभालकर रखें।',
    },
    common: {
      analyse: 'अभी जांच करें',
      analysing: 'ध्यान से जांच हो रही है...',
      clearHistory: 'इतिहास मिटाएं',
      trySample: 'उदाहरण देखें',
      useDemoMode: 'ऑफ़लाइन डेमो जांच चलाएं',
      demoBanner:
        'डेमो मोड (ऑफ़लाइन नियम) — लाइव AI अभी उपलब्ध नहीं है, इसलिए यह जांच केवल बुनियादी शब्दों पर आधारित है।',
      aiPoweredLabel: 'AI सुरक्षा विश्लेषण',
      disclaimerShort:
        'बचावसाथी कभी भी OTP, UPI PIN या पासवर्ड नहीं मांगता। स्वचालित जांच में गलती हो सकती है — हमेशा खुद भी पुष्टि करें।',
    },
    emergency: {
      call1930: 'हेल्पलाइन 1930 पर कॉल करें',
      reportPortal: 'cybercrime.gov.in खोलें',
      headline: 'शांत रहें। तुरंत कदम उठाएं। साइबर ठगी की रिपोर्ट करें।',
      subheadline:
        'यदि पैसे कट गए हैं या OTP/PIN साझा हो गया है, तो हर मिनट कीमती है। नीचे दिए गए कदम तुरंत अपनाएं।',
    },
  },
  as: {
    brandName: 'বচাৱসাথী',
    tagline: 'ৰ’ব। বুজক। পৰীক্ষা কৰক। সুৰক্ষিত থাকক।',
    nav: {
      home: 'হোম',
      scan: 'স্কেম পৰীক্ষা',
      journey: 'স্কেম যাত্ৰা',
      payment: 'পইচা পঠিওৱাৰ আগতে',
      family: 'পৰিয়াল সুৰক্ষা',
      assistant: 'সাথীক সোধক',
      learn: 'শিকক আৰু বাচক',
      emergency: 'জৰুৰী ১৯৩০',
    },
    a11y: {
      language: 'ভাষা',
      largeText: 'ডাঙৰ আখৰ',
      highContrast: 'হাই কণ্ট্ৰাষ্ট',
      readAloud: 'শুনক',
      stopReading: 'বন্ধ কৰক',
      voiceInput: 'কৈ লিখক',
      listening: 'শুনি আছে...',
    },
    home: {
      heroTitle: 'বিশ্বাস কৰাৰ আগতে। পইচা পঠিওৱাৰ আগতে। বচাৱসাথীৰে পৰীক্ষা কৰক।',
      heroSubtitle:
        'সন্দেহজনক বাৰ্তা সহজ ভাষাত বুজক, ডিজিটেল প্ৰৱঞ্চনা চিনাক্ত কৰক আৰু আপোনাৰ প্ৰিয়জনক সুৰক্ষিত ৰাখক।',
      primaryCta: 'সন্দেহজনক বাৰ্তা পৰীক্ষা কৰক',
      secondaryCta: 'ডিজিটেল সুৰক্ষা শিকক',
      journeySectionTitle: 'স্কেম জাৰ্নি ইণ্টেলিজেন্স',
      journeySectionDesc:
        'প্ৰৱঞ্চকসকলে প্ৰথমতে পইচা নোসোধে। চাওক কেনেকৈ এজন অচিনাকি মানুহে বিশ্বাস গঢ়ি, ভয় বা লোভ দেখুৱাই OTP বা পইচা বিচাৰে।',
      toolsTitle: 'বচাৱসাথীয়ে আপোনাৰ পৰিয়ালক কেনেকৈ সুৰক্ষিত কৰে',
      scenariosTitle: 'সাধাৰণ ডিজিটেল প্ৰৱঞ্চনা চিনাক্ত কৰক',
      familyTitle: 'পিতৃ-মাতৃ আৰু আপোনজনক একেলগে সুৰক্ষা দিয়ক',
      familyDesc:
        'পৰিয়ালৰ বিশ্বাসী মানুহৰ সুৰক্ষা কাৰ্ড বনাওক যাতে কোনেও ভয় বা খৰখেদাত অকলে পইচা নপঠিয়ায়।',
      emergencyTitle: 'ইতিমধ্যে পইচা পঠিয়ালে নেকি বা OTP কৈ দিলে নেকি?',
      emergencyDesc:
        'ভয় নাখাব, লগে লগে পদক্ষেপ লওক। ১৯৩০ নম্বৰত ফোন কৰক, বেংকক জনাওক আৰু স্ক্ৰীনশ্বট ৰাখক।',
    },
    common: {
      analyse: 'এতিয়াই পৰীক্ষা কৰক',
      analysing: 'ভালদৰে পৰীক্ষা চলি আছে...',
      clearHistory: 'ইতিহাস মচি পেলাওক',
      trySample: 'উদাহৰণ চাওক',
      useDemoMode: 'অফলাইন ডেমো পৰীক্ষা চলাওক',
      demoBanner:
        'ডেমো মোড (অফলাইন নিয়ম) — লাইভ AI বৰ্তমান উপলব্ধ নহয়, সেয়ে এই পৰীক্ষা কেৱল সাধাৰণ শব্দৰ ওপৰত ভিত্তি কৰি কৰা হৈছে।',
      aiPoweredLabel: 'AI সুৰক্ষা বিশ্লেষণ',
      disclaimerShort:
        'বচাৱসাথীয়ে কেতিয়াও OTP, UPI PIN বা পাছৱৰ্ড নিবিচাৰে। স্বয়ংক্ৰিয় পৰীক্ষাত ভুল হ’ব পাৰে — সদায় নিজেও নিশ্চিত হওক।',
    },
    emergency: {
      call1930: 'হেল্পলাইন ১৯৩০ লৈ ফোন কৰক',
      reportPortal: 'cybercrime.gov.in খোলক',
      headline: 'শান্ত থাকক। তৎক্ষণাৎ পদক্ষেপ লওক। চাইবাৰ প্ৰৱঞ্চনাৰ খবৰ দিয়ক।',
      subheadline:
        'যদি পইচা কাটি গৈছে বা OTP/PIN দিয়া হৈছে, তেন্তে প্ৰতিটো মিনিট গুৰুত্বপূৰ্ণ। তলৰ পদক্ষেপবোৰ লগে লগে মানি চলক।',
    },
  },
};
