'use client';

import { useTranslation } from 'react-i18next';
import { RequireAdmin } from '@/features/auth';
import { DocumentForm } from '@/features/documents/DocumentForm';

export default function AdminDocumentNewPage() {
  const { t } = useTranslation();

  return (
    <RequireAdmin>
      <div className="container">
        <h1>{t('pages.adminDocumentNewTitle')}</h1>
        <DocumentForm />
      </div>
    </RequireAdmin>
  );
}
