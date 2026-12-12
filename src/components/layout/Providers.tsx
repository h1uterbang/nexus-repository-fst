'use client';

import React from 'react';
import { I18nextProvider } from 'react-i18next';
import { MotionConfig } from 'motion/react';
import { DEFAULT_LANG, type SupportedLang } from '@/lib/constants';
import { applyAppLanguage, createI18nInstance, detectInitialLanguage } from '@/lib/i18n';
import { AuthProvider } from '@/features/auth';
import { ToastProvider, TooltipProvider } from '@/components/ui';
import { AppShell } from './AppShell';

interface ProvidersProps {
  children: React.ReactNode;
  initialLang?: SupportedLang;
}

export function Providers({ children, initialLang = DEFAULT_LANG }: ProvidersProps) {
  const [i18nInstance] = React.useState(() => createI18nInstance(initialLang));

  React.useEffect(() => {
    const detected = detectInitialLanguage();
    if (detected === initialLang) {
      applyAppLanguage(i18nInstance, initialLang);
      return;
    }

    // Defer client-only localStorage/browser locale override until after initial hydration
    // (including Suspense boundaries) completes so SSR and first client pass match.
    const frameId = window.requestAnimationFrame(() => {
      applyAppLanguage(i18nInstance, detected);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [i18nInstance, initialLang]);

  return (
    <I18nextProvider i18n={i18nInstance}>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <TooltipProvider delayDuration={200} skipDelayDuration={300}>
            <ToastProvider>
              <AppShell>{children}</AppShell>
            </ToastProvider>
          </TooltipProvider>
        </AuthProvider>
      </MotionConfig>
    </I18nextProvider>
  );
}
