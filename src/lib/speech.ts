import { SPEECH_LANG_MAP } from './i18n.ts';
import type { LanguageCode } from './types.ts';

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as Record<string, unknown>;
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  language: LanguageCode,
  onEnd?: () => void,
  onError?: () => void
): boolean {
  if (!isSpeechSynthesisSupported() || !text.trim()) {
    onError?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const desiredLang = SPEECH_LANG_MAP[language];
    utterance.lang = desiredLang;
    utterance.rate = 0.94;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const matched =
      voices.find((v) => v.lang.toLowerCase() === desiredLang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(desiredLang.split('-')[0].toLowerCase())) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));

    if (matched) {
      utterance.voice = matched;
    }

    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onError?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onError?.();
    return false;
  }
}

export interface VoiceListenerController {
  stop: () => void;
}

export function startVoiceRecognition(
  language: LanguageCode,
  onResult: (transcript: string) => void,
  onError: (message: string) => void,
  onEnd: () => void
): VoiceListenerController | null {
  if (!isSpeechRecognitionSupported()) {
    onError('Voice typing is not supported in this browser. Please type or paste your message.');
    return null;
  }

  const win = window as unknown as Record<string, new () => SpeechRecognitionLike>;
  const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

  interface SpeechRecognitionLike {
    lang: string;
    interimResults: boolean;
    maxAlternatives: number;
    onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onerror: ((event: { error: string }) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
  }

  try {
    const recognition = new RecognitionCtor();
    recognition.lang = SPEECH_LANG_MAP[language];
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const first = event.results?.[0]?.[0]?.transcript;
      if (first) {
        onResult(first);
      }
    };

    recognition.onerror = (event) => {
      const errCode = event?.error || 'unknown';
      if (errCode === 'not-allowed') {
        onError('Microphone access was blocked. Allow microphone permission or type your message.');
      } else {
        onError('Could not capture voice clearly. Please try again or type your message.');
      }
    };

    recognition.onend = () => onEnd();
    recognition.start();

    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch {
    onError('Voice input could not be started on this device. Please type your text.');
    return null;
  }
}
