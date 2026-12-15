'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

export function PublicationCardSkeleton() {
  return (
    <Card className="doc-card" aria-hidden="true">
      <div className="doc-card-body">
        <div className="doc-card-top">
          <div className="doc-card-meta" style={{ gap: 'var(--space-2)' }}>
            <Skeleton width="4.5rem" height="0.875rem" variant="pill" />
            <Skeleton width="6.5rem" height="0.875rem" variant="line" />
            <Skeleton width="2.5rem" height="0.875rem" variant="line" />
          </div>
          <Skeleton width="2rem" height="2rem" variant="circle" />
        </div>

        <div style={{ marginTop: 'var(--space-2)' }}>
          <Skeleton width="82%" height="1.25rem" variant="line" />
        </div>

        <div style={{ marginTop: 'var(--space-2)' }}>
          <Skeleton width="45%" height="0.875rem" variant="line" />
        </div>

        <div
          style={{
            marginTop: 'var(--space-3)',
            display: 'grid',
            gap: 'var(--space-1)',
          }}
        >
          <Skeleton width="100%" height="0.875rem" variant="line" />
          <Skeleton width="78%" height="0.875rem" variant="line" />
        </div>
      </div>

      <div className="doc-card-actions">
        <Skeleton width="5.5rem" height="1.5rem" variant="pill" />
      </div>
    </Card>
  );
}
