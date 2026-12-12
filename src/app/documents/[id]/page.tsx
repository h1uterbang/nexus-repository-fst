'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  AnimateIcon,
  ArrowLeft,
  Download,
  ExternalLink,
  FileText,
  Lock,
  Star,
  Trash2,
} from '@/components/animate-ui/icons';
import {
  AnimatedButton,
  AnimatedCopyButton,
  Badge,
  BookmarkButton,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  IconButton,
  Skeleton,
  useToast,
} from '@/components/ui';
import { useAuth } from '@/features/auth';
import { bookmarkService } from '@/features/bookmarks/bookmarkService';
import { catalogService } from '@/features/catalog/catalogService';
import { documentService } from '@/features/documents/documentService';
import { storageService } from '@/features/documents/storageService';
import { historyService } from '@/features/history/historyService';
import { reviewService } from '@/features/reviews/reviewService';
import type { SupportedLang } from '@/lib/constants';
import { formatDate } from '@/lib/format';
import type {
  DocumentRatingSummary,
  DocumentReview,
  DocumentRow,
  StudyProgram,
} from '@/types';

export default function DocumentDetailPage() {
  const { t, i18n } = useTranslation();
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const docId = params?.id ?? '';
  const { session, user, profile, isAdmin, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const [doc, setDoc] = React.useState<DocumentRow | null>(null);
  const [programs, setPrograms] = React.useState<StudyProgram[]>([]);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [bookmarked, setBookmarked] = React.useState(false);
  const [reviews, setReviews] = React.useState<DocumentReview[]>([]);
  const [summary, setSummary] = React.useState<DocumentRatingSummary | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

  const [ratingInput, setRatingInput] = React.useState(5);
  const [commentInput, setCommentInput] = React.useState('');
  const [savingReview, setSavingReview] = React.useState(false);
  const [deleteReviewId, setDeleteReviewId] = React.useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = React.useState(false);

  const loginRedirectUrl = `/login?next=${encodeURIComponent(`/documents/${docId}`)}`;

  const loadAll = React.useCallback(async () => {
    if (!docId || authLoading) return;
    setLoading(true);
    setError(false);
    try {
      const [foundDoc, progs, revs, sum] = await Promise.all([
        documentService.getDocument(docId),
        catalogService.listStudyPrograms(),
        reviewService.listReviews(docId),
        reviewService.getSummary(docId),
      ]);

      setDoc(foundDoc);
      setPrograms(progs);
      setReviews(revs);
      setSummary(sum);

      if (foundDoc && user?.id) {
        const [isBm, signed] = await Promise.all([
          bookmarkService.isBookmarked(user.id, docId),
          storageService.getPreviewUrl(foundDoc.pdf_path, foundDoc.title),
        ]);
        setBookmarked(isBm);
        setPreviewUrl(signed);
        historyService.recordAccess(user.id, foundDoc.id);
      } else {
        setBookmarked(false);
        setPreviewUrl(null);
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [docId, user?.id, authLoading]);

  React.useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleToggleBookmark = async () => {
    if (!session || !user?.id) {
      router.push(loginRedirectUrl);
      return;
    }
    if (!doc) return;
    const prev = bookmarked;
    setBookmarked(!prev);
    showToast(prev ? 'bookmarks.removedToast' : 'bookmarks.savedToast', 'success');
    try {
      await bookmarkService.toggle(user.id, doc.id, prev);
    } catch {
      setBookmarked(prev);
      showToast('auth.errors.unknown', 'error');
    }
  };

  const handleDownload = async () => {
    if (!session) {
      router.push(loginRedirectUrl);
      return;
    }
    if (!doc || downloadingPdf) return;
    setDownloadingPdf(true);
    showToast('documents.downloadingPdf', 'info');
    try {
      const safeName = `${doc.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`;
      const url = await storageService.getDownloadUrl(doc.pdf_path, safeName);
      const link = document.createElement('a');
      link.href = url;
      link.download = safeName;
      link.click();
    } catch {
      showToast('auth.errors.unknown', 'error');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !user?.id) {
      router.push(loginRedirectUrl);
      return;
    }
    if (!doc) return;
    setSavingReview(true);
    try {
      await reviewService.saveReview(
        doc.id,
        user.id,
        profile?.full_name ?? 'Pengguna',
        ratingInput,
        commentInput
      );
      setCommentInput('');
      const [revs, sum] = await Promise.all([
        reviewService.listReviews(doc.id),
        reviewService.getSummary(doc.id),
      ]);
      setReviews(revs);
      setSummary(sum);
    } finally {
      setSavingReview(false);
    }
  };

  const citationText = React.useMemo(() => {
    if (!doc) return '';
    const authorsText = doc.authors.join(', ');
    const yearText = doc.year ? `(${doc.year}). ` : '';
    return `${authorsText}. ${yearText}${doc.title}. ${t('app.name')}, UIN Syarif Hidayatullah Jakarta.`;
  }, [doc, t]);

  const handleConfirmDeleteReview = async () => {
    if (!deleteReviewId || !doc) return;
    await reviewService.deleteReview(deleteReviewId);
    setDeleteReviewId(null);
    const [revs, sum] = await Promise.all([
      reviewService.listReviews(doc.id),
      reviewService.getSummary(doc.id),
    ]);
    setReviews(revs);
    setSummary(sum);
  };

  const programName = React.useMemo(() => {
    if (!doc?.study_program) return '-';
    const p = programs.find((item) => item.code === doc.study_program);
    if (!p) return doc.study_program;
    return lang === 'en' ? p.name_en : p.name_id;
  }, [doc?.study_program, programs, lang]);

  return (
    <div className="container">
      <div style={{ marginBottom: 'var(--space-4)' }}>
        <AnimateIcon animateOnHover asChild>
          <Link href="/documents" className="btn btn-secondary btn-sm">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{t('documents.backToCatalog')}</span>
          </Link>
        </AnimateIcon>
      </div>

      {loading ? (
        <Card>
          <Skeleton height="2rem" width="70%" />
          <div style={{ marginTop: 'var(--space-4)' }}>
            <Skeleton height="24rem" />
          </div>
        </Card>
      ) : error ? (
        <ErrorState
          title={t('auth.errors.network')}
          retryLabel={t('common.retry')}
          onRetry={loadAll}
        />
      ) : !doc ? (
        <EmptyState
          title={t('common.notFoundTitle')}
          description={t('documents.notFound')}
          action={
            <Link href="/documents" className="btn btn-primary">
              {t('documents.backToCatalog')}
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
          <Card>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 'var(--space-4)',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    gap: 'var(--space-2)',
                    flexWrap: 'wrap',
                    marginBottom: 'var(--space-2)',
                  }}
                >
                  <Badge variant="primary">{t(`category.${doc.category}`)}</Badge>
                  <Badge>{programName}</Badge>
                  {doc.year && <Badge>{doc.year}</Badge>}
                </div>
                <h1 className="doc-detail-title">{doc.title}</h1>
              </div>

              <div className="doc-detail-actions">
                <AnimateIcon animateOnHover asChild>
                  <a href="#pdf-preview" className="btn btn-primary">
                    <FileText size={18} aria-hidden="true" />
                    <span>{t('documents.readPreviewPdf')}</span>
                  </a>
                </AnimateIcon>

                <AnimatedButton variant="secondary" loading={downloadingPdf} onClick={handleDownload}>
                  <Download size={18} aria-hidden="true" />
                  <span>
                    {downloadingPdf ? t('documents.downloadingPdf') : t('documents.downloadPdf')}
                  </span>
                </AnimatedButton>

                <AnimatedCopyButton
                  text={citationText}
                  label={t('documents.copyCitation')}
                  copiedLabel={t('documents.citationCopied')}
                  onCopied={() => showToast('documents.citationCopiedToast', 'success')}
                />

                {previewUrl && (
                  <AnimateIcon animateOnHover asChild>
                    <a
                      href={previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline"
                    >
                      <ExternalLink size={16} aria-hidden="true" />
                      <span>{t('documents.openNewTab')}</span>
                    </a>
                  </AnimateIcon>
                )}

                <BookmarkButton
                  isBookmarked={bookmarked}
                  label={bookmarked ? t('bookmarks.remove') : t('bookmarks.add')}
                  title={bookmarked ? t('bookmarks.remove') : t('common.save')}
                  onClick={handleToggleBookmark}
                />
              </div>
            </div>

            <p className="doc-detail-authors" style={{ color: 'var(--color-muted-foreground)' }}>
              <strong>{t('documents.authors')}:</strong> {doc.authors.join(', ')}
            </p>

            {doc.abstract && (
              <div className="measure doc-detail-abstract">
                <h2>{t('documents.abstract')}</h2>
                <p>{doc.abstract}</p>
              </div>
            )}

            {doc.keywords.length > 0 && (
              <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                {doc.keywords.map((kw) => (
                  <Badge key={kw}>{kw}</Badge>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h2 id="pdf-preview">{t('documents.previewTitle')}</h2>
            {!session ? (
              <EmptyState
                icon={<Lock size={28} />}
                title={t('documents.previewTitle')}
                description={t('documents.loginForPreview')}
                action={
                  <Link href={loginRedirectUrl} className="btn btn-primary">
                    {t('auth.submitLogin')}
                  </Link>
                }
              />
            ) : previewUrl ? (
              <iframe
                title={doc.title}
                src={previewUrl}
                style={{
                  width: '100%',
                  height: '32rem',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                }}
              />
            ) : (
              <p>{t('documents.previewFallback')}</p>
            )}
          </Card>

          <Card>
            <h2>{t('reviews.title')}</h2>
            {summary ? (
              <p style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <Star
                  size={18}
                  fill="currentColor"
                  style={{ color: 'var(--color-rating)' }}
                  aria-hidden="true"
                />
                <span>
                  {t('reviews.average', {
                    avg: summary.avg_rating ?? 0,
                    count: summary.review_count,
                  })}
                </span>
              </p>
            ) : (
              <p style={{ color: 'var(--color-muted-foreground)' }}>{t('reviews.noReviews')}</p>
            )}

            {!session ? (
              <div style={{ marginBottom: 'var(--space-6)' }}>
                <p style={{ color: 'var(--color-muted-foreground)' }}>
                  {t('documents.loginForReview')}
                </p>
                <Link href={loginRedirectUrl} className="btn btn-primary">
                  {t('documents.loginToReviewBtn')}
                </Link>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} style={{ marginBottom: 'var(--space-6)' }}>
                <div className="field" role="radiogroup" aria-label={t('reviews.ratingLabel')}>
                  <span className="field-label">{t('reviews.ratingLabel')}</span>
                  <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        role="radio"
                        aria-checked={ratingInput === val}
                        aria-label={`${val} / 5`}
                        className="icon-btn"
                        onClick={() => setRatingInput(val)}
                      >
                        <Star
                          size={18}
                          fill={val <= ratingInput ? 'currentColor' : 'none'}
                          style={{
                            color:
                              val <= ratingInput
                                ? 'var(--color-rating)'
                                : 'var(--color-muted-foreground)',
                          }}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="review-comment" className="field-label">
                    {t('reviews.commentLabel')}
                  </label>
                  <textarea
                    id="review-comment"
                    className="textarea"
                    maxLength={1000}
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                  />
                </div>

                <AnimatedButton type="submit" loading={savingReview}>
                  {t('reviews.submit')}
                </AnimatedButton>
              </form>
            )}

            <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
              {reviews.map((rev) => {
                const canDelete = Boolean(session && (isAdmin || rev.user_id === user?.id));
                return (
                  <div
                    key={rev.id}
                    style={{
                      padding: 'var(--space-4)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 'var(--space-2)',
                      }}
                    >
                      <strong>{rev.reviewer_name}</strong>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                          <Star
                            size={16}
                            fill="currentColor"
                            style={{ color: 'var(--color-rating)' }}
                            aria-hidden="true"
                          />
                          <span>{rev.rating}/5</span>
                        </span>
                        {canDelete && (
                          <AnimateIcon animateOnHover asChild>
                            <IconButton
                              label={t('common.delete')}
                              onClick={() => setDeleteReviewId(rev.id)}
                            >
                              <Trash2 size={16} aria-hidden="true" />
                            </IconButton>
                          </AnimateIcon>
                        )}
                      </div>
                    </div>
                    {rev.comment && (
                      <p style={{ marginTop: 'var(--space-2)', marginBottom: 'var(--space-1)' }}>
                        {rev.comment}
                      </p>
                    )}
                    <span
                      style={{
                        fontSize: 'var(--font-size-xs)',
                        color: 'var(--color-muted-foreground)',
                      }}
                    >
                      {formatDate(rev.created_at, lang)}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteReviewId)}
        title={t('reviews.deleteConfirmTitle')}
        description={t('reviews.deleteConfirmDesc')}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        destructive
        onConfirm={handleConfirmDeleteReview}
        onCancel={() => setDeleteReviewId(null)}
      />
    </div>
  );
}
