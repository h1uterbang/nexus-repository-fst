'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useTranslation } from 'react-i18next';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui';
import { catalogService } from '@/features/catalog/catalogService';
import { statsService } from '@/features/dashboard/statsService';
import { isMockUiEnabled } from '@/lib/constants';
import { subscribeMockState } from '@/lib/mock/store';
import type { DocumentStat, StudyProgram } from '@/types';

const StatsCharts = dynamic(
  () => import('@/features/dashboard/StatsCharts').then((m) => m.StatsCharts),
  {
    ssr: false,
    loading: () => <Skeleton height="22rem" />,
  }
);

export interface DashboardClientProps {
  initialStats: DocumentStat[];
  initialPrograms: StudyProgram[];
  initialError?: boolean;
}

export function DashboardClient({
  initialStats,
  initialPrograms,
  initialError = false,
}: DashboardClientProps) {
  const { t } = useTranslation();

  const [stats, setStats] = React.useState<DocumentStat[]>(initialStats);
  const [programs, setPrograms] = React.useState<StudyProgram[]>(initialPrograms);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(initialError);

  const loadStats = React.useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [res, progs] = await Promise.all([
        statsService.getDashboardStats(),
        catalogService.listStudyPrograms(),
      ]);
      setStats(res.stats);
      setPrograms(progs);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (initialError || isMockUiEnabled) {
      void loadStats();
    }
  }, [initialError, loadStats]);

  React.useEffect(() => {
    if (!isMockUiEnabled) return;
    return subscribeMockState(() => {
      void loadStats();
    });
  }, [loadStats]);

  return (
    <div className="container">
      <div className="dashboard-header-editorial">
        <h1 className="dashboard-editorial-title">
          <span>{t('dashboard.editorialLead')}</span>{' '}
          <em className="dashboard-editorial-accent">{t('dashboard.editorialAccent')}</em>
        </h1>
        <p className="dashboard-subtitle">{t('dashboard.subtitle')}</p>
      </div>

      {loading ? (
        <Skeleton height="22rem" />
      ) : error ? (
        <ErrorState
          title={t('auth.errors.network')}
          retryLabel={t('common.retry')}
          onRetry={loadStats}
        />
      ) : (
        <StatsCharts
          stats={stats}
          programs={programs}
          emptySlot={<EmptyState title={t('dashboard.empty')} />}
        />
      )}
    </div>
  );
}
