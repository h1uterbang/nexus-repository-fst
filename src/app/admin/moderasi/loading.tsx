import { Skeleton } from '@/components/ui';
import styles from '@/components/ui/RouteSkeleton.module.css';

export default function AdminManageLoading() {
  return (
    <div className={`container ${styles.page}`} aria-busy="true">
      <div className={styles.header}>
        <Skeleton variant="line" height="2.25rem" width="15rem" />
        <Skeleton variant="line" height="1rem" width="min(26rem, 90%)" />
      </div>

      <div className={styles.adminStatsGrid}>
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className={styles.card}>
            <Skeleton variant="line" height="0.875rem" width="55%" />
            <Skeleton variant="line" height="1.75rem" width="38%" />
          </div>
        ))}
      </div>

      <div className={styles.tabsBar}>
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className={styles.tabItem}>
            <Skeleton variant="line" height="1rem" width="4.5rem" />
            <Skeleton variant="circle" height="20px" width="20px" />
          </div>
        ))}
      </div>

      <div className={styles.stack}>
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className={styles.card}>
            <div className={styles.cardTop}>
              <Skeleton variant="line" height="0.875rem" width="55%" />
              <div className={styles.detailActions}>
                <Skeleton variant="rect" height="30px" width="30px" />
                <Skeleton variant="rect" height="30px" width="30px" />
                <Skeleton variant="rect" height="30px" width="30px" />
              </div>
            </div>
            <Skeleton variant="line" height="1.375rem" width="82%" />
            <Skeleton variant="line" height="0.875rem" width="42%" />
            <Skeleton variant="line" height="2.5rem" width="100%" />
            <div className={styles.cardFooter}>
              <Skeleton variant="line" height="1rem" width="5.5rem" />
              <Skeleton variant="rect" height="34px" width="6rem" />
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
