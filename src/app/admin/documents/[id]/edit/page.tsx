'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { EmptyState, Skeleton } from '@/components/ui';
import { RequireAdmin } from '@/features/auth';
import { DocumentForm } from '@/features/documents/DocumentForm';
import { documentService } from '@/features/documents/documentService';
import type { DocumentRow } from '@/types';

export default function AdminDocumentEditPage() {
  const { t } = useTranslation();
  const params = useParams<{ id: string }>();
  const docId = params?.id ?? '';

  const [doc, setDoc] = React.useState<DocumentRow | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!docId) return;
    documentService
      .getDocument(docId)
      .then(setDoc)
      .finally(() => setLoading(false));
  }, [docId]);

  return (
    <RequireAdmin>
      <div className="container">
        <h1>{t('pages.adminDocumentEditTitle')}</h1>
        {loading ? (
          <Skeleton height="20rem" />
        ) : !doc ? (
          <EmptyState title={t('common.notFoundTitle')} description={t('documents.notFound')} />
        ) : (
          <DocumentForm initialDoc={doc} />
        )}
      </div>
    </RequireAdmin>
  );
}
