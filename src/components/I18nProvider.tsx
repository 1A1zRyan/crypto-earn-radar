"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DICTIONARY, Locale, LOCALES, UiStrings } from "@/lib/i18n";

const STORAGE_KEY = "earnradar_locale";

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: UiStrings;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "zh",
  setLocale: () => {},
  t: DICTIONARY.zh,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("zh");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "zh" || saved === "en" || saved === "fr") {
        setLocaleState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const meta = LOCALES.find((l) => l.code === locale);
    if (meta) {
      document.documentElement.lang = meta.htmlLang;
    }
    document.title = DICTIONARY[locale].pageTitle;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t: DICTIONARY[locale],
    }),
    [locale, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
