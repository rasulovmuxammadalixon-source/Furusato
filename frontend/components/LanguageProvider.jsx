"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import translations, { locales, defaultLocale } from "@/lib/i18n/translations";

const LanguageContext = createContext(null);

const STORAGE_KEY = "furusato_locale";

function detectInitialLocale() {
  if (typeof window === "undefined") return defaultLocale;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && locales.includes(stored)) return stored;
  } catch {
    // localStorage unavailable — fall through to browser detection.
  }
  const browserLang = (window.navigator.language || "").slice(0, 2);
  if (locales.includes(browserLang)) return browserLang;
  return defaultLocale;
}

function getFromPath(obj, path) {
  return path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
}

export function LanguageProvider({ children }) {
  const [locale, setLocaleState] = useState(defaultLocale);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLocaleState(detectInitialLocale());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // ignore
    }
  }, [locale, ready]);

  const setLocale = (next) => {
    if (locales.includes(next)) setLocaleState(next);
  };

  const t = useMemo(() => {
    return (path) => {
      const value =
        getFromPath(translations[locale], path) ?? getFromPath(translations[defaultLocale], path);
      return value ?? path;
    };
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
