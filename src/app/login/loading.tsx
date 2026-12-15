import { Skeleton } from '@/components/ui';
import styles from '@/components/ui/RouteSkeleton.module.css';

export default function AuthLoading() {
  return (
    <div className={styles.authSkeletonWrap} aria-busy="true">
      <div className={styles.authSkeletonCard}>
        <div className={styles.wizardField}>
          <Skeleton variant="line" height="2rem" width="12rem" />
          <Skeleton variant="line" height="1rem" width="16rem" />
          <Skeleton variant="rect" height="44px" width="100%" />
          <Skeleton variant="rect" height="44px" width="100%" />
          <Skeleton variant="rect" height="44px" width="100%" />
        </div>
        <Skeleton variant="rect" height="480px" width="100%" />
      </div>
    </div>
  );
}
