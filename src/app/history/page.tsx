'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, Skeleton } from '@/components/ui';
import { RequireAuth, useAuth } from '@/features/auth';
import { historyService } from '@/features/history/historyService';
import type { SupportedLang } from '@/lib/constants';
import { formatDate } from '@/lib/format';
import type { DocumentRow } from '@/types';

export default function HistoryPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const [items, setItems] = React.useState<Array<{ accessed_at: string; document: DocumentRow }>>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const loadHistory = React.useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(false);
    try {
      const list = await historyService.listMyHistory(user.id);
      setItems(list);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  React.useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const handleClear = async () => {
    if (!user?.id) return;
    await historyService.clearHistory(user.id);
    setItems([]);
    setConfirmOpen(false);
  };

  return (
    <RequireAuth>
      <div className="container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 'var(--space-4)',
            flexWrap: 'wrap',
            marginBottom: 'var(--space-2)',
          }}
        >
          <h1 style={{ marginBottom: 0 }}>{t('pages.historyTitle')}</h1>
          {items.length > 0 && (
            <Button variant="destructive" size="sm" onClick={() => setConfirmOpen(true)}>
              {t('history.clearAll')}
            </Button>
          )}
        </div>
        <p style={{ color: 'var(--color-muted-foreground)' }}>{t('pages.historyPrivacy')}</p>

        {loading ? (
          <Skeleton height="10rem" />
        ) : error ? (
          <ErrorState
            title={t('auth.errors.network')}
            retryLabel={t('common.retry')}
            onRetry={loadHistory}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title={t('history.emptyTitle')}
            description={t('history.emptyDesc')}
            action={
              <Link href="/documents" className="btn btn-primary">
                {t('home.ctaCatalog')}
              </Link>
            }
          />
        ) : (
          <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
            {items.map(({ accessed_at, document }) => (
              <Card key={document.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                  <div>
                    <Badge variant="primary">{t(`category.${document.category}`)}</Badge>
                    <h2 style={{ fontSize: 'var(--font-size-lg)', marginTop: 'var(--space-2)', marginBottom: 'var(--space-1)' }}>
                      <Link href={`/documents/${document.id}`}>{document.title}</Link>
                    </h2>
                    <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-muted-foreground)' }}>
                      {document.authors.join(', ')}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-muted-foreground)' }}>
                      {t('history.accessedAt')}: {formatDate(accessed_at, lang)}
                    </span>
                    <Link href={`/documents/${document.id}`} className="btn btn-primary btn-sm">
                      {t('bookmarks.openDocument')}
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        <ConfirmDialog
          open={confirmOpen}
          title={t('history.clearConfirmTitle')}
          description={t('history.clearConfirmDesc')}
          confirmLabel={t('common.delete')}
          cancelLabel={t('common.cancel')}
          destructive
          onConfirm={handleClear}
          onCancel={() => setConfirmOpen(false)}
        />
      </div>
    </RequireAuth>
  );
}
