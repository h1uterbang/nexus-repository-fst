'use client';

import i18n, { type i18n as I18nInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { DEFAULT_LANG, LANG_STORAGE_KEY, SUPPORTED_LANGS, type SupportedLang } from '@/lib/constants';
import id from './locales/id.json';
import en from './locales/en.json';

export function isSupportedLang(value: string | undefined | null): value is SupportedLang {
  return Boolean(value && SUPPORTED_LANGS.includes(value as SupportedLang));
}

export function detectInitialLanguage(): SupportedLang {
  if (typeof window === 'undefined') return DEFAULT_LANG;
  const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
  if (isSupportedLang(saved)) {
    return saved;
  }
  const browserLang = window.navigator.language.slice(0, 2).toLowerCase();
  if (isSupportedLang(browserLang)) {
    return browserLang;
  }
  return DEFAULT_LANG;
}

export function applyAppLanguage(i18nInstance: I18nInstance, lang: SupportedLang): void {
  if (i18nInstance.language !== lang) {
    void i18nInstance.changeLanguage(lang);
  }
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    document.cookie = `${LANG_STORAGE_KEY}=${lang}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = lang;
    if (window.location.pathname === '/') {
      document.title =
        lang === 'en'
          ? 'FST Repository - UIN Jakarta'
          : 'Repositori FST - UIN Jakarta';
    }
  }
}

export function createI18nInstance(initialLang: SupportedLang = DEFAULT_LANG): I18nInstance {
  const instance = i18n.createInstance();
  void instance.use(initReactI18next).init({
    resources: {
      id: { translation: id },
      en: { translation: en },
    },
    lng: initialLang,
    fallbackLng: DEFAULT_LANG,
    interpolation: {
      escapeValue: false,
    },
    initImmediate: false,
  });
  return instance;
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
    initImmediate: false,
  });
} else {
  // Pastikan pembaruan id.json / en.json langsung diterapkan saat HMR di mode dev
  i18n.addResourceBundle('id', 'translation', id, true, true);
  i18n.addResourceBundle('en', 'translation', en, true, true);
}

export default i18n;
