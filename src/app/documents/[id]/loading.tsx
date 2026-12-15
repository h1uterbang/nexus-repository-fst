import { Skeleton } from '@/components/ui';
import styles from '@/components/ui/RouteSkeleton.module.css';

export default function DocumentDetailLoading() {
  return (
    <div className={`container ${styles.page}`} aria-busy="true">
      <div className={styles.breadcrumbRow}>
        <Skeleton variant="line" height="0.875rem" width="4.5rem" />
        <Skeleton variant="line" height="0.875rem" width="5rem" />
        <Skeleton variant="line" height="0.875rem" width="6rem" />
      </div>

      <div className={styles.detailSheet}>
        <div className={styles.detailHero}>
          <div className={styles.cardTop}>
            <Skeleton variant="line" height="0.875rem" width="14rem" />
            <Skeleton variant="circle" height="36px" width="36px" />
          </div>
          <Skeleton variant="line" height="2rem" width="min(38rem, 92%)" />
          <Skeleton variant="line" height="1rem" width="min(20rem, 70%)" />
          <div className={styles.detailActions}>
            <Skeleton variant="rect" height="40px" width="8.5rem" />
            <Skeleton variant="rect" height="40px" width="6rem" />
            <Skeleton variant="rect" height="40px" width="40px" />
          </div>
        </div>

        <div className={styles.detailSplit}>
          <div className={styles.detailLeft}>
            <div className={styles.detailSection}>
              <Skeleton variant="line" height="1.25rem" width="7rem" />
              <Skeleton variant="line" height="4.5rem" width="100%" />
              <div className={styles.detailActions}>
                <Skeleton variant="pill" height="24px" width="4.5rem" />
                <Skeleton variant="pill" height="24px" width="5.5rem" />
                <Skeleton variant="pill" height="24px" width="4rem" />
              </div>
            </div>
            <div className={styles.detailSection}>
              <Skeleton variant="line" height="1.25rem" width="8rem" />
              <Skeleton variant="rect" height="16rem" width="100%" />
            </div>
          </div>

          <div className={styles.detailRight}>
            <div className={styles.detailSection}>
              <Skeleton variant="line" height="1.25rem" width="9rem" />
              <Skeleton variant="line" height="1rem" width="85%" />
              <Skeleton variant="line" height="1rem" width="75%" />
              <Skeleton variant="line" height="1rem" width="90%" />
            </div>
            <div className={styles.detailSection}>
              <Skeleton variant="line" height="1.25rem" width="8rem" />
              <Skeleton variant="rect" height="7rem" width="100%" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
