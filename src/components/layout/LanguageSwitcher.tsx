'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGS, type SupportedLang } from '@/lib/constants';
import { applyAppLanguage } from '@/lib/i18n';

interface LanguageSwitcherProps {
  variant?: 'default' | 'hero';
}

export function LanguageSwitcher({ variant = 'default' }: LanguageSwitcherProps) {
  const { i18n, t } = useTranslation();
  const currentLang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const handleChange = (lang: SupportedLang) => {
    applyAppLanguage(i18n, lang);
  };

  const activeIndex = Math.max(0, SUPPORTED_LANGS.indexOf(currentLang));

  const containerClass =
    variant === 'hero' ? 'lang-switcher lang-switcher-hero' : 'lang-switcher';
  const btnClass =
    variant === 'hero' ? 'lang-btn lang-btn-hero' : 'lang-btn';

  const switcherStyle = {
    '--lang-count': SUPPORTED_LANGS.length,
    '--lang-active-index': activeIndex,
  } as React.CSSProperties;

  return (
    <div
      className={containerClass}
      style={switcherStyle}
      role="group"
      aria-label={t('nav.switchLanguage')}
    >
      <span className="lang-switcher-indicator" aria-hidden="true" />
      {SUPPORTED_LANGS.map((lang) => (
        <button
          key={lang}
          type="button"
          className={btnClass}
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
