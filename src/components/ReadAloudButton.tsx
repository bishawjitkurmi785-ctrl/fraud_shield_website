import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TRANSLATIONS } from '../lib/i18n.ts';
import { isSpeechSynthesisSupported, speakText, stopSpeaking } from '../lib/speech.ts';
import type { LanguageCode } from '../lib/types.ts';

interface ReadAloudButtonProps {
  text: string;
  language: LanguageCode;
  label?: string;
  className?: string;
}

export function ReadAloudButton({
  text,
  language,
  label,
  className = '',
}: ReadAloudButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setSupported(isSpeechSynthesisSupported());
    return () => {
      stopSpeaking();
    };
  }, []);

  const t = TRANSLATIONS[language].a11y;

  const handleToggle = () => {
    setNotice('');
    if (!supported) {
      setNotice('Audio reading is not supported on this browser.');
      return;
    }
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    const ok = speakText(
      text,
      language,
      () => setSpeaking(false),
      () => {
        setSpeaking(false);
        setNotice('Could not play audio on this device.');
      }
    );
    if (!ok) {
      setSpeaking(false);
    }
  };

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleToggle}
        disabled={!text.trim()}
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4263EB] ${
          speaking
            ? 'bg-[#E84D91] text-white hover:bg-[#d63b7f]'
            : 'bg-[#43C6D9]/15 text-[#171B35] border border-[#43C6D9]/45 hover:bg-[#43C6D9]/25'
        } disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
        aria-pressed={speaking}
      >
        {speaking ? (
          <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <Volume2 className="w-4 h-4 shrink-0 text-[#4263EB]" aria-hidden="true" />
        )}
        <span>{speaking ? t.stopReading : label || t.readAloud}</span>
      </button>
      {notice && <span className="text-xs text-[#171B35]/75">{notice}</span>}
    </div>
  );
}
