'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Search, SlidersHorizontal, X } from 'lucide-react';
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
} from '@/components/ui';
import { useAuth } from '@/features/auth';
import { bookmarkService } from '@/features/bookmarks/bookmarkService';
import { catalogService } from '@/features/catalog/catalogService';
import { PublicationCard } from '@/features/documents/PublicationCard';
import { storageService } from '@/features/documents/storageService';
import { CATEGORIES, PAGE_SIZE, type SupportedLang } from '@/lib/constants';
import { formatNumber } from '@/lib/format';
import type { DocumentCategory, DocumentRow, StudyProgram } from '@/types';

function CatalogContent() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { session, user } = useAuth();
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const qParam = searchParams?.get('q') ?? '';
  const catParam = (searchParams?.get('category') ?? '') as DocumentCategory | '';
  const progParam = searchParams?.get('program') ?? '';
  const yearParam = searchParams?.get('year') ?? '';
  const pageParam = Math.max(1, Number(searchParams?.get('page') ?? '1') || 1);

  const [searchInput, setSearchInput] = React.useState(qParam);
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [programs, setPrograms] = React.useState<StudyProgram[]>([]);
  const [items, setItems] = React.useState<DocumentRow[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = React.useState<Set<string>>(new Set());
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  React.useEffect(() => {
    catalogService.listStudyPrograms().then(setPrograms).catch(() => {});
  }, []);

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
      router.replace(qs ? `/documents?${qs}` : '/documents');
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
        page: pageParam,
      });
      setItems(res.items);
      setTotal(res.total);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [qParam, catParam, progParam, yearParam, pageParam]);

  React.useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  const handleToggleBookmark = async (docId: string) => {
    if (!session || !user?.id) {
      const qs = searchParams?.toString();
      const currentPath = qs ? `/documents?${qs}` : '/documents';
      router.push(`/login?next=${encodeURIComponent(currentPath)}`);
      return;
    }
    const currently = bookmarkedIds.has(docId);
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (currently) next.delete(docId);
      else next.add(docId);
      return next;
    });
    try {
      await bookmarkService.toggle(user.id, docId, currently);
    } catch {
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (currently) next.add(docId);
        else next.delete(docId);
        return next;
      });
    }
  };

  const handleDownload = async (doc: DocumentRow) => {
    if (!session) {
      router.push(`/login?next=${encodeURIComponent(`/documents/${doc.id}`)}`);
      return;
    }
    const safeName = `${doc.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`;
    const url = await storageService.getDownloadUrl(doc.pdf_path, safeName);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeName;
    link.click();
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const activeFilterCount = [catParam, progParam, yearParam].filter(Boolean).length;
  const hasFilters = Boolean(qParam || activeFilterCount > 0);

  const getProgramName = (code: string | null) => {
    if (!code) return '-';
    const found = programs.find((p) => p.code === code);
    if (!found) return code;
    return lang === 'en' ? found.name_en : found.name_id;
  };

  const resetAll = () => {
    setSearchInput('');
    router.replace('/documents');
  };

  const handlePageChange = (nextPage: number) => {
    updateUrl({ page: nextPage });
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
            <input
              id="catalog-search-input"
              type="search"
              className="catalog-search-input"
              placeholder={t('catalog.searchPlaceholder')}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />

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

            <button
              type="submit"
              className="catalog-search-submit-btn"
              aria-label={t('home.searchButton')}
              title={t('home.searchButton')}
            >
              <Search size={18} aria-hidden="true" />
            </button>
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
              options={[
                { value: '', label: t('common.all') },
                ...CATEGORIES.map((c) => ({ value: c, label: t(`category.${c}`) })),
              ]}
            />

            <Select
              label={t('catalog.programLabel')}
              value={progParam}
              onChange={(e) => updateUrl({ program: e.target.value, page: 1 })}
              options={[
                { value: '', label: t('common.all') },
                ...programs.map((p) => ({
                  value: p.code,
                  label: lang === 'en' ? p.name_en : p.name_id,
                })),
              ]}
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

        {!loading && !error && (
          <div className="catalog-results-header" aria-live="polite">
            <span className="catalog-results-count">
              {t('common.resultsCount', {
                count: formatNumber(total, lang) as unknown as number,
              })}
            </span>
            {totalPages > 1 && (
              <span className="catalog-results-page">
                {t('common.pageOf', { page: pageParam, total: totalPages })}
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
          <>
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

            <Pagination
              page={pageParam}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default function DocumentsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="container">
          <Skeleton height="12rem" />
        </div>
      }
    >
      <CatalogContent />
    </React.Suspense>
  );
}
