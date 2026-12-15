import { Skeleton } from '@/components/ui';
import styles from '@/components/ui/RouteSkeleton.module.css';

export default function PublikasiLoading() {
  return (
    <div className={`container ${styles.page}`} aria-busy="true">
      <div className={styles.header}>
        <Skeleton variant="line" height="2.25rem" width="15rem" />
        <Skeleton variant="line" height="1rem" width="min(30rem, 90%)" />
      </div>

      <div className={styles.catalogLayout}>
        <aside className={styles.catalogSidebar} aria-hidden="true">
          <div className={styles.cardTop}>
            <Skeleton variant="line" height="1.125rem" width="5rem" />
            <Skeleton variant="line" height="0.875rem" width="3.5rem" />
          </div>

          <div className={styles.wizardField}>
            <Skeleton variant="line" height="0.875rem" width="5.5rem" />
            <Skeleton variant="rect" height="36px" width="100%" />
            <Skeleton variant="rect" height="36px" width="100%" />
            <Skeleton variant="rect" height="36px" width="100%" />
            <Skeleton variant="rect" height="36px" width="100%" />
          </div>

          <div className={styles.wizardField}>
            <Skeleton variant="line" height="0.875rem" width="7rem" />
            <Skeleton variant="rect" height="36px" width="100%" />
            <Skeleton variant="rect" height="36px" width="100%" />
            <Skeleton variant="rect" height="36px" width="100%" />
          </div>

          <div className={styles.wizardField}>
            <Skeleton variant="line" height="0.875rem" width="4rem" />
            <Skeleton variant="rect" height="40px" width="100%" />
          </div>
        </aside>

        <div className={styles.catalogResults}>
          <div className={styles.searchRow}>
            <Skeleton
              variant="pill"
              height="44px"
              width="96px"
              className={styles.catalogMobileFilterBtn}
            />
            <Skeleton variant="pill" height="44px" width="100%" />
          </div>

          <div className={styles.catalogCardsGrid}>
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className={styles.card}>
                <div className={styles.cardTop}>
                  <Skeleton variant="line" height="0.875rem" width="55%" />
                  <Skeleton variant="circle" height="32px" width="32px" />
                </div>
                <Skeleton variant="line" height="1.375rem" width="88%" />
                <Skeleton variant="line" height="0.875rem" width="48%" />
                <Skeleton variant="line" height="2.75rem" width="100%" />
                <div className={styles.cardFooter}>
                  <Skeleton variant="line" height="1rem" width="6.5rem" />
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
      </div>
    </div>
  );
}
