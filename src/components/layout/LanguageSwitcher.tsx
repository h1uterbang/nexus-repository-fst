'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { LANG_STORAGE_KEY, SUPPORTED_LANGS, type SupportedLang } from '@/lib/constants';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const currentLang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const handleChange = (lang: SupportedLang) => {
    void i18n.changeLanguage(lang);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
      document.documentElement.lang = lang;
      document.title =
        lang === 'en'
          ? 'FST Repository — UIN Syarif Hidayatullah Jakarta'
          : 'Repositori FST — UIN Syarif Hidayatullah Jakarta';
    }
  };

  return (
    <div className="lang-switcher" role="group" aria-label={t('nav.switchLanguage')}>
      {SUPPORTED_LANGS.map((lang) => (
        <button
          key={lang}
          type="button"
          className="lang-btn"
          lang={lang}
          aria-current={currentLang === lang ? 'true' : undefined}
          onClick={() => handleChange(lang)}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
