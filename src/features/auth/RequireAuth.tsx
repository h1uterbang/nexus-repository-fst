'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui';
import { useAuth } from './useAuth';

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useTranslation();

  React.useEffect(() => {
    if (!loading && !session) {
      const nextParam = encodeURIComponent(pathname || '/documents');
      router.replace(`/login?next=${nextParam}`);
    }
  }, [loading, session, pathname, router]);

  if (loading || !session) {
    return (
      <div className="container" aria-busy="true">
        <span className="sr-only">{t('common.loading')}</span>
        <Skeleton height="2.25rem" width="40%" />
        <div style={{ marginTop: 'var(--space-4)', display: 'grid', gap: 'var(--space-4)' }}>
          <Skeleton height="8rem" />
          <Skeleton height="8rem" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
