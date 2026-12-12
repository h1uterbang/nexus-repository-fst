'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/ui';

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="container">
      <EmptyState
        title={t('common.notFoundTitle')}
        description={t('common.notFoundDesc')}
        action={
          <Link href="/" className="btn btn-primary" style={{ minHeight: '44px' }}>
            {t('common.backHome')}
          </Link>
        }
      />
    </div>
  );
}
