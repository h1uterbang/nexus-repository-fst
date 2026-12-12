import { Card, Skeleton } from '@/components/ui';

export default function MetrikLoading() {
  return (
    <div className="container" aria-busy="true">
      <div className="dashboard-header">
        <Skeleton height="2rem" width="14rem" />
      </div>

      <div className="dashboard-stack">
        <div className="dashboard-grid">
          <Card className="chart-card">
            <Skeleton height="1.25rem" width="55%" />
            <div style={{ marginTop: 'var(--space-4)' }}>
              <Skeleton height="14rem" width="100%" />
            </div>
          </Card>
          <Card className="chart-card">
            <Skeleton height="1.25rem" width="55%" />
            <div style={{ marginTop: 'var(--space-4)' }}>
              <Skeleton height="14rem" width="100%" />
            </div>
          </Card>
        </div>

        <Card>
          <Skeleton height="1.25rem" width="40%" />
          <div style={{ marginTop: 'var(--space-4)' }}>
            <Skeleton height="16rem" width="100%" />
          </div>
        </Card>
      </div>
    </div>
  );
}
