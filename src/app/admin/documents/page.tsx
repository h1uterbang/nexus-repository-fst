'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, Skeleton } from '@/components/ui';
import { RequireAdmin } from '@/features/auth';
import { documentService } from '@/features/documents/documentService';
import type { DocumentRow } from '@/types';

export default function AdminDocumentsPage() {
  const { t } = useTranslation();
  const [docs, setDocs] = React.useState<DocumentRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<DocumentRow | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const list = await documentService.listAdminDocuments();
      setDocs(list);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  const handleToggleStatus = async (doc: DocumentRow) => {
    const nextStatus = doc.status === 'published' ? 'archived' : 'published';
    const updated = await documentService.setStatus(doc.id, nextStatus);
    setDocs((prev) => prev.map((d) => (d.id === doc.id ? updated : d)));
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await documentService.deleteDocument(deleteTarget.id, deleteTarget.pdf_path);
    setDocs((prev) => prev.filter((d) => d.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <RequireAdmin>
      <div className="container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 'var(--space-4)',
            flexWrap: 'wrap',
            marginBottom: 'var(--space-4)',
          }}
        >
          <h1 style={{ marginBottom: 0 }}>{t('pages.adminDocumentsTitle')}</h1>
          <Link href="/admin/documents/new" className="btn btn-primary">
            {t('admin.addNewDoc')}
          </Link>
        </div>

        {loading ? (
          <Skeleton height="12rem" />
        ) : error ? (
          <ErrorState
            title={t('auth.errors.network')}
            retryLabel={t('common.retry')}
            onRetry={load}
          />
        ) : docs.length === 0 ? (
          <EmptyState title={t('catalog.emptyTitle')} description={t('catalog.emptyDesc')} />
        ) : (
          <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
            {docs.map((doc) => (
              <Card key={doc.id}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 'var(--space-4)',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                      <Badge variant="primary">{t(`category.${doc.category}`)}</Badge>
                      <span
                        className="badge"
                        style={
                          doc.status === 'published'
                            ? {
                                backgroundColor: 'var(--color-success)',
                                color: 'var(--color-success-foreground)',
                              }
                            : undefined
                        }
                      >
                        {t(`status.${doc.status}`)}
                      </span>
                    </div>
                    <h2 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-1)' }}>
                      <Link href={`/documents/${doc.id}`}>{doc.title}</Link>
                    </h2>
                    <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-muted-foreground)' }}>
                      {doc.authors.join(', ')}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleToggleStatus(doc)}
                    >
                      {doc.status === 'published' ? t('admin.archive') : t('admin.publish')}
                    </Button>
                    <Link
                      href={`/admin/documents/${doc.id}/edit`}
                      className="btn btn-outline btn-sm"
                    >
                      {t('common.edit')}
                    </Link>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeleteTarget(doc)}
                    >
                      {t('common.delete')}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          title={t('admin.deleteDocTitle')}
          description={t('admin.deleteDocDesc', { title: deleteTarget?.title ?? '' })}
          confirmLabel={t('common.delete')}
          cancelLabel={t('common.cancel')}
          destructive
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      </div>
    </RequireAdmin>
  );
}
