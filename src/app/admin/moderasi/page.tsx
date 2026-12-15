'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import {
  Check,
  ExternalLink,
  Eye,
  FolderArchive,
  FolderUp,
  MoreVertical,
  Pencil,
  ShieldCheck,
  Trash2,
  X,
} from '@/components/animate-ui/icons';
import { CollectionSearchFilterBar } from '@/components/collection/CollectionSearchFilterBar';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useToast,
} from '@/components/ui';
import type { EditPublicationSavePayload } from '@/components/modals/EditPublicationModal';

const EditPublicationModal = dynamic(
  () => import('@/components/modals/EditPublicationModal').then((m) => m.EditPublicationModal),
  { ssr: false }
);
import { RequireAdmin, useAuth } from '@/features/auth';
import { useResponsivePageSize } from '@/hooks/useResponsivePageSize';
import { useRubberBand } from '@/hooks/useRubberBand';
import { useSlidingTabIndicator } from '@/hooks/useSlidingTabIndicator';
import { catalogService } from '@/features/catalog/catalogService';
import { documentService } from '@/features/documents/documentService';
import { storageService } from '@/features/documents/storageService';
import { CATEGORIES, isMockUiEnabled, type SupportedLang } from '@/lib/constants';
import { formatNumber } from '@/lib/format';
import { getTriggerOrigin, type PopupOrigin } from '@/lib/motion/origin';
import { subscribeMockState } from '@/lib/mock/store';
import { matchesDocumentTokens } from '@/lib/search/searchQuery';
import { MAX_ABSTRACT_LENGTH, MAX_REJECTION_REASON_LENGTH, MAX_TITLE_LENGTH } from '@/lib/security';
import type { DocumentCategory, DocumentRow, DocumentStatus, StudyProgram } from '@/types';

type ManageTab = 'pending' | 'published' | 'rejected' | 'archived';

function getStatusBadgeVariant(status: DocumentStatus) {
  if (status === 'published') return 'published' as const;
  if (status === 'rejected') return 'danger' as const;
  return 'neutral' as const;
}

export default function AdminManagePage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { showToast } = useToast();
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const [tab, setTab] = React.useState<ManageTab>('pending');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<DocumentCategory | ''>('');
  const [selectedProgram, setSelectedProgram] = React.useState('');
  const [page, setPage] = React.useState(1);
  const pageSize = useResponsivePageSize(20, 15);
  const [docs, setDocs] = React.useState<DocumentRow[]>([]);
  const [programs, setPrograms] = React.useState<StudyProgram[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = React.useState<string | null>(null);

  const [previewTarget, setPreviewTarget] = React.useState<DocumentRow | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = React.useState(false);

  const [rejectTarget, setRejectTarget] = React.useState<DocumentRow | null>(null);
  const [rejectReason, setRejectReason] = React.useState('');
  const [rejectError, setRejectError] = React.useState<string | null>(null);

  const [editTarget, setEditTarget] = React.useState<DocumentRow | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<DocumentRow | null>(null);
  const [dialogOrigin, setDialogOrigin] = React.useState<PopupOrigin | null>(null);
  const tabsRef = React.useRef<HTMLDivElement>(null);
  const tabIndicatorStyle = useSlidingTabIndicator(tabsRef, tab);
  useRubberBand(tabsRef, 'x');

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const bundle = await documentService.getAdminModerationBundle();
      setDocs(bundle.docs);
      setPrograms(bundle.programs);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  React.useEffect(() => {
    if (!isMockUiEnabled) return;
    return subscribeMockState(() => {
      void load();
    });
  }, [load]);

  React.useEffect(() => {
    if (!openMenuId) return;
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.admin-card-more-mobile')) return;
      setOpenMenuId(null);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenuId(null);
    };
    document.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [openMenuId]);

  React.useEffect(() => {
    if (!previewTarget && !rejectTarget && !editTarget) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (rejectTarget && busyId !== rejectTarget.id) setRejectTarget(null);
      if (editTarget && busyId !== editTarget.id) setEditTarget(null);
      if (previewTarget) {
        setPreviewTarget(null);
        setPreviewUrl(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [previewTarget, rejectTarget, editTarget, busyId]);

  const getProgramName = React.useCallback(
    (code: string | null) => {
      if (!code) return '-';
      const found = programs.find((p) => p.code === code);
      if (!found) return code;
      return lang === 'en' ? found.name_en : found.name_id;
    },
    [programs, lang]
  );

  const pendingDocs = React.useMemo(() => docs.filter((d) => d.status === 'pending'), [docs]);
  const approvedDocs = React.useMemo(() => docs.filter((d) => d.status === 'published'), [docs]);
  const rejectedDocs = React.useMemo(() => docs.filter((d) => d.status === 'rejected'), [docs]);
  const archivedDocs = React.useMemo(() => docs.filter((d) => d.status === 'archived'), [docs]);

  const hasSearchOrFilter = Boolean(
    searchQuery.trim() || selectedCategory || selectedProgram
  );

  const visibleDocs = React.useMemo(() => {
    const base =
      tab === 'pending'
        ? pendingDocs
        : tab === 'published'
          ? approvedDocs
          : tab === 'rejected'
            ? rejectedDocs
            : archivedDocs;
    return base.filter((doc) => {
      if (selectedCategory && doc.category !== selectedCategory) return false;
      if (selectedProgram && doc.study_program !== selectedProgram) return false;
      if (searchQuery.trim() && !matchesDocumentTokens(doc, searchQuery, programs)) {
        return false;
      }
      return true;
    });
  }, [
    tab,
    pendingDocs,
    approvedDocs,
    rejectedDocs,
    archivedDocs,
    selectedCategory,
    selectedProgram,
    searchQuery,
    programs,
  ]);

  const totalPages = Math.max(1, Math.ceil(visibleDocs.length / pageSize));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const pagedDocs = React.useMemo(
    () => visibleDocs.slice((safePage - 1) * pageSize, safePage * pageSize),
    [visibleDocs, safePage, pageSize]
  );

  const handleOpenPreview = async (doc: DocumentRow) => {
    setPreviewTarget(doc);
    setPreviewUrl(null);
    setPreviewLoading(true);
    try {
      const url = await storageService.getPreviewUrl(doc.pdf_path, doc.title);
      setPreviewUrl(url);
    } catch {
      setPreviewUrl(null);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleClosePreview = () => {
    setPreviewTarget(null);
    setPreviewUrl(null);
    setPreviewLoading(false);
  };

  const handleApprove = async (doc: DocumentRow) => {
    if (!user?.id || busyId) return;
    setBusyId(doc.id);
    try {
      const updated = await documentService.approveDocument(doc.id, user.id);
      setDocs((prev) => prev.map((d) => (d.id === doc.id ? updated : d)));
      showToast('moderation.approvedToast', 'success');
    } catch {
      showToast('auth.errors.unknown', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleArchive = async (doc: DocumentRow) => {
    if (busyId) return;
    const isArchived = doc.status === 'archived';
    const nextStatus: DocumentStatus = isArchived ? 'published' : 'archived';
    setBusyId(doc.id);
    try {
      const updated = await documentService.setStatus(doc.id, nextStatus);
      setDocs((prev) => prev.map((d) => (d.id === doc.id ? updated : d)));
      showToast(isArchived ? 'moderation.approvedToast' : 'admin.archivedToast', 'success');
    } catch {
      showToast('auth.errors.unknown', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleOpenEdit = (doc: DocumentRow, triggerEl?: HTMLElement | null) => {
    setDialogOrigin(getTriggerOrigin(triggerEl));
    setEditTarget(doc);
  };

  const handleSaveEdit = async (payload: EditPublicationSavePayload) => {
    if (!editTarget || busyId) return;
    setBusyId(editTarget.id);
    try {
      let nextPdfPath: string | undefined;
      if (payload.replacementFile) {
        nextPdfPath = await storageService.uploadPdf(
          editTarget.id,
          payload.replacementFile,
          editTarget.uploaded_by ?? user?.id
        );
      }

      const updated = await documentService.updateDocument(editTarget.id, {
        title: payload.title,
        category: payload.category,
        study_program: payload.study_program,
        year: payload.year,
        authors: payload.authors,
        abstract: payload.abstract,
        ...(nextPdfPath ? { pdf_path: nextPdfPath } : {}),
      });
      setDocs((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      showToast('admin.editSavedToast', 'success');
      setEditTarget(null);
    } catch {
      showToast('auth.errors.unknown', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || busyId) return;
    setBusyId(deleteTarget.id);
    try {
      await documentService.deleteDocument(deleteTarget.id, deleteTarget.pdf_path);
      setDocs((prev) => prev.filter((d) => d.id !== deleteTarget.id));
      showToast('admin.deletedToast', 'success');
      setDeleteTarget(null);
    } catch {
      showToast('auth.errors.unknown', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !rejectTarget || busyId) return;
    const trimmed = rejectReason.trim();
    if (!trimmed) {
      setRejectError('moderation.reasonRequired');
      return;
    }
    setBusyId(rejectTarget.id);
    setRejectError(null);
    try {
      const updated = await documentService.rejectDocument(rejectTarget.id, user.id, trimmed);
      setDocs((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      showToast('moderation.rejectedToast', 'success');
      setRejectTarget(null);
      setRejectReason('');
    } catch {
      showToast('auth.errors.unknown', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const tabs: Array<{ id: ManageTab; label: string; shortLabel: string; count: number }> = [
    {
      id: 'pending',
      label: t('status.pending'),
      shortLabel: t('status.pendingShort'),
      count: pendingDocs.length,
    },
    {
      id: 'published',
      label: t('status.published'),
      shortLabel: t('status.published'),
      count: approvedDocs.length,
    },
    {
      id: 'rejected',
      label: t('status.rejected'),
      shortLabel: t('status.rejected'),
      count: rejectedDocs.length,
    },
    {
      id: 'archived',
      label: t('status.archived'),
      shortLabel: t('status.archived'),
      count: archivedDocs.length,
    },
  ];

  return (
    <RequireAdmin>
      <div className="container">
        <header className="collection-header">
          <div className="collection-header-copy">
            <h1 className="dashboard-editorial-title">
              <span>{t('moderation.editorialLead')}</span>{' '}
              <span className="dashboard-editorial-accent">{t('moderation.editorialAccent')}</span>
            </h1>
            <p className="dashboard-subtitle">{t('moderation.subtitle')}</p>
          </div>
        </header>

        <div className="collection-toolbar-row">
          <div
            ref={tabsRef}
            className="collection-tabs admin-tabs"
            role="tablist"
            aria-label={t('nav.adminDocuments')}
          >
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className="collection-tab"
                onClick={() => {
                  setTab(item.id);
                  setPage(1);
                  setOpenMenuId(null);
                }}
              >
                <span className="admin-tab-label-desktop">{item.label}</span>
                <span className="admin-tab-label-mobile">{item.shortLabel}</span>
                <span className="collection-tab-count">{item.count}</span>
              </button>
            ))}
            <span className="tab-sliding-indicator" style={tabIndicatorStyle} aria-hidden="true" />
          </div>

          <CollectionSearchFilterBar
            inputId="admin-manage-search-input"
            searchLabel={t('moderation.searchLabel')}
            searchPlaceholder={t('moderation.searchPlaceholder')}
            clearSearchLabel={t('moderation.clearSearch')}
            searchQuery={searchQuery}
            onSearchChange={(next) => {
              setSearchQuery(next);
              setPage(1);
            }}
            selectedCategory={selectedCategory}
            onCategoryChange={(next) => {
              setSelectedCategory(next);
              setPage(1);
            }}
            selectedProgram={selectedProgram}
            onProgramChange={(next) => {
              setSelectedProgram(next);
              setPage(1);
            }}
            programs={programs}
            lang={lang}
          />
        </div>

        {loading ? (
          <div className="catalog-cards-stack" aria-busy="true">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Card key={idx}>
                <Skeleton height="1.5rem" width="70%" />
                <div style={{ marginTop: 'var(--space-3)' }}>
                  <Skeleton height="1rem" width="40%" />
                </div>
              </Card>
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title={t('auth.errors.unknown')}
            retryLabel={t('common.retry')}
            onRetry={load}
          />
        ) : visibleDocs.length === 0 ? (
          <EmptyState
            title={
              hasSearchOrFilter
                ? t('moderation.noSearchResultsTitle')
                : t('moderation.emptyTitle')
            }
            description={
              hasSearchOrFilter
                ? t('moderation.noSearchResultsDesc')
                : t('moderation.emptyDesc')
            }
            action={
              hasSearchOrFilter ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('');
                    setSelectedProgram('');
                    setPage(1);
                  }}
                >
                  {t('common.resetFilters')}
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="catalog-results-header" aria-live="polite">
              <span className="catalog-results-count">
                {t('common.resultsCount', {
                  count: formatNumber(visibleDocs.length, lang) as unknown as number,
                })}
              </span>
            </div>
            <div className="catalog-cards-stack">
              {pagedDocs.map((doc) => {
              const isBusy = busyId === doc.id;
              const isArchived = doc.status === 'archived';
              const archiveLabel = isArchived ? t('admin.restore') : t('admin.archive');
              const menuOpen = openMenuId === doc.id;

              return (
                <Card key={doc.id} className="doc-card admin-manage-card">
                  <div className="doc-card-body">
                    <div className="doc-card-top admin-card-top">
                      <div className="doc-card-meta admin-card-status-row">
                        <div className="admin-card-meta-text">
                          <span className="doc-card-category">{t(`category.${doc.category}`)}</span>
                          <span className="doc-meta-sep" aria-hidden="true">·</span>
                          <span>{getProgramName(doc.study_program)}</span>
                          {doc.year && (
                            <>
                              <span className="doc-meta-sep" aria-hidden="true">·</span>
                              <span className="doc-meta-year">{doc.year}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="admin-card-icon-actions">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              className="admin-icon-btn"
                              aria-label={archiveLabel}
                              disabled={isBusy}
                              onClick={() => void handleToggleArchive(doc)}
                            >
                              {isArchived ? (
                                <FolderUp size={16} aria-hidden="true" />
                              ) : (
                                <FolderArchive size={16} aria-hidden="true" />
                              )}
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top" sideOffset={6}>
                            {archiveLabel}
                          </TooltipContent>
                        </Tooltip>

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              className="admin-icon-btn"
                              aria-label={t('common.edit')}
                              disabled={isBusy}
                              onClick={(e) => handleOpenEdit(doc, e.currentTarget)}
                            >
                              <Pencil size={16} aria-hidden="true" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top" sideOffset={6}>
                            {t('common.edit')}
                          </TooltipContent>
                        </Tooltip>

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              className="admin-icon-btn admin-icon-btn-danger"
                              aria-label={t('common.delete')}
                              disabled={isBusy}
                              onClick={() => setDeleteTarget(doc)}
                            >
                              <Trash2 size={16} aria-hidden="true" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top" sideOffset={6}>
                            {t('common.delete')}
                          </TooltipContent>
                        </Tooltip>
                      </div>

                      <div className="admin-card-more-mobile">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              className="admin-icon-btn"
                              aria-label={t('admin.moreActions')}
                              title={t('admin.moreActions')}
                              aria-expanded={menuOpen}
                              aria-haspopup="menu"
                              disabled={isBusy}
                              onClick={() => setOpenMenuId(menuOpen ? null : doc.id)}
                            >
                              <MoreVertical size={16} aria-hidden="true" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top" sideOffset={6}>
                            {t('admin.moreActions')}
                          </TooltipContent>
                        </Tooltip>

                        {menuOpen && (
                          <div className="admin-more-menu-top" role="menu">
                            <button
                              type="button"
                              role="menuitem"
                              className="admin-more-item"
                              onClick={() => {
                                setOpenMenuId(null);
                                void handleToggleArchive(doc);
                              }}
                            >
                              {isArchived ? (
                                <FolderUp size={15} aria-hidden="true" />
                              ) : (
                                <FolderArchive size={15} aria-hidden="true" />
                              )}
                              <span>{archiveLabel}</span>
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              className="admin-more-item"
                              onClick={(e) => {
                                setOpenMenuId(null);
                                handleOpenEdit(doc, e.currentTarget);
                              }}
                            >
                              <Pencil size={15} aria-hidden="true" />
                              <span>{t('common.edit')}</span>
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              className="admin-more-item admin-more-item-danger"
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
                    </div>

                    <h2 className="doc-card-title doc-card-title-lg">
                      <Link href={`/documents/${doc.id}`} className="doc-card-title-link">
                        {doc.title}
                      </Link>
                    </h2>
                    <p className="doc-card-authors">{doc.authors.join(', ')}</p>
                    {doc.abstract && <p className="doc-card-abstract">{doc.abstract}</p>}

                    {doc.status === 'rejected' && doc.rejection_reason && (
                      <div className="alert alert-error" style={{ marginBottom: 'var(--space-3)' }}>
                        <strong>{t('collection.rejectionReasonLabel')}:</strong>{' '}
                        {doc.rejection_reason}
                      </div>
                    )}
                  </div>

                  <div className="admin-card-footer">
                    <button
                      type="button"
                      className="doc-action-link admin-card-pdf-link"
                      onClick={() => void handleOpenPreview(doc)}
                    >
                      <Eye size={16} aria-hidden="true" />
                      <span>{t('admin.viewPdf')}</span>
                    </button>

                    <div className="admin-card-right-actions">
                      {tab === 'published' && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          className="admin-card-decision-btn admin-card-decision-reject"
                          disabled={isBusy}
                          onClick={() => {
                            setRejectTarget(doc);
                            setRejectReason(doc.rejection_reason ?? '');
                            setRejectError(null);
                          }}
                        >
                          <X size={15} aria-hidden="true" />
                          <span>{t('moderation.rejectButton')}</span>
                        </Button>
                      )}

                      {tab === 'pending' && (
                        <>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            className="admin-card-decision-btn admin-card-decision-reject"
                            disabled={isBusy}
                            onClick={() => {
                              setRejectTarget(doc);
                              setRejectReason(doc.rejection_reason ?? '');
                              setRejectError(null);
                            }}
                          >
                            <X size={15} aria-hidden="true" />
                            <span>{t('moderation.rejectButton')}</span>
                          </Button>
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            className="admin-card-decision-btn admin-card-decision-primary"
                            loading={isBusy}
                            onClick={() => void handleApprove(doc)}
                          >
                            <Check size={15} aria-hidden="true" />
                            <span>{t('admin.approveShort')}</span>
                          </Button>
                        </>
                      )}

                      {(tab === 'rejected' || tab === 'archived') && (
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          className="admin-card-decision-btn admin-card-decision-primary"
                          loading={isBusy}
                          onClick={() => void handleApprove(doc)}
                        >
                          <Check size={15} aria-hidden="true" />
                          <span>{t('admin.publish')}</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
            </div>
            {visibleDocs.length > pageSize && (
              <Pagination
                page={safePage}
                totalPages={totalPages}
                onPageChange={(nextPage) => {
                  setPage(nextPage);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
          </>
        )}

        {previewTarget && (
          <div
            className="dialog-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="manage-preview-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) handleClosePreview();
            }}
          >
            <div className="dialog-panel dialog-panel-wide">
              <h2 id="manage-preview-title">{previewTarget.title}</h2>

              <div className="dialog-pdf-meta">
                <Badge variant={getStatusBadgeVariant(previewTarget.status)}>
                  {t(`status.${previewTarget.status}`)}
                </Badge>
                <span>{t(`category.${previewTarget.category}`)}</span>
                <span aria-hidden="true">·</span>
                <span>{getProgramName(previewTarget.study_program)}</span>
                {previewTarget.year && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{previewTarget.year}</span>
                  </>
                )}
              </div>

              <p className="doc-card-authors" style={{ marginTop: 'var(--space-2)' }}>
                {previewTarget.authors.join(', ')}
              </p>

              {previewTarget.abstract && (
                <p className="dialog-pdf-abstract">{previewTarget.abstract}</p>
              )}

              <div className="dialog-pdf-frame-wrap">
                {previewLoading ? (
                  <p style={{ color: 'var(--color-muted-foreground)', padding: 'var(--space-6)' }}>
                    {t('admin.previewLoading')}
                  </p>
                ) : previewUrl ? (
                  <iframe
                    src={previewUrl}
                    title={previewTarget.title}
                    loading="lazy"
                    className="dialog-pdf-frame"
                  />
                ) : (
                  <p
                    style={{
                      color: 'var(--color-muted-foreground)',
                      padding: 'var(--space-6)',
                      textAlign: 'center',
                    }}
                  >
                    {t('admin.previewUnavailable')}
                  </p>
                )}
              </div>

              <div className="dialog-actions">
                {previewUrl && (
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="upload-success-text-btn"
                  >
                    <ExternalLink size={16} aria-hidden="true" />
                    <span>{t('documents.openNewTab')}</span>
                  </a>
                )}
                <Button type="button" variant="primary" onClick={handleClosePreview}>
                  {t('common.close')}
                </Button>
              </div>
            </div>
          </div>
        )}

        {rejectTarget && (
          <div
            className="dialog-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="manage-reject-title"
          >
            <form className="dialog-panel" onSubmit={handleConfirmReject}>
              <h2
                id="manage-reject-title"
                style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
              >
                <ShieldCheck size={18} aria-hidden="true" />
                <span>{t('moderation.rejectModalTitle')}</span>
              </h2>
              <p>{rejectTarget.title}</p>

              <div className="field" style={{ marginTop: 'var(--space-4)' }}>
                <label htmlFor="reject-reason-input" className="field-label">
                  {t('moderation.reasonLabel')}
                </label>
                <textarea
                  id="reject-reason-input"
                  className={`input${rejectError ? ' input-error' : ''}`}
                  rows={4}
                  maxLength={MAX_REJECTION_REASON_LENGTH}
                  placeholder={t('moderation.reasonPlaceholder')}
                  value={rejectReason}
                  onChange={(e) => {
                    setRejectReason(e.target.value);
                    if (rejectError) setRejectError(null);
                  }}
                />
                {rejectError && <span className="field-error">{t(rejectError)}</span>}
              </div>

              <div className="dialog-actions">
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busyId === rejectTarget.id}
                  onClick={() => setRejectTarget(null)}
                >
                  {t('common.cancel')}
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  loading={busyId === rejectTarget.id}
                >
                  {t('moderation.rejectButton')}
                </Button>
              </div>
            </form>
          </div>
        )}

        <EditPublicationModal
          open={Boolean(editTarget)}
          mode="admin"
          doc={editTarget}
          programs={programs}
          busy={Boolean(editTarget && busyId === editTarget.id)}
          origin={dialogOrigin}
          onClose={() => setEditTarget(null)}
          onSave={handleSaveEdit}
        />

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          title={t('admin.deleteDocTitle')}
          description={t('admin.deleteDocDesc', { title: deleteTarget?.title ?? '' })}
          confirmLabel={t('common.delete')}
          cancelLabel={t('common.cancel')}
          destructive
          origin={dialogOrigin}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      </div>
    </RequireAdmin>
  );
}
