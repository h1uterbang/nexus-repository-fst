import { Skeleton } from '@/components/ui';
import styles from '@/components/ui/RouteSkeleton.module.css';

export default function HomeLoading() {
  return (
    <div aria-busy="true">
      <div className={styles.heroBand}>
        <Skeleton variant="line" height="3rem" width="min(560px, 85%)" className={styles.heroBlock} />
        <Skeleton variant="line" height="1.125rem" width="min(460px, 75%)" className={styles.heroBlock} />
        <Skeleton variant="pill" height="52px" width="min(620px, 92%)" className={styles.heroBlock} />
      </div>

      <div className={styles.tickerStrip}>
        {Array.from({ length: 5 }).map((_, idx) => (
          <Skeleton key={idx} variant="pill" height="0.875rem" width="110px" />
        ))}
      </div>

      <div className={`container ${styles.page}`} style={{ paddingTop: 'var(--space-8)' }}>
        <div className={styles.cardTop}>
          <Skeleton variant="line" height="1.75rem" width="14rem" />
          <Skeleton variant="line" height="1rem" width="6rem" />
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
    </div>
  );
}
