import { Skeleton } from '@/components/ui';
import styles from '@/components/ui/RouteSkeleton.module.css';

export default function UnggahLoading() {
  return (
    <div className={`container ${styles.page}`} aria-busy="true">
      <div className={styles.header}>
        <Skeleton variant="line" height="2.5rem" width="16rem" />
        <Skeleton variant="line" height="1rem" width="min(30rem, 90%)" />
      </div>

      <div className={styles.wizardLayout}>
        <aside className={styles.wizardRail}>
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} variant="rect" height="52px" width="100%" />
          ))}
        </aside>

        <div className={styles.wizardRailMobile}>
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} variant="pill" height="36px" width="100%" />
          ))}
        </div>

        <div className={styles.wizardCard}>
          <div className={styles.wizardBody}>
            <div className={styles.wizardField}>
              <Skeleton variant="line" height="0.875rem" width="8rem" />
              <Skeleton variant="rect" height="44px" width="100%" />
            </div>

            <div className={styles.wizardGridTwo}>
              <div className={styles.wizardField}>
                <Skeleton variant="line" height="0.875rem" width="7rem" />
                <Skeleton variant="rect" height="44px" width="100%" />
              </div>
              <div className={styles.wizardField}>
                <Skeleton variant="line" height="0.875rem" width="8rem" />
                <Skeleton variant="rect" height="44px" width="100%" />
              </div>
            </div>

            <div className={styles.wizardGridTwo}>
              <div className={styles.wizardField}>
                <Skeleton variant="line" height="0.875rem" width="6.5rem" />
                <Skeleton variant="rect" height="44px" width="100%" />
              </div>
              <div className={styles.wizardField}>
                <Skeleton variant="line" height="0.875rem" width="9rem" />
                <Skeleton variant="rect" height="44px" width="100%" />
              </div>
            </div>
          </div>

          <footer className={styles.wizardFooter}>
            <Skeleton variant="line" height="0.875rem" width="13rem" />
            <div className={styles.detailActions}>
              <Skeleton variant="line" height="36px" width="4rem" />
              <Skeleton variant="rect" height="40px" width="10rem" />
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
