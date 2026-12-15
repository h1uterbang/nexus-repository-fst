import { Skeleton } from '@/components/ui';
import styles from '@/components/ui/RouteSkeleton.module.css';

export default function HistoryLoading() {
  return (
    <div className={`container ${styles.page}`} aria-busy="true">
      <div className={styles.header}>
        <Skeleton variant="line" height="2.25rem" width="14rem" />
        <Skeleton variant="line" height="1rem" width="min(26rem, 90%)" />
      </div>

      <div className={styles.stack}>
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className={styles.card}>
            <div className={styles.cardTop}>
              <Skeleton variant="line" height="0.875rem" width="45%" />
              <Skeleton variant="line" height="0.875rem" width="6rem" />
            </div>
            <Skeleton variant="line" height="1.25rem" width="80%" />
            <Skeleton variant="line" height="0.875rem" width="35%" />
          </div>
        ))}
      </div>
    </div>
  );
}
