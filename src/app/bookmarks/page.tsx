'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { MoreVertical } from 'lucide-react';
import { Pencil, Trash2 } from '@/components/animate-ui/icons';
import { CollectionSearchFilterBar } from '@/components/collection/CollectionSearchFilterBar';
import type { EditPublicationSavePayload } from '@/components/modals/EditPublicationModal';

const EditPublicationModal = dynamic(
  () => import('@/components/modals/EditPublicationModal').then((m) => m.EditPublicationModal),
  { ssr: false }
);
import {
  Badge,
  Button,
  ConfirmDialog,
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
import { PublicationCardSkeleton } from '@/features/documents/PublicationCardSkeleton';
import { storageService } from '@/features/documents/storageService';
import { useResponsivePageSize } from '@/hooks/useResponsivePageSize';
import { useRubberBand } from '@/hooks/useRubberBand';
import { useSlidingTabIndicator } from '@/hooks/useSlidingTabIndicator';
import { isMockUiEnabled, type SupportedLang } from '@/lib/constants';
import { formatNumber } from '@/lib/format';
import { getTriggerOrigin, type PopupOrigin } from '@/lib/motion/origin';
import { subscribeMockState } from '@/lib/mock/store';
import { matchesDocumentTokens } from '@/lib/search/searchQuery';
import type { DocumentCategory, DocumentRow, StudyProgram } from '@/types';

type CollectionTab = 'submissions' | 'saved';

export default function BookmarksPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { showToast } = useToast();
  const pageSize = useResponsivePageSize(20, 15);
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const [activeTab, setActiveTab] = React.useState<CollectionTab>('submissions');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<DocumentCategory | ''>('');
  const [selectedProgram, setSelectedProgram] = React.useState('');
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
  const [openMenuId, setOpenMenuId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<DocumentRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [dialogOrigin, setDialogOrigin] = React.useState<PopupOrigin | null>(null);
  const tabsRef = React.useRef<HTMLDivElement>(null);
  const tabIndicatorStyle = useSlidingTabIndicator(tabsRef, activeTab);
  useRubberBand(tabsRef, 'x');

  React.useEffect(() => {
    if (!openMenuId) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('.doc-card-menu-wrap')) {
        setOpenMenuId(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuId]);

  const load = React.useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(false);
    try {
      const bundle = await documentService.getMyCollectionBundle();
      setSubmissions(bundle.submissions);
      setSavedItems(bundle.bookmarks);
      setPrograms(bundle.programs);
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

  const filteredSubmissions = React.useMemo(() => {
    return submissions.filter((doc) => {
      if (selectedCategory && doc.category !== selectedCategory) return false;
      if (selectedProgram && doc.study_program !== selectedProgram) return false;
      if (searchQuery.trim() && !matchesDocumentTokens(doc, searchQuery, programs)) {
        return false;
      }
      return true;
    });
  }, [submissions, selectedCategory, selectedProgram, searchQuery, programs]);

  const filteredSavedItems = React.useMemo(() => {
    return savedItems.filter((item) => {
      const doc = item.document;
      if (selectedCategory && doc.category !== selectedCategory) return false;
      if (selectedProgram && doc.study_program !== selectedProgram) return false;
      if (searchQuery.trim() && !matchesDocumentTokens(doc, searchQuery, programs)) {
        return false;
      }
      return true;
    });
  }, [savedItems, selectedCategory, selectedProgram, searchQuery, programs]);

  const submissionsTotalPages = Math.max(
    1,
    Math.ceil(filteredSubmissions.length / pageSize)
  );
  const safeSubmissionsPage = Math.max(
    1,
    Math.min(submissionsPage, submissionsTotalPages)
  );
  const pagedSubmissions = filteredSubmissions.slice(
    (safeSubmissionsPage - 1) * pageSize,
    safeSubmissionsPage * pageSize
  );

  const savedTotalPages = Math.max(
    1,
    Math.ceil(filteredSavedItems.length / pageSize)
  );
  const safeSavedPage = Math.max(1, Math.min(savedPage, savedTotalPages));
  const pagedSavedItems = filteredSavedItems.slice(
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

  const handleConfirmDeleteSubmission = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await documentService.deleteDocument(deleteTarget.id, deleteTarget.pdf_path);
      setSubmissions((prev) => prev.filter((d) => d.id !== deleteTarget.id));
      showToast('admin.deletedToast', 'success');
      setDeleteTarget(null);
    } catch {
      showToast('auth.errors.unknown', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <RequireAuth>
      <div className="container">
        <div className="collection-header">
          <div className="collection-header-copy">
            <h1 className="dashboard-editorial-title">
              <span>{t('collection.editorialLead')}</span>{' '}
              <span className="dashboard-editorial-accent">{t('collection.editorialAccent')}</span>
            </h1>
            <p className="dashboard-subtitle">{t('collection.subtitle')}</p>
          </div>
        </div>

        <div className="collection-toolbar-row">
          <div
            ref={tabsRef}
            className="collection-tabs"
            role="tablist"
            aria-label={t('collection.title')}
          >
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
            <span className="tab-sliding-indicator" style={tabIndicatorStyle} aria-hidden="true" />
          </div>

          <CollectionSearchFilterBar
            inputId="collection-search-input"
            searchLabel={t('collection.searchLabel')}
            searchPlaceholder={t('collection.searchPlaceholder')}
            clearSearchLabel={t('collection.clearSearch')}
            searchQuery={searchQuery}
            onSearchChange={(next) => {
              setSearchQuery(next);
              setSubmissionsPage(1);
              setSavedPage(1);
            }}
            selectedCategory={selectedCategory}
            onCategoryChange={(next) => {
              setSelectedCategory(next);
              setSubmissionsPage(1);
              setSavedPage(1);
            }}
            selectedProgram={selectedProgram}
            onProgramChange={(next) => {
              setSelectedProgram(next);
              setSubmissionsPage(1);
              setSavedPage(1);
            }}
            programs={programs}
            lang={lang}
          />
        </div>

        {loading ? (
          <div className="grid-cards" aria-busy="true">
            {Array.from({ length: 6 }).map((_, idx) => (
              <PublicationCardSkeleton key={idx} />
            ))}
          </div>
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
          ) : filteredSubmissions.length === 0 ? (
            <EmptyState
              title={t('collection.noSearchResultsTitle')}
              description={t('collection.noSearchResultsDesc')}
              action={
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('');
                    setSelectedProgram('');
                    setSubmissionsPage(1);
                  }}
                >
                  {t('common.resetFilters')}
                </Button>
              }
            />
          ) : (
            <>
              <div className="catalog-results-header" aria-live="polite">
                <span className="catalog-results-count">
                  {t('common.resultsCount', {
                    count: formatNumber(filteredSubmissions.length, lang) as unknown as number,
                  })}
                </span>
              </div>
              <div className="grid-cards">
                {pagedSubmissions.map((doc) => {
                  const isMenuOpen = openMenuId === doc.id;
                  return (
                    <PublicationCard
                      key={doc.id}
                      doc={doc}
                      programLabel={getProgramName(doc.study_program)}
                      onDownload={handleDownload}
                      titleHeading="h2"
                      abstractLines={2}
                      className={isMenuOpen ? 'doc-card--menu-open' : undefined}
                      topRightAction={
                        <div className="doc-card-menu-wrap">
                          <button
                            type="button"
                            className="doc-card-menu-btn"
                            aria-haspopup="menu"
                            aria-expanded={isMenuOpen}
                            aria-label={t('common.actions')}
                            title={t('common.actions')}
                            onClick={() =>
                              setOpenMenuId((prev) => (prev === doc.id ? null : doc.id))
                            }
                          >
                            <MoreVertical size={18} aria-hidden="true" />
                          </button>
                          {isMenuOpen && (
                            <div className="doc-card-menu-popover" role="menu">
                              <button
                                type="button"
                                role="menuitem"
                                className="doc-card-menu-item"
                                onClick={(e) => {
                                  setDialogOrigin(getTriggerOrigin(e.currentTarget));
                                  setOpenMenuId(null);
                                  setReviseTarget(doc);
                                }}
                              >
                                <Pencil size={15} aria-hidden="true" />
                                <span>{t('common.edit')}</span>
                              </button>
                              <button
                                type="button"
                                role="menuitem"
                                className="doc-card-menu-item doc-card-menu-item--danger"
                                onClick={(e) => {
                                  setDialogOrigin(getTriggerOrigin(e.currentTarget));
                                  setOpenMenuId(null);
                                  setDeleteTarget(doc);
                                }}
                              >
                                <Trash2 size={15} aria-hidden="true" />
                                <span>{t('common.delete')}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      }
                      extraBody={
                        doc.status === 'rejected' && doc.rejection_reason ? (
                          <div
                            className="alert alert-error"
                            style={{ marginBottom: 'var(--space-3)' }}
                          >
                            <strong>{t('collection.rejectionReasonLabel')}:</strong>{' '}
                            {doc.rejection_reason}
                          </div>
                        ) : null
                      }
                      footerRight={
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
                      }
                    />
                  );
                })}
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
        ) : filteredSavedItems.length === 0 ? (
          <EmptyState
            title={t('collection.noSearchResultsTitle')}
            description={t('collection.noSearchResultsDesc')}
            action={
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('');
                  setSelectedProgram('');
                  setSavedPage(1);
                }}
              >
                {t('common.resetFilters')}
              </Button>
            }
          />
        ) : (
          <>
            <div className="catalog-results-header" aria-live="polite">
              <span className="catalog-results-count">
                {t('common.resultsCount', {
                  count: formatNumber(filteredSavedItems.length, lang) as unknown as number,
                })}
              </span>
            </div>
            <div className="grid-cards">
              <AnimatePresence initial={false}>
                {pagedSavedItems.map(({ document }) => (
                  <motion.div
                    key={document.id}
                    layout
                    exit={{ opacity: 0, scale: 0.97, height: 0, overflow: 'hidden' }}
                    transition={{ duration: 0.26, ease: 'easeOut' }}
                    style={{ minWidth: 0, maxWidth: '100%', height: '100%' }}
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
        origin={dialogOrigin}
        onClose={() => setReviseTarget(null)}
        onSave={handleSaveRevision}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('admin.deleteDocTitle')}
        description={t('admin.deleteDocDesc', { title: deleteTarget?.title ?? '' })}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        destructive
        loading={deleting}
        origin={dialogOrigin}
        onConfirm={handleConfirmDeleteSubmission}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />

      <ConfirmDialog
        open={removeDialogOpen}
        title={t('bookmarks.confirmRemoveTitle')}
        description={t('bookmarks.confirmRemoveDesc', {
          title: pendingRemoveDoc?.title ?? '',
        })}
        confirmLabel={t('bookmarks.confirmRemoveAction')}
        cancelLabel={t('common.cancel')}
        destructive
        origin={dialogOrigin}
        onConfirm={handleConfirmRemoveBookmark}
        onCancel={() => setRemoveDialogOpen(false)}
      />
    </RequireAuth>
  );
}
