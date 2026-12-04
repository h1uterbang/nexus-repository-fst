'use client';

import React from 'react';
import i18n, { detectInitialLanguage } from '@/lib/i18n';
import { AuthProvider } from '@/features/auth';
import { AppShell } from './AppShell';

export function Providers({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    const initialLang = detectInitialLanguage();
    if (i18n.language !== initialLang) {
      void i18n.changeLanguage(initialLang);
    }
    document.documentElement.lang = initialLang;
    document.title =
      initialLang === 'en'
        ? 'FST Repository — UIN Syarif Hidayatullah Jakarta'
        : 'Repositori FST — UIN Syarif Hidayatullah Jakarta';
  }, []);

  return (
    <AuthProvider>
      <AppShell>{children}</AppShell>
    </AuthProvider>
  );
}
