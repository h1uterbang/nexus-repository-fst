'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui';
import { catalogService } from '@/features/catalog/catalogService';
import { StatsCharts } from '@/features/dashboard/StatsCharts';
import { statsService } from '@/features/dashboard/statsService';
import type { DocumentStat, StudyProgram } from '@/types';

export default function DashboardPage() {
  const { t } = useTranslation();

  const [stats, setStats] = React.useState<DocumentStat[]>([]);
  const [programs, setPrograms] = React.useState<StudyProgram[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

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
    void loadStats();
  }, [loadStats]);

  return (
    <div className="container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">{t('pages.dashboardTitle')}</h1>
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
