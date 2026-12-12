'use client';

import React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  AnimateIcon,
  Search,
  SendHorizontal,
  SlidersHorizontal,
  X,
} from '@/components/animate-ui/icons';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
  Skeleton,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useToast,
} from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useResponsivePageSize } from '@/hooks/useResponsivePageSize';
import { bookmarkService } from '@/features/bookmarks/bookmarkService';
import { catalogService } from '@/features/catalog/catalogService';
import { PublicationCard } from '@/features/documents/PublicationCard';
import { storageService } from '@/features/documents/storageService';
import { CATEGORIES, isMockUiEnabled, type SupportedLang } from '@/lib/constants';
import { subscribeMockState } from '@/lib/mock/store';
import { formatNumber } from '@/lib/format';
import type { DocumentCategory, DocumentRow, StudyProgram } from '@/types';

export interface CatalogClientProps {
  initialPrograms: StudyProgram[];
  initialItems: DocumentRow[];
  initialTotal: number;
  initialQueryKey: string;
  initialError?: boolean;
}

export function CatalogClient({
  initialPrograms,
  initialItems,
  initialTotal,
  initialQueryKey,
  initialError = false,
}: CatalogClientProps) {
  const { t, i18n } = useTranslation();
  const pathname = usePathname() || '/publikasi';
  const router = useRouter();
  const [, startTransition] = React.useTransition();
  const searchParams = useSearchParams();
  const { session, user } = useAuth();
  const { showToast } = useToast();
  const pageSize = useResponsivePageSize(20, 15);
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const qParam = searchParams?.get('q') ?? '';
  const catParam = (searchParams?.get('category') ?? '') as DocumentCategory | '';
  const progParam = searchParams?.get('program') ?? '';
  const yearParam = searchParams?.get('year') ?? '';
  const pageParam = Math.max(1, Number(searchParams?.get('page') ?? '1') || 1);
  const [currentPage, setCurrentPage] = React.useState(pageParam);

  React.useEffect(() => {
    setCurrentPage(pageParam);
  }, [pageParam]);

  const currentQueryKey = `${qParam}|${catParam}|${progParam}|${yearParam}|${currentPage}`;

  const [searchInput, setSearchInput] = React.useState(qParam);
  const [isMobileViewport, setIsMobileViewport] = React.useState(false);
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [draftCategory, setDraftCategory] = React.useState<string>(catParam);
  const [draftProgram, setDraftProgram] = React.useState<string>(progParam);
  const [draftYear, setDraftYear] = React.useState<string>(yearParam);
  const [programs, setPrograms] = React.useState<StudyProgram[]>(initialPrograms);
  const [items, setItems] = React.useState<DocumentRow[]>(initialItems);
  const [bookmarkedIds, setBookmarkedIds] = React.useState<Set<string>>(new Set());
  const [total, setTotal] = React.useState(initialTotal);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(initialError);

  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const isInitialMountRef = React.useRef(true);

  React.useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 640px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  React.useEffect(() => {
    if (filterOpen) {
      setDraftCategory(catParam);
      setDraftProgram(progParam);
      setDraftYear(yearParam);
    }
  }, [filterOpen, catParam, progParam, yearParam]);

  React.useEffect(() => {
    if (!filterOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFilterOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [filterOpen]);

  React.useEffect(() => {
    if (initialPrograms.length === 0) {
      catalogService.listStudyPrograms().then(setPrograms).catch(() => {});
    }
  }, [initialPrograms.length]);

  React.useEffect(() => {
    if (!user?.id) {
      setBookmarkedIds(new Set());
      return;
    }
    bookmarkService
      .listMyBookmarks(user.id)
      .then((list) => setBookmarkedIds(new Set(list.map((item) => item.document.id))))
      .catch(() => {});
  }, [user?.id]);

  const updateUrl = React.useCallback(
    (next: Record<string, string | number | undefined>) => {
      const sp = new URLSearchParams(searchParams?.toString() ?? '');
      for (const [key, val] of Object.entries(next)) {
        if (val === undefined || val === '' || val === 0) {
          sp.delete(key);
        } else {
          sp.set(key, String(val));
        }
      }
      const qs = sp.toString();
      startTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname);
      });
    },
    [pathname, router, searchParams]
  );

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchInput !== qParam) {
        updateUrl({ q: searchInput.trim(), page: 1 });
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [searchInput, qParam, updateUrl]);

  const loadDocuments = React.useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const validCategory = CATEGORIES.includes(catParam as DocumentCategory)
        ? (catParam as DocumentCategory)
        : '';
      const parsedYear = yearParam && /^\d{4}$/.test(yearParam) ? Number(yearParam) : null;

      const res = await catalogService.searchDocuments({
        q: qParam,
        category: validCategory,
        program: progParam,
        year: parsedYear,
        page: currentPage,
        pageSize,
      });
      setItems(res.items);
      setTotal(res.total);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [qParam, catParam, progParam, yearParam, currentPage, pageSize]);

  React.useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (!initialError && currentQueryKey === initialQueryKey && !isMockUiEnabled) {
        return;
      }
    }
    void loadDocuments();
  }, [loadDocuments, initialError, currentQueryKey, initialQueryKey]);

  React.useEffect(() => {
    if (!isMockUiEnabled) return;
    return subscribeMockState(() => {
      void loadDocuments();
    });
  }, [loadDocuments]);

  const handleToggleBookmark = React.useCallback(
    async (docId: string) => {
      if (!session || !user?.id) {
        const qs = searchParams?.toString();
        const currentPath = qs ? `${pathname}?${qs}` : pathname;
        startTransition(() => {
          router.push(`/login?next=${encodeURIComponent(currentPath)}`);
        });
        return;
      }
      const currently = bookmarkedIds.has(docId);
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (currently) next.delete(docId);
        else next.add(docId);
        return next;
      });
      showToast(currently ? 'bookmarks.removedToast' : 'bookmarks.savedToast', 'success');
      try {
        await bookmarkService.toggle(user.id, docId, currently);
      } catch {
        setBookmarkedIds((prev) => {
          const next = new Set(prev);
          if (currently) next.add(docId);
          else next.delete(docId);
          return next;
        });
        showToast('auth.errors.unknown', 'error');
      }
    },
    [session, user?.id, bookmarkedIds, pathname, searchParams, router, showToast]
  );

  const handleDownload = React.useCallback(
    async (doc: DocumentRow) => {
      if (!session) {
        startTransition(() => {
          router.push(`/login?next=${encodeURIComponent(`/documents/${doc.id}`)}`);
        });
        return;
      }
      showToast('documents.downloadingPdf', 'info');
      const safeName = `${doc.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`;
      const url = await storageService.getDownloadUrl(doc.pdf_path, safeName);
      const link = document.createElement('a');
      link.href = url;
      link.download = safeName;
      link.click();
    },
    [session, router, showToast]
  );

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.max(1, Math.min(currentPage, totalPages));

  React.useEffect(() => {
    if (!loading && total > 0 && currentPage > totalPages) {
      updateUrl({ page: totalPages });
    }
  }, [loading, total, currentPage, totalPages, updateUrl]);
  const activeFilterCount = [catParam, progParam, yearParam].filter(Boolean).length;
  const hasFilters = Boolean(qParam || activeFilterCount > 0);

  const programNameMap = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const p of programs) {
      map.set(p.code, lang === 'en' ? p.name_en : p.name_id);
    }
    return map;
  }, [programs, lang]);

  const getProgramName = React.useCallback(
    (code: string | null) => {
      if (!code) return '-';
      return programNameMap.get(code) ?? code;
    },
    [programNameMap]
  );

  const categoryOptions = React.useMemo(
    () => [
      { value: '', label: t('common.all') },
      ...CATEGORIES.map((c) => ({ value: c, label: t(`category.${c}`) })),
    ],
    [t]
  );

  const programOptions = React.useMemo(
    () => [
      { value: '', label: t('common.all') },
      ...programs.map((p) => ({
        value: p.code,
        label: lang === 'en' ? p.name_en : p.name_id,
      })),
    ],
    [programs, lang, t]
  );

  const resetAll = React.useCallback(() => {
    setSearchInput('');
    setDraftCategory('');
    setDraftProgram('');
    setDraftYear('');
    setFilterOpen(false);
    startTransition(() => {
      router.replace(pathname);
    });
  }, [pathname, router]);

  const applyMobileFilters = React.useCallback(() => {
    updateUrl({
      category: draftCategory,
      program: draftProgram,
      year: draftYear.trim(),
      page: 1,
    });
    setFilterOpen(false);
  }, [draftCategory, draftProgram, draftYear, updateUrl]);

  const getPageHref = React.useCallback(
    (targetPage: number) => {
      const sp = new URLSearchParams(searchParams?.toString() ?? '');
      if (targetPage <= 1) {
        sp.delete('page');
      } else {
        sp.set('page', String(targetPage));
      }
      const qs = sp.toString();
      return qs ? `${pathname}?${qs}` : pathname;
    },
    [pathname, searchParams]
  );

  const handlePageChange = React.useCallback(
    (nextPage: number) => {
      setCurrentPage(nextPage);
      if (typeof window !== 'undefined') {
        const nextUrl = getPageHref(nextPage);
        window.history.replaceState(null, '', nextUrl);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [getPageHref]
  );

  return (
    <div className="container catalog-page-shell">
      <header className="catalog-editorial-header">
        <h1 className="dashboard-editorial-title">
          <span>{t('catalog.editorialLead')}</span>{' '}
          <em className="dashboard-editorial-accent">{t('catalog.editorialAccent')}</em>
        </h1>
        <p className="dashboard-subtitle">{t('catalog.subtitle')}</p>
      </header>

      <div className="catalog-layout">
        {/* Desktop Sticky Sidebar Filters (> 900px) */}
        <aside className="catalog-sidebar" aria-label={t('catalog.filtersHeading')}>
          <div className="catalog-sidebar-head">
            <h2 className="catalog-sidebar-title">
              <SlidersHorizontal size={16} aria-hidden="true" />
              <span>{t('catalog.filtersHeading')}</span>
            </h2>
            {hasFilters && (
              <button
                type="button"
                className="catalog-sidebar-reset"
                onClick={resetAll}
              >
                {t('common.resetFilters')}
              </button>
            )}
          </div>

          <div className="catalog-sidebar-group">
            <Select
              label={t('catalog.categoryLabel')}
              value={catParam}
              onChange={(e) => updateUrl({ category: e.target.value, page: 1 })}
              options={categoryOptions}
            />
          </div>

          <div className="catalog-sidebar-group">
            <Select
              label={t('catalog.programLabel')}
              value={progParam}
              onChange={(e) => updateUrl({ program: e.target.value, page: 1 })}
              options={programOptions}
            />
          </div>

          <div className="catalog-sidebar-group">
            <Input
              label={t('catalog.yearLabel')}
              type="number"
              min={1900}
              max={2100}
              placeholder={t('catalog.yearPlaceholder')}
              value={yearParam}
              onChange={(e) => updateUrl({ year: e.target.value, page: 1 })}
            />
          </div>
        </aside>

        {/* Main Results Column */}
        <div className="catalog-results-col">
          <div className="catalog-search-toolbar">
            <Tooltip>
              <TooltipTrigger asChild>
                <AnimateIcon animateOnHover asChild>
                  <button
                    type="button"
                    className="catalog-filter-pill-btn catalog-filter-mobile-trigger"
                    aria-expanded={filterOpen}
                    aria-controls="catalog-mobile-filter-sheet"
                    aria-label={t('catalog.filterButton')}
                    onClick={() => setFilterOpen(true)}
                  >
                    <SlidersHorizontal size={16} aria-hidden="true" />
                    <span className="catalog-filter-btn-label">{t('catalog.filterButton')}</span>
                    {activeFilterCount > 0 && <Badge variant="primary">{activeFilterCount}</Badge>}
                  </button>
                </AnimateIcon>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={6}>
                {t('catalog.filterButton')}
              </TooltipContent>
            </Tooltip>

            <form
              className="catalog-search-pill"
              role="search"
              aria-label={t('catalog.searchLabel')}
              onSubmit={(e) => {
                e.preventDefault();
                updateUrl({ q: searchInput.trim(), page: 1 });
              }}
            >
              <Search size={18} className="catalog-search-pill-icon" aria-hidden="true" />
              <label htmlFor="catalog-search-input" className="sr-only">
                {t('catalog.searchLabel')}
              </label>
              <input
                ref={searchInputRef}
                id="catalog-search-input"
                type="search"
                enterKeyHint="search"
                className="catalog-search-pill-input"
                placeholder={
                  isMobileViewport
                    ? t('home.searchPlaceholderMobile')
                    : t('catalog.searchPlaceholder')
                }
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              {searchInput.length > 0 && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <AnimateIcon animateOnHover asChild>
                      <button
                        type="button"
                        className="catalog-search-clear-btn"
                        aria-label={t('home.clearSearchTooltip')}
                        onClick={() => {
                          setSearchInput('');
                          updateUrl({ q: '', page: 1 });
                          searchInputRef.current?.focus();
                        }}
                      >
                        <X size={16} aria-hidden="true" />
                      </button>
                    </AnimateIcon>
                  </TooltipTrigger>
                  <TooltipContent side="top" sideOffset={6}>
                    {t('home.clearSearchTooltip')}
                  </TooltipContent>
                </Tooltip>
              )}
              <Tooltip>
                <TooltipTrigger asChild>
                  <AnimateIcon animateOnHover asChild>
                    <button
                      type="submit"
                      className="catalog-search-pill-submit"
                      aria-label={t('home.searchButton')}
                    >
                      <SendHorizontal size={16} aria-hidden="true" />
                    </button>
                  </AnimateIcon>
                </TooltipTrigger>
                <TooltipContent side="top" sideOffset={6}>
                  {t('home.searchButton')}
                </TooltipContent>
              </Tooltip>
            </form>
          </div>

          {hasFilters && (
            <div className="filter-chips catalog-active-chips">
              {qParam && (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => {
                    setSearchInput('');
                    updateUrl({ q: '', page: 1 });
                  }}
                >
                  <span>&ldquo;{qParam}&rdquo;</span>
                  <X size={14} aria-hidden="true" />
                </button>
              )}
              {catParam && (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => updateUrl({ category: '', page: 1 })}
                >
                  <span>{t(`category.${catParam}`)}</span>
                  <X size={14} aria-hidden="true" />
                </button>
              )}
              {progParam && (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => updateUrl({ program: '', page: 1 })}
                >
                  <span>{getProgramName(progParam)}</span>
                  <X size={14} aria-hidden="true" />
                </button>
              )}
              {yearParam && (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => updateUrl({ year: '', page: 1 })}
                >
                  <span>{yearParam}</span>
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {!error && (
            <div className="catalog-results-header" aria-live="polite">
              <span className="catalog-results-count">
                {t('common.resultsCount', {
                  count: formatNumber(total, lang) as unknown as number,
                })}
              </span>
              {totalPages > 1 && (
                <span className="catalog-results-page">
                  {t('common.pageOf', { page: safePage, total: totalPages })}
                </span>
              )}
            </div>
          )}

          <div className="catalog-results-list">
            {loading ? (
              <div className="catalog-cards-stack" aria-busy="true">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <Card key={idx}>
                    <Skeleton height="1.5rem" width="75%" />
                    <div style={{ marginTop: 'var(--space-3)' }}>
                      <Skeleton height="1rem" width="45%" />
                    </div>
                    <div style={{ marginTop: 'var(--space-3)' }}>
                      <Skeleton height="2.75rem" width="100%" />
                    </div>
                  </Card>
                ))}
              </div>
            ) : error ? (
              <ErrorState
                title={t('auth.errors.unknown')}
                retryLabel={t('common.retry')}
                onRetry={loadDocuments}
              />
            ) : items.length === 0 ? (
              <EmptyState
                title={hasFilters ? t('catalog.noResultsTitle') : t('catalog.emptyTitle')}
                description={hasFilters ? t('catalog.noResultsDesc') : t('catalog.emptyDesc')}
                action={
                  hasFilters ? (
                    <Button variant="secondary" onClick={resetAll}>
                      {t('common.resetFilters')}
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <div className="catalog-cards-stack">
                {items.map((doc) => (
                  <PublicationCard
                    key={doc.id}
                    doc={doc}
                    programLabel={getProgramName(doc.study_program)}
                    isBookmarked={bookmarkedIds.has(doc.id)}
                    onToggleBookmark={handleToggleBookmark}
                    onDownload={handleDownload}
                    titleHeading="h2"
                    abstractLines={2}
                  />
                ))}
              </div>
            )}

            {!error && totalPages > 1 && (
              <div className="catalog-pagination-wrap">
                <Pagination
                  page={safePage}
                  totalPages={totalPages}
                  getPageHref={getPageHref}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer/Sheet (<= 900px) */}
      {filterOpen && (
        <div
          className="catalog-filter-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="catalog-mobile-filter-title"
          onClick={() => setFilterOpen(false)}
        >
          <div
            id="catalog-mobile-filter-sheet"
            className="catalog-filter-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="catalog-filter-sheet-head">
              <h2 id="catalog-mobile-filter-title" className="catalog-filter-sheet-title">
                {t('catalog.filtersHeading')}
              </h2>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    className="catalog-filter-sheet-close"
                    aria-label={t('common.close')}
                    onClick={() => setFilterOpen(false)}
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" sideOffset={6}>
                  {t('common.close')}
                </TooltipContent>
              </Tooltip>
            </div>

            <div className="catalog-filter-sheet-body">
              <Select
                label={t('catalog.categoryLabel')}
                value={draftCategory}
                onChange={(e) => setDraftCategory(e.target.value)}
                options={categoryOptions}
              />

              <Select
                label={t('catalog.programLabel')}
                value={draftProgram}
                onChange={(e) => setDraftProgram(e.target.value)}
                options={programOptions}
              />

              <Input
                label={t('catalog.yearLabel')}
                type="number"
                min={1900}
                max={2100}
                placeholder={t('catalog.yearPlaceholder')}
                value={draftYear}
                onChange={(e) => setDraftYear(e.target.value)}
              />
            </div>

            <div className="catalog-filter-sheet-footer">
              <Button variant="secondary" onClick={resetAll}>
                {t('common.resetFilters')}
              </Button>
              <Button variant="primary" onClick={applyMobileFilters}>
                {t('catalog.applyFilters')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
