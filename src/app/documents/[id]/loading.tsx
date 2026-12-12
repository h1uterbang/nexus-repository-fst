import { Skeleton } from '@/components/ui';
import styles from '@/components/ui/RouteSkeleton.module.css';

export default function DocumentDetailLoading() {
  return (
    <div className={`container ${styles.page}`} aria-busy="true">
      <div className={styles.breadcrumbRow}>
        <Skeleton variant="line" height="0.875rem" width="4.5rem" />
        <Skeleton variant="line" height="0.875rem" width="0.5rem" />
        <Skeleton variant="line" height="0.875rem" width="5rem" />
        <Skeleton variant="line" height="0.875rem" width="0.5rem" />
        <Skeleton variant="line" height="0.875rem" width="6rem" />
      </div>

      <article className={styles.detailSheet}>
        <div className={styles.detailHero}>
          <div className={styles.cardTop}>
            <Skeleton variant="line" height="0.875rem" width="min(16rem, 65%)" />
            <Skeleton variant="circle" height="32px" width="32px" />
          </div>
          <Skeleton variant="line" height="2rem" width="min(38rem, 92%)" />
          <Skeleton variant="line" height="1rem" width="min(18rem, 60%)" />
          <div className={styles.detailActions}>
            <Skeleton variant="rect" height="38px" width="8.5rem" />
            <Skeleton variant="rect" height="38px" width="7.5rem" />
            <Skeleton variant="rect" height="38px" width="38px" />
          </div>
        </div>

        <div className={styles.detailSplit}>
          <div className={styles.detailLeft}>
            <div className={styles.detailSection}>
              <Skeleton variant="line" height="1.25rem" width="6rem" />
              <Skeleton variant="line" height="1rem" width="100%" />
              <Skeleton variant="line" height="1rem" width="96%" />
              <Skeleton variant="line" height="1rem" width="78%" />
            </div>
            <div className={styles.detailSection}>
              <div className={styles.cardTop}>
                <Skeleton variant="line" height="1.25rem" width="8rem" />
                <Skeleton variant="line" height="1rem" width="6rem" />
              </div>
              <Skeleton variant="rect" height="420px" width="100%" />
            </div>
          </div>

          <aside className={styles.detailRight}>
            <div className={styles.detailSection}>
              <Skeleton variant="line" height="1.25rem" width="10rem" />
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className={styles.wizardField}>
                  <Skeleton variant="line" height="0.75rem" width="5rem" />
                  <Skeleton variant="line" height="1rem" width="75%" />
                </div>
              ))}
            </div>
            <div className={styles.detailSection}>
              <Skeleton variant="line" height="1.25rem" width="10rem" />
              <Skeleton variant="rect" height="36px" width="11rem" />
              <Skeleton variant="rect" height="84px" width="100%" />
              <Skeleton variant="rect" height="40px" width="8.5rem" />
            </div>
          </aside>
        </div>
      </article>
    </div>
  );
}
