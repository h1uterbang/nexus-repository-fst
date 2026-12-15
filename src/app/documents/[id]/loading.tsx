import { Card, Skeleton } from '@/components/ui';
import styles from './DocumentDetail.module.css';

export default function DocumentDetailLoading() {
  return (
    <div className={`container ${styles.page}`} aria-busy="true">
      <Card>
        <Skeleton height="1.25rem" width="32%" />
        <div style={{ marginTop: 'var(--space-4)' }}>
          <Skeleton height="2.25rem" width="78%" />
        </div>
        <div style={{ marginTop: 'var(--space-3)' }}>
          <Skeleton height="1.125rem" width="46%" />
        </div>
        <div style={{ marginTop: 'var(--space-6)' }}>
          <Skeleton height="12rem" />
        </div>
      </Card>
    </div>
  );
}
