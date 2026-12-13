'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { AnimateIcon, Download, Pencil } from '@/components/animate-ui/icons';
import type { EditPublicationSavePayload } from '@/components/modals/EditPublicationModal';

const EditPublicationModal = dynamic(
  () => import('@/components/modals/EditPublicationModal').then((m) => m.EditPublicationModal),
  { ssr: false }
);
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
  useToast,
} from '@/components/ui';
import { RequireAuth, useAuth } from '@/features/auth';
import { bookmarkService } from '@/features/bookmarks/bookmarkService';
import { catalogService } from '@/features/catalog/catalogService';
import { documentService } from '@/features/documents/documentService';
import { PublicationCard } from '@/features/documents/PublicationCard';
import { storageService } from '@/features/documents/storageService';
import { useResponsivePageSize } from '@/hooks/useResponsivePageSize';
import { isMockUiEnabled, type SupportedLang } from '@/lib/constants';
import { subscribeMockState } from '@/lib/mock/store';
import type { DocumentRow, StudyProgram } from '@/types';

type CollectionTab = 'submissions' | 'saved';

export default function BookmarksPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { showToast } = useToast();
  const pageSize = useResponsivePageSize(20, 15);
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const [activeTab, setActiveTab] = React.useState<CollectionTab>('submissions');
  const [submissionsPage, setSubmissionsPage] = React.useState(1);
  const [savedPage, setSavedPage] = React.useState(1);
  const [submissions, setSubmissions] = React.useState<DocumentRow[]>([]);
  const [savedItems, setSavedItems] = React.useState<
    Array<{ created_at: string; document: DocumentRow }>
  >([]);
  const [programs, setPrograms] = React.useState<StudyProgram[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);
  const [pendingRemoveDoc, setPendingRemoveDoc] = React.useState<DocumentRow | null>(null);
  const [removeDialogOpen, setRemoveDialogOpen] = React.useState(false);
  const [reviseTarget, setReviseTarget] = React.useState<DocumentRow | null>(null);
  const [revising, setRevising] = React.useState(false);

  const load = React.useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(false);
    try {
      const [subs, marks, progs] = await Promise.all([
        documentService.listMySubmissions(user.id),
        bookmarkService.listMyBookmarks(user.id),
        catalogService.listStudyPrograms(),
      ]);
      setSubmissions(subs);
      setSavedItems(marks);
      setPrograms(progs);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  React.useEffect(() => {
    void load();
  }, [load]);

  React.useEffect(() => {
    if (!isMockUiEnabled) return;
    return subscribeMockState(() => {
      void load();
    });
  }, [load]);

  const getProgramName = (code: string | null) => {
    if (!code) return '-';
    const found = programs.find((p) => p.code === code);
    if (!found) return code;
    return lang === 'en' ? found.name_en : found.name_id;
  };

  const handleRemoveBookmark = async (docId: string) => {
    if (!user?.id) return;
    const prevItems = savedItems;
    setSavedItems((prev) => prev.filter((item) => item.document.id !== docId));
    showToast('bookmarks.removedToast', 'success');
    try {
      await bookmarkService.toggle(user.id, docId, true);
    } catch {
      setSavedItems(prevItems);
      showToast('auth.errors.unknown', 'error');
    }
  };

  const handleRequestRemoveBookmark = (docId: string) => {
    const target = savedItems.find((item) => item.document.id === docId)?.document;
    if (!target) return;
    setPendingRemoveDoc(target);
    setRemoveDialogOpen(true);
  };

  const handleConfirmRemoveBookmark = () => {
    if (!pendingRemoveDoc) return;
    const docId = pendingRemoveDoc.id;
    setRemoveDialogOpen(false);
    void handleRemoveBookmark(docId);
  };

  const submissionsTotalPages = Math.max(1, Math.ceil(submissions.length / pageSize));
  const safeSubmissionsPage = Math.max(1, Math.min(submissionsPage, submissionsTotalPages));
  const pagedSubmissions = submissions.slice(
    (safeSubmissionsPage - 1) * pageSize,
    safeSubmissionsPage * pageSize
  );

  const savedTotalPages = Math.max(1, Math.ceil(savedItems.length / pageSize));
  const safeSavedPage = Math.max(1, Math.min(savedPage, savedTotalPages));
  const pagedSavedItems = savedItems.slice(
    (safeSavedPage - 1) * pageSize,
    safeSavedPage * pageSize
  );

  const handleDownload = async (doc: DocumentRow) => {
    const safeName = `${doc.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`;
    const url = await storageService.getDownloadUrl(doc.pdf_path, safeName);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeName;
    link.click();
  };

  const handleSaveRevision = async (payload: EditPublicationSavePayload) => {
    if (!reviseTarget || revising) return;
    setRevising(true);
    try {
      let nextPdfPath: string | undefined;
      if (payload.replacementFile) {
        nextPdfPath = await storageService.uploadPdf(
          reviseTarget.id,
          payload.replacementFile,
          reviseTarget.uploaded_by ?? user?.id
        );
      }

      const updateFields = {
        title: payload.title,
        category: payload.category,
        study_program: payload.study_program,
        year: payload.year,
        authors: payload.authors,
        abstract: payload.abstract,
        ...(nextPdfPath ? { pdf_path: nextPdfPath } : {}),
      };

      const isRejected = reviseTarget.status === 'rejected';
      const updated = isRejected
        ? await documentService.resubmitDocument(reviseTarget.id, updateFields)
        : await documentService.updateDocument(reviseTarget.id, updateFields);

      setSubmissions((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      showToast(isRejected ? 'admin.resubmittedToast' : 'admin.editSavedToast', 'success');
      setReviseTarget(null);
    } catch {
      showToast('auth.errors.unknown', 'error');
    } finally {
      setRevising(false);
    }
  };

  return (
    <RequireAuth>
      <div className="container">
        <div className="collection-header">
          <div className="collection-header-copy">
            <h1 className="dashboard-editorial-title">
              <span>{t('collection.editorialLead')}</span>{' '}
              <em className="dashboard-editorial-accent">{t('collection.editorialAccent')}</em>
            </h1>
            <p className="dashboard-subtitle">{t('collection.subtitle')}</p>
          </div>
        </div>

        <div className="collection-tabs" role="tablist" aria-label={t('collection.title')}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'submissions'}
            className="collection-tab"
            onClick={() => setActiveTab('submissions')}
          >
            <span>{t('collection.tabSubmissions')}</span>
            <span className="collection-tab-count">{submissions.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'saved'}
            className="collection-tab"
            onClick={() => setActiveTab('saved')}
          >
            <span>{t('collection.tabSaved')}</span>
            <span className="collection-tab-count">{savedItems.length}</span>
          </button>
        </div>

        {loading ? (
          <Skeleton height="10rem" />
        ) : error ? (
          <ErrorState
            title={t('auth.errors.network')}
            retryLabel={t('common.retry')}
            onRetry={load}
          />
        ) : activeTab === 'submissions' ? (
          submissions.length === 0 ? (
            <EmptyState
              title={t('collection.emptySubmissionsTitle')}
              description={t('collection.emptySubmissionsDesc')}
              action={
                <Link href="/unggah" className="btn btn-primary">
                  {t('collection.uploadNow')}
                </Link>
              }
            />
          ) : (
            <>
              <div className="grid-cards">
                {pagedSubmissions.map((doc) => (
                <Card key={doc.id} className="doc-card">
                  <div className="doc-card-body">
                      <div className="doc-card-top">
                        <div className="doc-card-meta">
                          <span className="doc-card-category">
                            {t(`category.${doc.category}`)}
                          </span>
                          <span className="doc-meta-sep" aria-hidden="true">
                            ·
                          </span>
                          <span>{getProgramName(doc.study_program)}</span>
                          {doc.year && (
                            <>
                              <span className="doc-meta-sep" aria-hidden="true">
                                ·
                              </span>
                              <span className="doc-meta-year">{doc.year}</span>
                            </>
                          )}
                        </div>

                        {(doc.status === 'rejected' || doc.status === 'pending') && (
                          <button
                            type="button"
                            className={
                              doc.status === 'rejected'
                                ? 'doc-edit-icon-btn doc-edit-icon-btn-primary'
                                : 'doc-edit-icon-btn'
                            }
                            aria-label={t(
                              doc.status === 'rejected'
                                ? 'collection.editAndResubmit'
                                : 'common.edit'
                            )}
                            title={t(
                              doc.status === 'rejected'
                                ? 'collection.editAndResubmit'
                                : 'common.edit'
                            )}
                            onClick={() => setReviseTarget(doc)}
                          >
                            <Pencil size={16} aria-hidden="true" />
                          </button>
                        )}
                      </div>

                    <h2 className="doc-card-title">
                      <Link href={`/documents/${doc.id}`} className="doc-card-title-link">
                        {doc.title}
                      </Link>
                    </h2>

                    <p className="doc-card-authors">{doc.authors.join(', ')}</p>

                    {doc.abstract && (
                      <p className="doc-card-abstract">{doc.abstract}</p>
                    )}

                    {doc.status === 'rejected' && doc.rejection_reason && (
                      <div
                        className="alert alert-error"
                        style={{ marginBottom: 'var(--space-3)' }}
                      >
                        <strong>{t('collection.rejectionReasonLabel')}:</strong>{' '}
                        {doc.rejection_reason}
                      </div>
                    )}
                  </div>

                    <div className="doc-card-actions">
                      <AnimateIcon animateOnHover asChild>
                        <button
                          type="button"
                          className="doc-action-link"
                          onClick={() => void handleDownload(doc)}
                        >
                          <Download size={16} aria-hidden="true" />
                          <span>{t('documents.downloadPdf')}</span>
                        </button>
                      </AnimateIcon>

                      <Badge
                        variant={
                          doc.status === 'published'
                            ? 'published'
                            : doc.status === 'rejected'
                              ? 'danger'
                              : 'neutral'
                        }
                      >
                        {t(`status.${doc.status}`)}
                      </Badge>
                    </div>
                </Card>
                ))}
              </div>
              <Pagination
                page={safeSubmissionsPage}
                totalPages={submissionsTotalPages}
                onPageChange={(nextPage) => {
                  setSubmissionsPage(nextPage);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )
        ) : savedItems.length === 0 ? (
          <EmptyState
            title={t('bookmarks.emptyTitle')}
            description={t('bookmarks.emptyDesc')}
            action={
              <Link href="/publikasi" className="btn btn-primary">
                {t('home.ctaCatalog')}
              </Link>
            }
          />
        ) : (
          <>
            <div className="grid-cards">
              <AnimatePresence initial={false}>
                {pagedSavedItems.map(({ document }) => (
                  <motion.div
                    key={document.id}
                    layout
                    exit={{ opacity: 0, scale: 0.97, height: 0, overflow: 'hidden' }}
                    transition={{ duration: 0.26, ease: 'easeOut' }}
                    style={{ minWidth: 0, maxWidth: '100%' }}
                  >
                    <PublicationCard
                      doc={document}
                      programLabel={getProgramName(document.study_program)}
                      isBookmarked
                      onToggleBookmark={handleRequestRemoveBookmark}
                      onDownload={handleDownload}
                      titleHeading="h2"
                      abstractLines={2}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <Pagination
              page={safeSavedPage}
              totalPages={savedTotalPages}
              onPageChange={(nextPage) => {
                setSavedPage(nextPage);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}
      </div>

      <EditPublicationModal
        open={Boolean(reviseTarget)}
        mode="student"
        doc={reviseTarget}
        programs={programs}
        busy={revising}
        onClose={() => setReviseTarget(null)}
        onSave={handleSaveRevision}
      />

      <AlertDialog open={removeDialogOpen} onOpenChange={setRemoveDialogOpen}>
        <AlertDialogContent from="top">
          <AlertDialogHeader>
            <AlertDialogTitle>{t('bookmarks.confirmRemoveTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('bookmarks.confirmRemoveDesc', {
                title: pendingRemoveDoc?.title ?? '',
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmRemoveBookmark}>
              {t('bookmarks.confirmRemoveAction')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </RequireAuth>
  );
}
