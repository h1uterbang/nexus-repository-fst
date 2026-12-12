import { Card, Skeleton } from '@/components/ui';

export default function DocumentDetailLoading() {
  return (
    <div className="container" aria-busy="true">
      <div style={{ marginBottom: 'var(--space-4)' }}>
        <Skeleton height="2.25rem" width="10rem" />
      </div>

      <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
        <Card>
          <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
            <Skeleton height="1.5rem" width="5rem" />
            <Skeleton height="1.5rem" width="8rem" />
            <Skeleton height="1.5rem" width="4rem" />
          </div>

          <Skeleton height="2.25rem" width="85%" />

          <div className="doc-detail-actions" style={{ marginTop: 'var(--space-4)' }}>
            <Skeleton height="2.5rem" width="8.5rem" />
            <Skeleton height="2.5rem" width="8.5rem" />
            <Skeleton height="2.5rem" width="8.5rem" />
          </div>

          <div style={{ marginTop: 'var(--space-5)' }}>
            <Skeleton height="1rem" width="60%" />
          </div>

          <div style={{ marginTop: 'var(--space-5)', display: 'grid', gap: 'var(--space-2)' }}>
            <Skeleton height="1.25rem" width="6rem" />
            <Skeleton height="1rem" width="100%" />
            <Skeleton height="1rem" width="95%" />
            <Skeleton height="1rem" width="75%" />
          </div>
        </Card>

        <Card>
          <Skeleton height="1.5rem" width="12rem" />
          <div style={{ marginTop: 'var(--space-4)' }}>
            <Skeleton height="22rem" width="100%" />
          </div>
        </Card>
      </div>
    </div>
  );
}
