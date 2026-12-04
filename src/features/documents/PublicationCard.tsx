'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Bookmark, BookOpen, Download } from 'lucide-react';
import { Badge, Card } from '@/components/ui';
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

export function PublicationCard({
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
          <div className="doc-card-badges">
            <Badge variant="primary">{t(`category.${doc.category}`)}</Badge>
            <Badge>{programLabel}</Badge>
          </div>

          <button
            type="button"
            className="doc-save-btn"
            aria-label={isBookmarked ? t('bookmarks.remove') : t('bookmarks.add')}
            title={isBookmarked ? t('bookmarks.remove') : t('common.save')}
            aria-pressed={isBookmarked}
            onClick={() => onToggleBookmark(doc.id)}
          >
            <Bookmark
              size={18}
              fill={isBookmarked ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>

        <TitleTag
          className={
            titleHeading === 'h2' ? 'doc-card-title doc-card-title-lg' : 'doc-card-title'
          }
        >
          <Link href={`/documents/${doc.id}`}>{doc.title}</Link>
        </TitleTag>

        <p className="doc-card-authors">
          <span>{doc.authors.join(', ')}</span>
          {doc.year && (
            <>
              <span className="doc-meta-sep" aria-hidden="true">
                ·
              </span>
              <span className="doc-meta-year">{doc.year}</span>
            </>
          )}
        </p>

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
        <Link href={`/documents/${doc.id}`} className="doc-action-link doc-action-primary">
          <BookOpen size={15} aria-hidden="true" />
          <span>{t('documents.viewDetailAbstract')}</span>
        </Link>

        <button
          type="button"
          className="doc-action-link"
          onClick={() => onDownload(doc)}
        >
          <Download size={15} aria-hidden="true" />
          <span>{t('documents.downloadPdf')}</span>
        </button>
      </div>
    </Card>
  );
}
