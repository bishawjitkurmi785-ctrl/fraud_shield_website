import {
  Contrast,
  Globe,
  Menu,
  PhoneCall,
  ShieldCheck,
  Type as TypeIcon,
  X,
} from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { LANGUAGE_LABELS, TRANSLATIONS } from '../lib/i18n.ts';
import {
  getAccessibilityPrefs,
  getSavedLanguage,
  saveAccessibilityPrefs,
  saveLanguage,
} from '../lib/storage.ts';
import type { LanguageCode } from '../lib/types.ts';

export type PageId =
  | 'home'
  | 'scan'
  | 'journey'
  | 'payment'
  | 'family'
  | 'assistant'
  | 'learn'
  | 'emergency';

interface PageShellProps {
  activePage: PageId;
  children: (ctx: {
    language: LanguageCode;
    setLanguage: (lang: LanguageCode) => void;
    largeText: boolean;
    highContrast: boolean;
  }) => ReactNode;
}

const NAV_ITEMS: Array<{ id: PageId; href: string; labelKey: keyof typeof TRANSLATIONS.en.nav }> = [
  { id: 'scan', href: '/scan.html', labelKey: 'scan' },
  { id: 'journey', href: '/journey.html', labelKey: 'journey' },
  { id: 'payment', href: '/payment-check.html', labelKey: 'payment' },
  { id: 'family', href: '/family.html', labelKey: 'family' },
  { id: 'assistant', href: '/assistant.html', labelKey: 'assistant' },
  { id: 'learn', href: '/learn.html', labelKey: 'learn' },
];

export function PageShell({ activePage, children }: PageShellProps) {
  const [language, setLanguageState] = useState<LanguageCode>('en');
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setLanguageState(getSavedLanguage());
    const prefs = getAccessibilityPrefs();
    setLargeText(prefs.largeText);
    setHighContrast(prefs.highContrast);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('large-text', largeText);
    root.classList.toggle('high-contrast', highContrast);
    root.lang = language === 'hi' ? 'hi' : language === 'as' ? 'as' : 'en';
    saveAccessibilityPrefs({ largeText, highContrast });
  }, [largeText, highContrast, language]);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    saveLanguage(lang);
  };

  const t = TRANSLATIONS[language];

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9FC] text-[#171B35]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-[#171B35] focus:text-white focus:px-4 focus:py-2 focus:rounded-lg"
      >
        Skip to main content
      </a>

      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E6DDF5]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-6 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="/index.html"
            className="inline-flex items-center gap-2 text-lg sm:text-xl font-extrabold tracking-tight text-[#171B35] whitespace-nowrap shrink-0 font-display focus-visible:outline-2 focus-visible:outline-[#4263EB] rounded-lg"
          >
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bs-brand-gradient flex items-center justify-center text-white shadow-sm shrink-0">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
            </span>
            <span>{t.brandName}</span>
          </a>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-medium text-[#171B35]/80"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#4263EB] text-[#4263EB] font-semibold'
                      : 'border-transparent hover:text-[#4263EB] hover:border-[#F5A6C8]'
                  }`}
                >
                  {t.nav[item.labelKey]}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Primary Emergency Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/emergency.html"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 shadow-sm ${
                activePage === 'emergency'
                  ? 'bg-[#171B35] text-white'
                  : 'bg-[#FF8066] text-[#171B35] hover:bg-[#ff6d4f]'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
              <span>{t.nav.emergency}</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-[#E6DDF5] bg-white text-[#171B35] hover:bg-[#F3F0FF] cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="lg:hidden border-t border-[#E6DDF5] bg-white px-4 py-4 space-y-1.5"
          >
            <a
              href="/index.html"
              aria-current={activePage === 'home' ? 'page' : undefined}
              className={`block px-3 py-2.5 rounded-xl text-base font-medium ${
                activePage === 'home'
                  ? 'bg-[#F3F0FF] text-[#4263EB] font-semibold'
                  : 'text-[#171B35] hover:bg-[#F3F0FF]/60'
              }`}
            >
              {t.nav.home}
            </a>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                aria-current={activePage === item.id ? 'page' : undefined}
                className={`block px-3 py-2.5 rounded-xl text-base font-medium ${
                  activePage === item.id
                    ? 'bg-[#F3F0FF] text-[#4263EB] font-semibold'
                    : 'text-[#171B35] hover:bg-[#F3F0FF]/60'
                }`}
              >
                {t.nav[item.labelKey]}
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* Utility Strip: Language & Accessibility Controls (separate from header contract) */}
      <div className="bg-[#F3F0FF] border-b border-[#E6DDF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#171B35]/80">
              <Globe className="w-4 h-4 text-[#8957E5]" aria-hidden="true" />
              <span>{t.a11y.language}:</span>
            </span>
            <div className="inline-flex items-center p-0.5 rounded-lg bg-white border border-[#DFD5F6]">
              {(['en', 'hi', 'as'] as LanguageCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLanguage(code)}
                  aria-pressed={language === code}
                  className={`px-2.5 py-1 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    language === code
                      ? 'bg-[#4263EB] text-white'
                      : 'text-[#171B35]/80 hover:text-[#171B35] hover:bg-[#F3F0FF]'
                  }`}
                >
                  {LANGUAGE_LABELS[code]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setLargeText((v) => !v)}
              aria-pressed={largeText}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                largeText
                  ? 'bg-[#171B35] text-white border-[#171B35]'
                  : 'bg-white text-[#171B35] border-[#DFD5F6] hover:border-[#8957E5]'
              }`}
            >
              <TypeIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.a11y.largeText}</span>
            </button>

            <button
              type="button"
              onClick={() => setHighContrast((v) => !v)}
              aria-pressed={highContrast}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                highContrast
                  ? 'bg-[#171B35] text-white border-[#171B35]'
                  : 'bg-white text-[#171B35] border-[#DFD5F6] hover:border-[#4263EB]'
              }`}
            >
              <Contrast className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.a11y.highContrast}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        {children({ language, setLanguage, largeText, highContrast })}
      </main>

      {/* Quiet, Helpful Footer */}
      <footer className="bg-[#171B35] text-white mt-16 border-t border-white/10">
        <div className="h-1.5 w-full bs-accent-bar" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <a
              href="/index.html"
              className="inline-flex items-center gap-2.5 text-xl font-extrabold font-display text-white"
            >
              <span className="w-8 h-8 rounded-lg bs-brand-gradient flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-white" aria-hidden="true" />
              </span>
              <span>BachavSaathi</span>
            </a>
            <p className="text-sm text-white/80 max-w-md leading-relaxed">
              {t.tagline} Built to help Indian families pause, understand manipulation, and verify requests before sending money or sharing OTPs.
            </p>
            <p className="text-xs text-white/65 max-w-md">
              {t.common.disclaimerShort}
            </p>
          </div>

          <div className="md:col-span-4 space-y-2">
            <h2 className="text-sm font-semibold text-[#F5A6C8] font-display">
              Safety Tools
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-white/80">
              <li><a href="/index.html" className="hover:text-white underline-offset-4 hover:underline">{t.nav.home}</a></li>
              <li><a href="/scan.html" className="hover:text-white underline-offset-4 hover:underline">{t.nav.scan}</a></li>
              <li><a href="/journey.html" className="hover:text-white underline-offset-4 hover:underline">{t.nav.journey}</a></li>
              <li><a href="/payment-check.html" className="hover:text-white underline-offset-4 hover:underline">{t.nav.payment}</a></li>
              <li><a href="/family.html" className="hover:text-white underline-offset-4 hover:underline">{t.nav.family}</a></li>
              <li><a href="/assistant.html" className="hover:text-white underline-offset-4 hover:underline">{t.nav.assistant}</a></li>
              <li><a href="/learn.html" className="hover:text-white underline-offset-4 hover:underline">{t.nav.learn}</a></li>
              <li><a href="/emergency.html" className="hover:text-[#FF8066] underline-offset-4 hover:underline">{t.nav.emergency}</a></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-sm font-semibold text-[#43C6D9] font-display">
              India Cyber Fraud Support
            </h2>
            <p className="text-sm text-white/80">
              National Cyber Crime Helpline:{' '}
              <a href="tel:1930" className="font-mono-num font-bold text-[#FF8066] hover:underline">
                1930
              </a>
            </p>
            <p className="text-sm text-white/80">
              Official Portal:{' '}
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#43C6D9] hover:underline break-all"
              >
                cybercrime.gov.in
              </a>
            </p>
            <p className="text-xs text-white/60">
              BachavSaathi does not block bank transactions or recover lost funds. Contact your bank and 1930 directly in an emergency.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
