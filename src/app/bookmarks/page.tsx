'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Bookmark } from 'lucide-react';
import { Badge, Button, Card, EmptyState, ErrorState, IconButton, Skeleton } from '@/components/ui';
import { RequireAuth, useAuth } from '@/features/auth';
import { bookmarkService } from '@/features/bookmarks/bookmarkService';
import type { DocumentRow } from '@/types';

export default function BookmarksPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [items, setItems] = React.useState<Array<{ created_at: string; document: DocumentRow }>>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

  const load = React.useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(false);
    try {
      const list = await bookmarkService.listMyBookmarks(user.id);
      setItems(list);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const handleRemove = async (docId: string) => {
    if (!user?.id) return;
    await bookmarkService.toggle(user.id, docId, true);
    setItems((prev) => prev.filter((item) => item.document.id !== docId));
  };

  return (
    <RequireAuth>
      <div className="container">
        <h1>{t('pages.bookmarksTitle')}</h1>

        {loading ? (
          <Skeleton height="10rem" />
        ) : error ? (
          <ErrorState
            title={t('auth.errors.network')}
            retryLabel={t('common.retry')}
            onRetry={load}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title={t('bookmarks.emptyTitle')}
            description={t('bookmarks.emptyDesc')}
            action={
              <Link href="/documents" className="btn btn-primary">
                {t('home.ctaCatalog')}
              </Link>
            }
          />
        ) : (
          <div className="grid-cards">
            {items.map(({ document }) => (
              <Card key={document.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-2)' }}>
                  <Badge variant="primary">{t(`category.${document.category}`)}</Badge>
                  <IconButton
                    label={t('bookmarks.remove')}
                    pressed
                    onClick={() => handleRemove(document.id)}
                  >
                    <Bookmark size={16} fill="currentColor" aria-hidden="true" />
                  </IconButton>
                </div>
                <h2 style={{ fontSize: 'var(--font-size-lg)', marginTop: 'var(--space-2)' }}>
                  <Link href={`/documents/${document.id}`}>{document.title}</Link>
                </h2>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-muted-foreground)', marginBottom: 'var(--space-4)' }}>
                  {document.authors.join(', ')}
                </p>
                <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                  <Link href={`/documents/${document.id}`} className="btn btn-primary btn-sm">
                    {t('bookmarks.openDocument')}
                  </Link>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleRemove(document.id)}
                  >
                    {t('bookmarks.remove')}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </RequireAuth>
  );
}
