'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <span>{t('app.footer')}</span>
        <span>&copy; {new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}
