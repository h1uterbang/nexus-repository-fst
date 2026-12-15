import { Skeleton } from '@/components/ui';
import styles from '@/components/ui/RouteSkeleton.module.css';

export default function RootLoading() {
  return (
    <div className={`container ${styles.page}`} style={{ paddingTop: 'var(--space-6)' }} aria-busy="true">
      <div className={styles.header}>
        <Skeleton variant="line" height="2.25rem" width="16rem" />
        <Skeleton variant="line" height="1rem" width="min(28rem, 90%)" />
      </div>

      <div className={styles.cardGrid}>
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className={styles.card}>
            <div className={styles.cardTop}>
              <Skeleton variant="line" height="0.875rem" width="55%" />
              <Skeleton variant="circle" height="32px" width="32px" />
            </div>
            <Skeleton variant="line" height="1.375rem" width="90%" />
            <Skeleton variant="line" height="0.875rem" width="45%" />
            <Skeleton variant="line" height="2.75rem" width="100%" />
            <div className={styles.cardFooter}>
              <Skeleton variant="line" height="1rem" width="6.5rem" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
