import { Skeleton } from '@/components/ui';
import styles from '@/components/ui/RouteSkeleton.module.css';

export default function MetrikLoading() {
  return (
    <div className={`container ${styles.page}`} aria-busy="true">
      <div className={styles.header}>
        <Skeleton variant="line" height="2.5rem" width="16rem" />
        <Skeleton variant="line" height="1rem" width="min(28rem, 90%)" />
      </div>

      <div className={styles.tabsBar}>
        <Skeleton variant="line" height="1rem" width="3.5rem" />
        <Skeleton variant="line" height="1rem" width="4.5rem" />
        <Skeleton variant="line" height="1rem" width="6rem" />
        <Skeleton variant="line" height="1rem" width="4.5rem" />
      </div>

      <div className={styles.chartsGrid}>
        <div className={styles.card}>
          <Skeleton variant="line" height="1.25rem" width="12rem" />
          <div className={styles.donutRow}>
            <Skeleton variant="circle" height="168px" width="168px" />
            <div className={styles.barList}>
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className={styles.barRow}>
                  <Skeleton variant="line" height="0.875rem" width="100%" />
                  <Skeleton variant="pill" height="10px" width="100%" />
                  <Skeleton variant="line" height="0.875rem" width="24px" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <Skeleton variant="line" height="1.25rem" width="11rem" />
          <div className={styles.barList}>
            {Array.from({ length: 7 }).map((_, idx) => (
              <div key={idx} className={styles.barRow}>
                <Skeleton variant="line" height="0.875rem" width="100%" />
                <Skeleton variant="pill" height="10px" width="100%" />
                <Skeleton variant="line" height="0.875rem" width="24px" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <Skeleton variant="line" height="1.25rem" width="13rem" />
        <div className={styles.barList}>
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className={styles.barRow}>
              <Skeleton variant="line" height="0.875rem" width="100%" />
              <Skeleton variant="pill" height="18px" width="100%" />
              <Skeleton variant="line" height="0.875rem" width="24px" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
