'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ErrorState, Skeleton } from '@/components/ui';
import { RequireAuth } from './RequireAuth';
import { useAuth } from './useAuth';

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { isAdmin, loading } = useAuth();
  const { t } = useTranslation();

  return (
    <RequireAuth>
      {loading ? (
        <div className="container" aria-busy="true">
          <Skeleton height="2.25rem" width="40%" />
        </div>
      ) : isAdmin ? (
        <>{children}</>
      ) : (
        <div className="container">
          <ErrorState
            title={t('common.unauthorizedTitle')}
            description={t('common.unauthorizedDesc')}
          />
          <div style={{ marginTop: 'var(--space-4)', textAlign: 'center' }}>
            <Link href="/documents" className="btn btn-secondary">
              {t('common.backHome')}
            </Link>
          </div>
        </div>
      )}
    </RequireAuth>
  );
}
