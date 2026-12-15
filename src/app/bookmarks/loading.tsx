import { Skeleton } from '@/components/ui';
import styles from '@/components/ui/RouteSkeleton.module.css';

export default function BookmarksLoading() {
  return (
    <div className={`container ${styles.page}`} aria-busy="true">
      <div className={styles.header}>
        <Skeleton variant="line" height="2.25rem" width="14rem" />
        <Skeleton variant="line" height="1rem" width="min(24rem, 90%)" />
      </div>

      <div className={styles.tabsBar}>
        <div className={styles.tabItem}>
          <Skeleton variant="pill" height="28px" width="7.5rem" />
          <Skeleton variant="circle" height="20px" width="20px" />
        </div>
        <div className={styles.tabItem}>
          <Skeleton variant="pill" height="28px" width="5.5rem" />
          <Skeleton variant="circle" height="20px" width="20px" />
        </div>
      </div>

      <div className={styles.collectionGrid}>
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className={styles.card}>
            <div className={styles.cardTop}>
              <Skeleton variant="line" height="0.875rem" width="55%" />
              <Skeleton variant="pill" height="22px" width="72px" />
            </div>
            <Skeleton variant="line" height="1.375rem" width="88%" />
            <Skeleton variant="line" height="0.875rem" width="45%" />
            <Skeleton variant="line" height="2.5rem" width="100%" />
            <div className={styles.cardFooter}>
              <Skeleton variant="line" height="1rem" width="6.5rem" />
              <Skeleton variant="rect" height="32px" width="6.5rem" />
            </div>
          </div>
        ))}
      </div>

      <div className={styles.paginationRow}>
        {Array.from({ length: 5 }).map((_, idx) => (
          <Skeleton key={idx} variant="rect" height="34px" width="34px" />
        ))}
      </div>
    </div>
  );
}
