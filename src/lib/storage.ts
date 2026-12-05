import type {
  FamilyGroupState,
  LanguageCode,
  ScanHistoryItem,
} from './types.ts';

const KEYS = {
  language: 'bachavsaathi_lang_v1',
  largeText: 'bachavsaathi_large_text_v1',
  highContrast: 'bachavsaathi_high_contrast_v1',
  scanHistory: 'bachavsaathi_scan_history_v1',
  familyGroup: 'bachavsaathi_family_group_v1',
  learnProgress: 'bachavsaathi_learn_progress_v1',
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getSavedLanguage(): LanguageCode {
  try {
    const val = window.localStorage.getItem(KEYS.language);
    if (val === 'en' || val === 'hi' || val === 'as') return val;
  } catch {
    // ignore
  }
  return 'en';
}

export function saveLanguage(lang: LanguageCode): void {
  try {
    window.localStorage.setItem(KEYS.language, lang);
  } catch {
    // ignore
  }
}

export function getAccessibilityPrefs(): { largeText: boolean; highContrast: boolean } {
  try {
    return {
      largeText: window.localStorage.getItem(KEYS.largeText) === 'true',
      highContrast: window.localStorage.getItem(KEYS.highContrast) === 'true',
    };
  } catch {
    return { largeText: false, highContrast: false };
  }
}

export function saveAccessibilityPrefs(prefs: {
  largeText: boolean;
  highContrast: boolean;
}): void {
  try {
    window.localStorage.setItem(KEYS.largeText, String(prefs.largeText));
    window.localStorage.setItem(KEYS.highContrast, String(prefs.highContrast));
  } catch {
    // ignore
  }
}

export function getScanHistory(): ScanHistoryItem[] {
  return safeReadJson<ScanHistoryItem[]>(KEYS.scanHistory, []);
}

export function addScanHistoryItem(item: ScanHistoryItem): ScanHistoryItem[] {
  const existing = getScanHistory();
  const next = [item, ...existing].slice(0, 12);
  safeWriteJson(KEYS.scanHistory, next);
  return next;
}

export function clearScanHistory(): void {
  try {
    window.localStorage.removeItem(KEYS.scanHistory);
  } catch {
    // ignore
  }
}

export const DEFAULT_FAMILY_STATE: FamilyGroupState = {
  groupName: 'Our Family Safety Circle (Demo)',
  protectedMemberName: 'Maa & Papa',
  emergencyNote:
    'Rule at home: Never share an OTP, never scan a QR code to receive money, and call a family verifier before paying any stranger.',
  contacts: [
    {
      id: 'demo-contact-1',
      name: 'Rohan Sharma (Son — Simulated Demo)',
      relationship: 'Son / Primary Verifier',
      phone: '+91 98XXX XXXXX',
      preferredLanguage: 'hi',
      roleNote: 'Call first before paying any unexpected bill or bank request.',
    },
    {
      id: 'demo-contact-2',
      name: 'Ananya Das (Daughter — Simulated Demo)',
      relationship: 'Daughter / Backup Verifier',
      phone: '+91 97XXX XXXXX',
      preferredLanguage: 'as',
      roleNote: 'Helps check suspicious WhatsApp forwards and links.',
    },
  ],
  checklistCompleted: [],
  savedSummaries: [],
};

export function getFamilyGroupState(): FamilyGroupState {
  return safeReadJson<FamilyGroupState>(KEYS.familyGroup, DEFAULT_FAMILY_STATE);
}

export function saveFamilyGroupState(state: FamilyGroupState): void {
  safeWriteJson(KEYS.familyGroup, state);
}

export function resetFamilyGroupState(): FamilyGroupState {
  safeWriteJson(KEYS.familyGroup, DEFAULT_FAMILY_STATE);
  return DEFAULT_FAMILY_STATE;
}

export interface LearnProgressState {
  completedLessonIds: string[];
  quizAnswers: Record<string, { selectedIndex: number; correct: boolean }>;
}

export function getLearnProgress(): LearnProgressState {
  return safeReadJson<LearnProgressState>(KEYS.learnProgress, {
    completedLessonIds: [],
    quizAnswers: {},
  });
}

export function saveLearnProgress(state: LearnProgressState): void {
  safeWriteJson(KEYS.learnProgress, state);
}

export function clearLearnProgress(): LearnProgressState {
  const empty: LearnProgressState = { completedLessonIds: [], quizAnswers: {} };
  safeWriteJson(KEYS.learnProgress, empty);
  return empty;
}
