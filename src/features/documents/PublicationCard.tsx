'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { AnimateIcon, Download } from '@/components/animate-ui/icons';
import { BookmarkButton, Card } from '@/components/ui';
import type { DocumentRow } from '@/types';

export interface PublicationCardProps {
  doc: DocumentRow;
  programLabel: string;
  isBookmarked: boolean;
  onToggleBookmark: (docId: string) => void;
  onDownload: (doc: DocumentRow) => void;
  titleHeading?: 'h2' | 'h3';
  abstractLines?: 2 | 3;
}

export const PublicationCard = React.memo(function PublicationCard({
  doc,
  programLabel,
  isBookmarked,
  onToggleBookmark,
  onDownload,
  titleHeading = 'h3',
  abstractLines = 2,
}: PublicationCardProps) {
  const { t } = useTranslation();
  const TitleTag = titleHeading;

  return (
    <Card className="doc-card">
      <div className="doc-card-body">
        <div className="doc-card-top">
          <div className="doc-card-meta">
            <span className="doc-card-category">{t(`category.${doc.category}`)}</span>
            <span className="doc-meta-sep" aria-hidden="true">
              ·
            </span>
            <span>{programLabel}</span>
            {doc.year && (
              <>
                <span className="doc-meta-sep" aria-hidden="true">
                  ·
                </span>
                <span className="doc-meta-year">{doc.year}</span>
              </>
            )}
          </div>

          <BookmarkButton
            isBookmarked={isBookmarked}
            label={isBookmarked ? t('bookmarks.remove') : t('bookmarks.add')}
            title={isBookmarked ? t('bookmarks.remove') : t('common.save')}
            onClick={() => onToggleBookmark(doc.id)}
          />
        </div>

        <TitleTag
          className={
            titleHeading === 'h2' ? 'doc-card-title doc-card-title-lg' : 'doc-card-title'
          }
        >
          <Link href={`/documents/${doc.id}`} prefetch={false} className="doc-card-title-link">
            {doc.title}
          </Link>
        </TitleTag>

        <p className="doc-card-authors">{doc.authors.join(', ')}</p>

        {doc.abstract && (
          <p
            className={
              abstractLines === 3
                ? 'doc-card-abstract doc-card-abstract-3'
                : 'doc-card-abstract'
            }
          >
            {doc.abstract}
          </p>
        )}
      </div>

      <div className="doc-card-actions">
        <AnimateIcon animateOnHover asChild>
          <button
            type="button"
            className="doc-action-link"
            onClick={() => onDownload(doc)}
          >
            <Download size={16} aria-hidden="true" />
            <span>{t('documents.downloadPdf')}</span>
          </button>
        </AnimateIcon>
      </div>
    </Card>
  );
});
