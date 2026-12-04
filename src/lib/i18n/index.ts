'use client';

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { DEFAULT_LANG, LANG_STORAGE_KEY, SUPPORTED_LANGS, type SupportedLang } from '@/lib/constants';
import id from './locales/id.json';
import en from './locales/en.json';

export function detectInitialLanguage(): SupportedLang {
  if (typeof window === 'undefined') return DEFAULT_LANG;
  const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
  if (saved && SUPPORTED_LANGS.includes(saved as SupportedLang)) {
    return saved as SupportedLang;
  }
  const browserLang = window.navigator.language.slice(0, 2).toLowerCase();
  if (SUPPORTED_LANGS.includes(browserLang as SupportedLang)) {
    return browserLang as SupportedLang;
  }
  return DEFAULT_LANG;
}

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      id: { translation: id },
      en: { translation: en },
    },
    lng: DEFAULT_LANG,
    fallbackLng: DEFAULT_LANG,
    interpolation: {
      escapeValue: false,
    },
  });
} else {
  // Pastikan pembaruan id.json / en.json langsung diterapkan saat HMR di mode dev
  i18n.addResourceBundle('id', 'translation', id, true, true);
  i18n.addResourceBundle('en', 'translation', en, true, true);
}

export default i18n;
