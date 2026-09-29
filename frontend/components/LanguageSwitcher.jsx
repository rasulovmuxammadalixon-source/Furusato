"use client";

import { useLanguage } from "./LanguageProvider";
import { locales, localeLabels } from "@/lib/i18n/translations";

export default function LanguageSwitcher({ className = "" }) {
  const { locale, setLocale } = useLanguage();

  return (
    <div className={`flex items-center gap-1 text-xs tracking-[0.06em] ${className}`}>
      {locales.map((code, i) => (
        <span key={code} className="flex items-center">
          <button
            onClick={() => setLocale(code)}
            aria-pressed={locale === code}
            className={`px-1.5 py-1 transition-colors duration-200 ${
              locale === code ? "text-accent" : "text-stone/70 hover:text-bone"
            }`}
          >
            {localeLabels[code]}
          </button>
          {i < locales.length - 1 && <span className="text-white/15">/</span>}
        </span>
      ))}
    </div>
  );
}
