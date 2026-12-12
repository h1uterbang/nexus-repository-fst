import { Card, Skeleton } from '@/components/ui';

export default function PublikasiLoading() {
  return (
    <div className="container catalog-page-shell" aria-busy="true">
      <div className="catalog-fixed-top">
        <div className="catalog-topbar">
          <div className="catalog-search-row">
            <Skeleton height="44px" width="100%" />
            <Skeleton height="44px" width="44px" />
            <Skeleton height="44px" width="44px" />
          </div>
        </div>
      </div>

      <div className="catalog-scroll-list">
        <div className="grid-cards">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Card key={idx}>
              <Skeleton height="1rem" width="45%" />
              <div style={{ marginTop: 'var(--space-3)' }}>
                <Skeleton height="1.5rem" width="85%" />
              </div>
              <div style={{ marginTop: 'var(--space-3)' }}>
                <Skeleton height="3.25rem" width="100%" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
