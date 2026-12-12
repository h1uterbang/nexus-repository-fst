'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from '@/components/animate-ui/icons';
import { AnimatedButton, EmptyState } from '@/components/ui';

export default function GlobalErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="container">
      <EmptyState
        icon={<AlertTriangle size={28} aria-hidden="true" />}
        title={t('common.errorTitle')}
        description={t('common.errorDesc')}
        action={
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px' }}>
            <AnimatedButton type="button" onClick={reset} style={{ minHeight: '44px' }}>
              {t('common.retry')}
            </AnimatedButton>
            <Link href="/" className="btn btn-outline" style={{ minHeight: '44px' }}>
              {t('common.backHome')}
            </Link>
          </div>
        }
      />
    </div>
  );
}
