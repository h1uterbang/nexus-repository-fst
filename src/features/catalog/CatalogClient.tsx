'use client';

import React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { AnimateIcon, Search, SlidersHorizontal, X } from '@/components/animate-ui/icons';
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
  useToast,
} from '@/components/ui';
import { useAuth } from '@/features/auth';
import { bookmarkService } from '@/features/bookmarks/bookmarkService';
import { catalogService } from '@/features/catalog/catalogService';
import { PublicationCard } from '@/features/documents/PublicationCard';
import { storageService } from '@/features/documents/storageService';
import { CATEGORIES, PAGE_SIZE, type SupportedLang } from '@/lib/constants';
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
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [programs, setPrograms] = React.useState<StudyProgram[]>(initialPrograms);
  const [items, setItems] = React.useState<DocumentRow[]>(initialItems);
  const [bookmarkedIds, setBookmarkedIds] = React.useState<Set<string>>(new Set());
  const [total, setTotal] = React.useState(initialTotal);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(initialError);

  const scrollRef = React.useRef<HTMLDivElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const isInitialMountRef = React.useRef(true);

  React.useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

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
        router.replace(qs ? `/documents?${qs}` : '/documents');
      });
    },
    [router, searchParams]
  );

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchInput !== qParam) {
        updateUrl({ q: searchInput.trim(), page: 1 });
      }
    }, 300);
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
      });
      setItems(res.items);
      setTotal(res.total);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [qParam, catParam, progParam, yearParam, currentPage]);

  React.useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (!initialError && currentQueryKey === initialQueryKey) {
        return;
      }
    }
    void loadDocuments();
  }, [loadDocuments, initialError, currentQueryKey, initialQueryKey]);

  const handleToggleBookmark = React.useCallback(
    async (docId: string) => {
      if (!session || !user?.id) {
        const qs = searchParams?.toString();
        const currentPath = qs ? `/documents?${qs}` : '/documents';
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
    [session, user?.id, bookmarkedIds, searchParams, router, showToast]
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

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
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
    startTransition(() => {
      router.replace('/documents');
    });
  }, [router]);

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
      }
      scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [getPageHref]
  );

  return (
    <div className="container catalog-page-shell">
      {/* Bagian Atas Diam (Search Bar, Filter, Jumlah Hasil) */}
      <div className="catalog-fixed-top">
        <h1 className="sr-only">{t('pages.catalogTitle')}</h1>

        <div className="catalog-topbar">
          <form
            className="catalog-search-row"
            role="search"
            aria-label={t('catalog.searchLabel')}
            onSubmit={(e) => {
              e.preventDefault();
              updateUrl({ q: searchInput.trim(), page: 1 });
            }}
          >
            <label htmlFor="catalog-search-input" className="sr-only">
              {t('catalog.searchLabel')}
            </label>
            <div className="catalog-search-input-wrap">
              <input
                ref={searchInputRef}
                id="catalog-search-input"
                type="search"
                className="catalog-search-input"
                placeholder={t('catalog.searchPlaceholder')}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              {searchInput.length > 0 && (
                <AnimateIcon animateOnHover asChild>
                  <button
                    type="button"
                    className="catalog-search-clear-btn"
                    aria-label={t('catalog.clearSearch')}
                    title={t('catalog.clearSearch')}
                    onClick={() => {
                      setSearchInput('');
                      updateUrl({ q: '', page: 1 });
                      searchInputRef.current?.focus();
                    }}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </AnimateIcon>
              )}
            </div>

            <AnimateIcon animateOnHover asChild>
              <button
                type="button"
                className="catalog-filter-icon-btn"
                aria-expanded={filterOpen}
                aria-label={t('catalog.filterButton')}
                title={t('catalog.filterButton')}
                onClick={() => setFilterOpen((prev) => !prev)}
              >
                <SlidersHorizontal size={18} aria-hidden="true" />
                {activeFilterCount > 0 && <Badge variant="primary">{activeFilterCount}</Badge>}
              </button>
            </AnimateIcon>

            <AnimateIcon animateOnHover asChild>
              <button
                type="submit"
                className="catalog-search-submit-btn"
                aria-label={t('home.searchButton')}
                title={t('home.searchButton')}
              >
                <Search size={18} aria-hidden="true" />
              </button>
            </AnimateIcon>
          </form>

          <div
            className="catalog-filter-panel"
            data-open={filterOpen ? 'true' : 'false'}
            aria-label={t('catalog.categoryLabel')}
          >
            <Select
              label={t('catalog.categoryLabel')}
              value={catParam}
              onChange={(e) => updateUrl({ category: e.target.value, page: 1 })}
              options={categoryOptions}
            />

            <Select
              label={t('catalog.programLabel')}
              value={progParam}
              onChange={(e) => updateUrl({ program: e.target.value, page: 1 })}
              options={programOptions}
            />

            <Input
              label={t('catalog.yearLabel')}
              type="number"
              min={1900}
              max={2100}
              placeholder={t('catalog.yearPlaceholder')}
              value={yearParam}
              onChange={(e) => updateUrl({ year: e.target.value, page: 1 })}
            />

            {hasFilters && (
              <div className="field">
                <Button variant="secondary" onClick={resetAll}>
                  {t('common.resetFilters')}
                </Button>
              </div>
            )}
          </div>
        </div>

        {hasFilters && (
          <div className="filter-chips" style={{ marginBottom: 'var(--space-2)' }}>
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
                {t('common.pageOf', { page: currentPage, total: totalPages })}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Area Scroll Terisolasi: Hanya Daftar Publikasi & Pagination */}
      <div ref={scrollRef} className="catalog-scroll-list">
        {loading ? (
          <div style={{ display: 'grid', gap: 'var(--space-4)' }} aria-busy="true">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Card key={idx}>
                <Skeleton height="1.5rem" width="75%" />
                <div style={{ marginTop: 'var(--space-3)' }}>
                  <Skeleton height="1rem" width="45%" />
                </div>
                <div style={{ marginTop: 'var(--space-3)' }}>
                  <Skeleton height="3rem" width="100%" />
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
          <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
            {items.map((doc) => (
              <PublicationCard
                key={doc.id}
                doc={doc}
                programLabel={getProgramName(doc.study_program)}
                isBookmarked={bookmarkedIds.has(doc.id)}
                onToggleBookmark={handleToggleBookmark}
                onDownload={handleDownload}
                titleHeading="h2"
                abstractLines={3}
              />
            ))}
          </div>
        )}

        {!error && totalPages > 1 && (
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            getPageHref={getPageHref}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </div>
  );
}
