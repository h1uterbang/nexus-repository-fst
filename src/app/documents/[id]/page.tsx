'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  AnimateIcon,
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
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useToast,
} from '@/components/ui';
import { useAuth } from '@/features/auth';
import { bookmarkService } from '@/features/bookmarks/bookmarkService';
import { documentService } from '@/features/documents/documentService';
import { storageService } from '@/features/documents/storageService';
import { reviewService } from '@/features/reviews/reviewService';
import { isMockUiEnabled, type SupportedLang } from '@/lib/constants';
import { subscribeMockState } from '@/lib/mock/store';
import { formatDate } from '@/lib/format';
import type {
  DocumentRatingSummary,
  DocumentReview,
  DocumentRow,
  StudyProgram,
} from '@/types';
import styles from './DocumentDetail.module.css';

export default function DocumentDetailPage() {
  const { t, i18n } = useTranslation();
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const docId = params?.id ?? '';
  const { session, user, profile, isAdmin } = useAuth();
  const { showToast } = useToast();
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const [doc, setDoc] = React.useState<DocumentRow | null>(null);
  const [programs, setPrograms] = React.useState<StudyProgram[]>([]);
  const [showPdfPreview, setShowPdfPreview] = React.useState(false);
  const [isMobileViewport, setIsMobileViewport] = React.useState(false);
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
  const hasRecordedAccessRef = React.useRef<string | null>(null);

  const loginRedirectUrl = `/login?next=${encodeURIComponent(`/documents/${docId}`)}`;
  const reviewLoginRedirectUrl = `/login?redirect=${encodeURIComponent(`/documents/${docId}`)}`;

  React.useEffect(() => {
    setShowPdfPreview(false);
  }, [docId]);

  React.useEffect(() => {
    if (!doc?.title) return;
    document.title = `${doc.title} - Repositori FST`;
  }, [doc?.title]);

  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  const pdfPath = doc?.pdf_path ?? null;
  const hasSession = Boolean(session);

  const previewUrl = React.useMemo(() => {
    if (!pdfPath || !hasSession) return null;
    return `/api/pdf?id=${encodeURIComponent(pdfPath)}`;
  }, [pdfPath, hasSession]);

  const desktopIframeSrc = React.useMemo(
    () => (previewUrl ? `${previewUrl}#view=FitH&navpanes=0` : null),
    [previewUrl]
  );

  const loadAll = React.useCallback(async () => {
    if (!docId) return;
    setLoading(true);
    setError(false);
    try {
      const shouldRecordAccess = hasRecordedAccessRef.current !== docId;
      const bundle = await documentService.getDocumentDetail(docId, shouldRecordAccess);
      if (bundle.doc) {
        hasRecordedAccessRef.current = docId;
      }
      setDoc(bundle.doc);
      setPrograms(bundle.programs);
      setReviews(bundle.reviews);
      setSummary(bundle.summary);
      setBookmarked(bundle.bookmarked);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [docId]);

  React.useEffect(() => {
    void loadAll();
  }, [loadAll]);

  React.useEffect(() => {
    if (!isMockUiEnabled) return;
    return subscribeMockState(() => {
      void loadAll();
    });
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
      router.push(reviewLoginRedirectUrl);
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
    <div className={`container ${styles.page}`}>
      {doc && (
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <Link href="/publikasi" className={styles.breadcrumbLink}>
            {t('documents.backShort')}
          </Link>
          <span className={styles.breadcrumbSep} aria-hidden="true">/</span>
          <Link
            href={`/publikasi?category=${encodeURIComponent(doc.category)}`}
            className={styles.breadcrumbLink}
          >
            {t(`category.${doc.category}`)}
          </Link>
          <span className={styles.breadcrumbSep} aria-hidden="true">/</span>
          <span className={styles.breadcrumbCurrent} aria-current="page">
            {t('documents.breadcrumbDetail')}
          </span>
        </nav>
      )}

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
            <Link href="/publikasi" className="btn btn-primary">
              {t('documents.backToCatalog')}
            </Link>
          }
        />
      ) : (
        <article className={styles.sheetCard}>
          <section className={styles.heroSection}>
            <div className={styles.heroTop}>
              <div className={styles.heroMeta}>
                <span className={styles.heroCategory}>{t(`category.${doc.category}`)}</span>
                <span aria-hidden="true">·</span>
                <span>{programName}</span>
                {doc.year && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{doc.year}</span>
                  </>
                )}
              </div>

              {doc.status === 'published' && <BookmarkButton
                isBookmarked={bookmarked}
                label={bookmarked ? t('bookmarks.removeTooltip') : t('bookmarks.add')}
                onClick={handleToggleBookmark}
              />}
            </div>

            <h1 className={styles.heroTitle}>{doc.title}</h1>
            <p className={styles.heroAuthors}>{doc.authors.join(', ')}</p>

            <div className={styles.actionBar}>
              <AnimatedButton
                variant="primary"
                className={styles.primaryBtn}
                loading={downloadingPdf}
                onClick={handleDownload}
              >
                <Download size={16} aria-hidden="true" />
                <span className={styles.labelDesktop}>
                  {downloadingPdf ? t('documents.downloadingPdf') : t('documents.downloadPdf')}
                </span>
                <span className={styles.labelMobile}>{t('documents.downloadShort')}</span>
              </AnimatedButton>

              <AnimatedCopyButton
                text={citationText}
                label={t('documents.citeShort')}
                copiedLabel={t('documents.citationCopied')}
                className={styles.citationBtn}
                onCopied={() => showToast('documents.citationCopiedToast', 'success')}
              />

              {previewUrl && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <a
                      href={previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.iconActionBtn}
                      aria-label={t('documents.openInNewTabTooltip')}
                    >
                      <ExternalLink size={16} aria-hidden="true" />
                    </a>
                  </TooltipTrigger>
                  <TooltipContent side="top" sideOffset={6}>
                    {t('documents.openInNewTabTooltip')}
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
          </section>

          <div className={styles.editorialGrid}>
            <div className={styles.leftCol}>
              {(doc.abstract || doc.keywords.length > 0) && (
                <section className={styles.sectionBlock}>
                  <h2 className={styles.sectionTitle}>{t('documents.abstract')}</h2>
                  {doc.abstract && <p className={styles.abstractText}>{doc.abstract}</p>}
                  {doc.keywords.length > 0 && (
                    <div className={styles.keywordsWrap}>
                      {doc.keywords.map((kw) => (
                        <Badge key={kw} variant="neutral">
                          {kw}
                        </Badge>
                      ))}
                    </div>
                  )}
                </section>
              )}

              <section className={styles.sectionBlock}>
                <div className={styles.pdfHeader}>
                  <h2 id="pdf-preview" className={styles.sectionTitle}>
                    {t('documents.pdfCardTitle')}
                  </h2>
                  {!isMobileViewport && showPdfPreview && desktopIframeSrc && (
                    <button
                      type="button"
                      className={styles.pdfHidePreviewBtn}
                      onClick={() => setShowPdfPreview(false)}
                    >
                      {t('documents.hidePreview')}
                    </button>
                  )}
                </div>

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
                  !isMobileViewport && showPdfPreview && desktopIframeSrc ? (
                    <iframe
                      title={doc.title}
                      src={desktopIframeSrc}
                      loading="lazy"
                      className={styles.pdfFrame}
                    />
                  ) : isMobileViewport ? (
                    <div className={styles.pdfOnDemandBox}>
                      <FileText size={28} className={styles.pdfOnDemandIcon} aria-hidden="true" />
                      <p className={styles.pdfOnDemandHint}>{t('documents.previewOnDemandHintMobile')}</p>
                      <div className={styles.pdfOnDemandActions}>
                        <a
                          href={previewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.mobileOpenPdfBtn}
                        >
                          <ExternalLink size={16} aria-hidden="true" />
                          <span>{t('documents.openNewTab')}</span>
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className={styles.pdfOnDemandBox}>
                      <FileText size={28} className={styles.pdfOnDemandIcon} aria-hidden="true" />
                      <p className={styles.pdfOnDemandHint}>{t('documents.previewOnDemandHint')}</p>
                      <div className={styles.pdfOnDemandActions}>
                        <AnimatedButton
                          type="button"
                          variant="primary"
                          className={styles.primaryBtn}
                          onClick={() => setShowPdfPreview(true)}
                        >
                          <FileText size={16} aria-hidden="true" />
                          <span>{t('documents.readFullPdf')}</span>
                        </AnimatedButton>
                        <a
                          href={previewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.pdfOpenNewTabBtn}
                        >
                          <ExternalLink size={16} aria-hidden="true" />
                          <span>{t('documents.openNewTab')}</span>
                        </a>
                      </div>
                    </div>
                  )
                ) : (
                  <p className={styles.abstractText}>{t('documents.previewFallback')}</p>
                )}
              </section>
            </div>

            <aside className={styles.rightCol}>
              <section className={styles.sectionBlock}>
                <h2 className={styles.sectionTitle}>{t('documents.infoCardTitle')}</h2>
                <dl className={styles.infoList}>
                  <div className={styles.infoItem}>
                    <dt className={styles.infoLabel}>{t('documents.form.category')}</dt>
                    <dd className={styles.infoValue}>{t(`category.${doc.category}`)}</dd>
                  </div>
                  <div className={styles.infoItem}>
                    <dt className={styles.infoLabel}>{t('documents.program')}</dt>
                    <dd className={styles.infoValue}>{programName}</dd>
                  </div>
                  {doc.year && (
                    <div className={styles.infoItem}>
                      <dt className={styles.infoLabel}>{t('documents.year')}</dt>
                      <dd className={styles.infoValue}>{doc.year}</dd>
                    </div>
                  )}
                  <div className={styles.infoItem}>
                    <dt className={styles.infoLabel}>{t('documents.authors')}</dt>
                    <dd className={styles.infoValue}>{doc.authors.join(', ')}</dd>
                  </div>
                </dl>
              </section>

               {doc.status === 'published' && <section className={styles.sectionBlock}>
                <h2 className={styles.sectionTitle}>{t('reviews.title')}</h2>

                {summary ? (
                  <p className={styles.ratingSummary}>
                    <Star
                      size={16}
                      fill="currentColor"
                      className={styles.ratingStar}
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
                  <p className={styles.loginPromptText} style={{ marginBottom: 'var(--space-4)' }}>
                    {t('reviews.noReviews')}
                  </p>
                )}

                <form className={styles.reviewForm} onSubmit={handleReviewSubmit}>
                  <div className="field" role="radiogroup" aria-label={t('reviews.ratingLabel')}>
                    <span className="field-label">{t('reviews.ratingLabel')}</span>
                    <div className={styles.starRow}>
                      {[1, 2, 3, 4, 5].map((val) => (
                        <Tooltip key={val}>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              role="radio"
                              aria-checked={ratingInput === val}
                              aria-label={`${val} / 5`}
                              className={styles.starBtn}
                              onClick={() => {
                                if (!session || !user?.id) {
                                  router.push(reviewLoginRedirectUrl);
                                  return;
                                }
                                setRatingInput(val);
                              }}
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
                          </TooltipTrigger>
                          <TooltipContent side="top" sideOffset={6}>
                            {`${val} / 5`}
                          </TooltipContent>
                        </Tooltip>
                      ))}
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="review-comment" className="field-label">
                      {t('reviews.commentLabel')}
                    </label>
                    <textarea
                      id="review-comment"
                      rows={3}
                      className={styles.reviewTextarea}
                      maxLength={1000}
                      value={commentInput}
                      onFocus={() => {
                        if (!session || !user?.id) {
                          router.push(reviewLoginRedirectUrl);
                        }
                      }}
                      onChange={(e) => {
                        if (!session || !user?.id) {
                          router.push(reviewLoginRedirectUrl);
                          return;
                        }
                        setCommentInput(e.target.value);
                      }}
                    />
                  </div>

                  <AnimatedButton
                    type="submit"
                    className={styles.primaryBtn}
                    loading={savingReview}
                    onClick={(e) => {
                      if (!session || !user?.id) {
                        e.preventDefault();
                        router.push(reviewLoginRedirectUrl);
                      }
                    }}
                  >
                    {t('reviews.submit')}
                  </AnimatedButton>
                </form>

                {reviews.length > 0 && (
                  <div className={styles.reviewList}>
                    {reviews.map((rev) => {
                      const canDelete = Boolean(session && (isAdmin || rev.user_id === user?.id));
                      return (
                        <div key={rev.id} className={styles.reviewItem}>
                          <div className={styles.reviewHeader}>
                            <strong className={styles.reviewAuthor}>{rev.reviewer_name}</strong>
                            <div className={styles.reviewScoreWrap}>
                              <span className={styles.reviewScore}>
                                <Star
                                  size={14}
                                  fill="currentColor"
                                  className={styles.ratingStar}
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
                                    <Trash2 size={15} aria-hidden="true" />
                                  </IconButton>
                                </AnimateIcon>
                              )}
                            </div>
                          </div>
                          {rev.comment && <p className={styles.reviewComment}>{rev.comment}</p>}
                          <span className={styles.reviewDate}>
                            {formatDate(rev.created_at, lang)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>}
            </aside>
          </div>
        </article>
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
