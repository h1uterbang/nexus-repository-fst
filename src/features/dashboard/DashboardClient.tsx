'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui';
import { catalogService } from '@/features/catalog/catalogService';
import { StatsCharts } from '@/features/dashboard/StatsCharts';
import { statsService } from '@/features/dashboard/statsService';
import type { DocumentStat, StudyProgram } from '@/types';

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
    if (initialError) {
      void loadStats();
    }
  }, [initialError, loadStats]);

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
