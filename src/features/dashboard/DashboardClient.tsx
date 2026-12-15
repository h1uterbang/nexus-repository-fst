'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useTranslation } from 'react-i18next';
import { Card, EmptyState, ErrorState, Skeleton } from '@/components/ui';
import { catalogService } from '@/features/catalog/catalogService';
import { statsService } from '@/features/dashboard/statsService';
import { isMockUiEnabled } from '@/lib/constants';
import { subscribeMockState } from '@/lib/mock/store';
import type { DocumentStat, StudyProgram } from '@/types';

function DashboardSkeleton() {
  return (
    <div className="dashboard-stack" aria-busy="true">
      <div className="chart-tabs-bar">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} width="5.5rem" height="2rem" variant="pill" />
        ))}
      </div>

      <div className="kpi-grid-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card key={idx}>
            <Skeleton width="55%" height="0.875rem" variant="line" />
            <div style={{ marginTop: 'var(--space-2)' }}>
              <Skeleton width="40%" height="1.75rem" variant="line" />
            </div>
          </Card>
        ))}
      </div>

      <div className="dashboard-grid-2">
        <Card>
          <Skeleton width="50%" height="1.25rem" variant="line" />
          <div
            style={{
              marginTop: 'var(--space-4)',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Skeleton width="12rem" height="12rem" variant="circle" />
          </div>
        </Card>
        <Card>
          <Skeleton width="50%" height="1.25rem" variant="line" />
          <div
            style={{
              marginTop: 'var(--space-4)',
              display: 'grid',
              gap: 'var(--space-3)',
            }}
          >
            <Skeleton width="100%" height="1.5rem" variant="line" />
            <Skeleton width="85%" height="1.5rem" variant="line" />
            <Skeleton width="72%" height="1.5rem" variant="line" />
            <Skeleton width="60%" height="1.5rem" variant="line" />
          </div>
        </Card>
      </div>
    </div>
  );
}

const StatsCharts = dynamic(
  () => import('@/features/dashboard/StatsCharts').then((m) => m.StatsCharts),
  {
    ssr: false,
    loading: () => <DashboardSkeleton />,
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
          <span className="dashboard-editorial-accent">{t('dashboard.editorialAccent')}</span>
        </h1>
        <p className="dashboard-subtitle">{t('dashboard.subtitle')}</p>
      </div>

      {loading ? (
        <DashboardSkeleton />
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
