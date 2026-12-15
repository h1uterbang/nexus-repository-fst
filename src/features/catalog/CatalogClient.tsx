'use client';

import React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  AnimateIcon,
  Check,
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
  SearchPlaceholderShimmer,
  Skeleton,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useToast,
} from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useResponsivePageSize } from '@/hooks/useResponsivePageSize';
import { useRubberBand } from '@/hooks/useRubberBand';
import { bookmarkService } from '@/features/bookmarks/bookmarkService';
import { catalogService } from '@/features/catalog/catalogService';
import { PublicationCard } from '@/features/documents/PublicationCard';
import { PublicationCardSkeleton } from '@/features/documents/PublicationCardSkeleton';
import { storageService } from '@/features/documents/storageService';
import { CATEGORIES, isMockUiEnabled, type SupportedLang } from '@/lib/constants';
import { subscribeMockState } from '@/lib/mock/store';
import { formatNumber } from '@/lib/format';
import {
  getMatchingCategories,
  getMatchingProgramCodes,
  matchesDocumentTokens,
  tokenizeSearchQuery,
} from '@/lib/search/searchQuery';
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
  const catParamRaw = searchParams?.get('category') ?? '';
  const progParamRaw = searchParams?.get('program') ?? '';
  const catList = React.useMemo(
    () =>
      Array.from(
        new Set(
          catParamRaw
            .split(',')
            .map((v) => v.trim())
            .filter((v): v is DocumentCategory => CATEGORIES.includes(v as DocumentCategory))
        )
      ),
    [catParamRaw]
  );
  const progList = React.useMemo(
    () =>
      Array.from(
        new Set(
          progParamRaw
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean)
        )
      ),
    [progParamRaw]
  );
  const catParam = catList.join(',');
  const progParam = progList.join(',');
  const yearParam = searchParams?.get('year') ?? '';
  const pageParam = Math.max(1, Number(searchParams?.get('page') ?? '1') || 1);
  const [currentPage, setCurrentPage] = React.useState(pageParam);

  React.useEffect(() => {
    setCurrentPage(pageParam);
  }, [pageParam]);

  const currentQueryKey = `${qParam}|${catParam}|${progParam}|${yearParam}|${currentPage}`;

  const [searchInput, setSearchInput] = React.useState(qParam);
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [draftCategories, setDraftCategories] = React.useState<DocumentCategory[]>(catList);
  const [draftPrograms, setDraftPrograms] = React.useState<string[]>(progList);
  const [draftYear, setDraftYear] = React.useState<string>(yearParam);
  const [programs, setPrograms] = React.useState<StudyProgram[]>(initialPrograms);
  const [items, setItems] = React.useState<DocumentRow[]>(initialItems);
  const [bookmarkedIds, setBookmarkedIds] = React.useState<Set<string>>(new Set());
  const [total, setTotal] = React.useState(initialTotal);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(initialError);
  const [suggestionsOpen, setSuggestionsOpen] = React.useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = React.useState(-1);
  const [remoteAutocompleteDocs, setRemoteAutocompleteDocs] = React.useState<DocumentRow[]>([]);

  const searchWrapperRef = React.useRef<HTMLDivElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const isInitialMountRef = React.useRef(true);
  const filterSwipeStartRef = React.useRef<{ y: number; time: number } | null>(null);
  const filterBodyRef = React.useRef<HTMLDivElement>(null);
  useRubberBand(filterBodyRef, 'y');

  React.useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  React.useEffect(() => {
    if (filterOpen) {
      setDraftCategories(catList);
      setDraftPrograms(progList);
      setDraftYear(yearParam);
    }
  }, [filterOpen, catList, progList, yearParam]);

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
    }, 120);
    return () => window.clearTimeout(timer);
  }, [searchInput, qParam, updateUrl]);

  const trimmedSearchInput = searchInput.trim();

  React.useEffect(() => {
    if (trimmedSearchInput.length < 2) {
      setRemoteAutocompleteDocs([]);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      catalogService
        .searchDocuments({ q: trimmedSearchInput, page: 1, pageSize: 5 })
        .then((res) => {
          if (!cancelled) setRemoteAutocompleteDocs(res.items.slice(0, 5));
        })
        .catch(() => {});
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [trimmedSearchInput]);

  React.useEffect(() => {
    setActiveSuggestionIdx(-1);
  }, [trimmedSearchInput, suggestionsOpen]);

  React.useEffect(() => {
    if (!suggestionsOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        searchWrapperRef.current &&
        !searchWrapperRef.current.contains(e.target as Node)
      ) {
        setSuggestionsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [suggestionsOpen]);

  const loadDocuments = React.useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const parsedYear = yearParam && /^\d{4}$/.test(yearParam) ? Number(yearParam) : null;

      const res = await catalogService.searchDocuments({
        q: qParam,
        category: catList,
        program: progList,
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
  }, [qParam, catList, progList, yearParam, currentPage, pageSize]);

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

  const displayedItems = React.useMemo(() => {
    const draftQ = searchInput.trim().toLowerCase();
    if (!draftQ || draftQ === qParam.trim().toLowerCase()) {
      return items;
    }
    return items.filter((doc) => matchesDocumentTokens(doc, draftQ, programs));
  }, [items, searchInput, qParam, programs]);

  React.useEffect(() => {
    if (!loading && total > 0 && currentPage > totalPages) {
      updateUrl({ page: totalPages });
    }
  }, [loading, total, currentPage, totalPages, updateUrl]);
  const activeFilterCount = catList.length + progList.length + (yearParam ? 1 : 0);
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

  const autocompleteDocMatches = React.useMemo(() => {
    if (trimmedSearchInput.length < 2) return [];
    const seen = new Set<string>();
    const combined: DocumentRow[] = [];
    for (const doc of [...remoteAutocompleteDocs, ...items]) {
      if (seen.has(doc.id)) continue;
      if (matchesDocumentTokens(doc, trimmedSearchInput, programs)) {
        seen.add(doc.id);
        combined.push(doc);
        if (combined.length >= 5) break;
      }
    }
    return combined;
  }, [trimmedSearchInput, remoteAutocompleteDocs, items, programs]);

  const quickFilterSuggestions = React.useMemo(() => {
    if (trimmedSearchInput.length < 2) return [];
    const tokens = tokenizeSearchQuery(trimmedSearchInput);
    const list: Array<{ kind: 'category' | 'program'; value: string; label: string }> = [];
    const seen = new Set<string>();

    for (const token of tokens) {
      for (const cat of getMatchingCategories(token)) {
        const key = `cat:${cat}`;
        if (!seen.has(key)) {
          seen.add(key);
          list.push({
            kind: 'category',
            value: cat,
            label: t('catalog.filterByType', { label: t(`category.${cat}`) }),
          });
        }
      }
      for (const code of getMatchingProgramCodes(token, programs)) {
        const key = `prog:${code}`;
        if (!seen.has(key) && programNameMap.has(code)) {
          seen.add(key);
          list.push({
            kind: 'program',
            value: code,
            label: t('catalog.filterByProgram', { label: getProgramName(code) }),
          });
        }
      }
    }
    return list.slice(0, 4);
  }, [trimmedSearchInput, programs, programNameMap, getProgramName, t]);

  const showAutocomplete =
    suggestionsOpen &&
    trimmedSearchInput.length >= 2 &&
    (autocompleteDocMatches.length > 0 || quickFilterSuggestions.length > 0);

  const toggleCategoryImmediate = React.useCallback(
    (code: DocumentCategory) => {
      const next = catList.includes(code)
        ? catList.filter((item) => item !== code)
        : [...catList, code];
      updateUrl({ category: next.join(','), page: 1 });
    },
    [catList, updateUrl]
  );

  const toggleProgramImmediate = React.useCallback(
    (code: string) => {
      const next = progList.includes(code)
        ? progList.filter((item) => item !== code)
        : [...progList, code];
      updateUrl({ program: next.join(','), page: 1 });
    },
    [progList, updateUrl]
  );

  const toggleDraftCategory = React.useCallback((code: DocumentCategory) => {
    setDraftCategories((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code]
    );
  }, []);

  const toggleDraftProgram = React.useCallback((code: string) => {
    setDraftPrograms((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code]
    );
  }, []);

  const resetAll = React.useCallback(() => {
    setSearchInput('');
    setDraftCategories([]);
    setDraftPrograms([]);
    setDraftYear('');
    setFilterOpen(false);
    startTransition(() => {
      router.replace(pathname);
    });
  }, [pathname, router]);

  const applyMobileFilters = React.useCallback(() => {
    updateUrl({
      category: draftCategories.join(','),
      program: draftPrograms.join(','),
      year: draftYear.trim(),
      page: 1,
    });
    setFilterOpen(false);
  }, [draftCategories, draftPrograms, draftYear, updateUrl]);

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
          <span className="dashboard-editorial-accent">{t('catalog.editorialAccent')}</span>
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
            <div className="catalog-filter-group-label" id="sidebar-cat-label">
              {t('catalog.categoryLabel')}
            </div>
            <div
              className="catalog-multiselect-list"
              role="group"
              aria-labelledby="sidebar-cat-label"
            >
              <button
                type="button"
                className={`catalog-multiselect-item${catList.length === 0 ? ' is-selected' : ''}`}
                aria-pressed={catList.length === 0}
                onClick={() => updateUrl({ category: '', page: 1 })}
              >
                <span className="catalog-multiselect-check" aria-hidden="true">
                  {catList.length === 0 && <Check size={12} />}
                </span>
                <span>{t('common.all')}</span>
              </button>
              {CATEGORIES.map((c) => {
                const selected = catList.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    className={`catalog-multiselect-item${selected ? ' is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => toggleCategoryImmediate(c)}
                  >
                    <span className="catalog-multiselect-check" aria-hidden="true">
                      {selected && <Check size={12} />}
                    </span>
                    <span>{t(`category.${c}`)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="catalog-sidebar-group">
            <div className="catalog-filter-group-label" id="sidebar-prog-label">
              {t('catalog.programLabel')}
            </div>
            <div
              className="catalog-multiselect-list"
              role="group"
              aria-labelledby="sidebar-prog-label"
            >
              <button
                type="button"
                className={`catalog-multiselect-item${progList.length === 0 ? ' is-selected' : ''}`}
                aria-pressed={progList.length === 0}
                onClick={() => updateUrl({ program: '', page: 1 })}
              >
                <span className="catalog-multiselect-check" aria-hidden="true">
                  {progList.length === 0 && <Check size={12} />}
                </span>
                <span>{t('common.all')}</span>
              </button>
              {programs.map((p) => {
                const selected = progList.includes(p.code);
                return (
                  <button
                    key={p.code}
                    type="button"
                    className={`catalog-multiselect-item${selected ? ' is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => toggleProgramImmediate(p.code)}
                  >
                    <span className="catalog-multiselect-check" aria-hidden="true">
                      {selected && <Check size={12} />}
                    </span>
                    <span>{lang === 'en' ? p.name_en : p.name_id}</span>
                  </button>
                );
              })}
            </div>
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
                    title={t('catalog.filterButton')}
                    onClick={() => setFilterOpen(true)}
                  >
                    <SlidersHorizontal size={16} aria-hidden="true" />
                    {activeFilterCount > 0 && (
                      <Badge variant="primary" className="catalog-filter-count-badge">
                        {activeFilterCount}
                      </Badge>
                    )}
                  </button>
                </AnimateIcon>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={6}>
                {t('catalog.filterButton')}
              </TooltipContent>
            </Tooltip>

            <div ref={searchWrapperRef} className="catalog-search-pill-wrap">
              <form
                className="catalog-search-pill"
                role="search"
                aria-label={t('catalog.searchLabel')}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (suggestionsOpen && activeSuggestionIdx >= 0) {
                    const docCount = autocompleteDocMatches.length;
                    if (activeSuggestionIdx < docCount) {
                      const doc = autocompleteDocMatches[activeSuggestionIdx];
                      setSuggestionsOpen(false);
                      startTransition(() => {
                        router.push(`/documents/${doc.id}`);
                      });
                      return;
                    }
                    const filterItem =
                      quickFilterSuggestions[activeSuggestionIdx - docCount];
                    if (filterItem) {
                      setSuggestionsOpen(false);
                      setSearchInput('');
                      if (filterItem.kind === 'category') {
                        updateUrl({ q: '', category: filterItem.value, page: 1 });
                      } else {
                        updateUrl({ q: '', program: filterItem.value, page: 1 });
                      }
                      return;
                    }
                  }
                  setSuggestionsOpen(false);
                  updateUrl({ q: searchInput.trim(), page: 1 });
                }}
              >
                <Search size={18} className="catalog-search-pill-icon" aria-hidden="true" />
                <label htmlFor="catalog-search-input" className="sr-only">
                  {t('catalog.searchLabel')}
                </label>
                <div className="search-input-shimmer-wrap">
                  <input
                    ref={searchInputRef}
                    id="catalog-search-input"
                    type="search"
                    enterKeyHint="search"
                    className="catalog-search-pill-input"
                    aria-label={t('catalog.searchPlaceholder')}
                    value={searchInput}
                    autoComplete="off"
                    aria-expanded={showAutocomplete}
                    aria-controls="catalog-autocomplete-listbox"
                    aria-autocomplete="list"
                    onFocus={() => {
                      if (trimmedSearchInput.length >= 2) setSuggestionsOpen(true);
                    }}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSearchInput(val);
                      setSuggestionsOpen(val.trim().length >= 2);
                    }}
                    onKeyDown={(e) => {
                      const totalOpts =
                        autocompleteDocMatches.length + quickFilterSuggestions.length;
                      if (!showAutocomplete || totalOpts === 0) {
                        if (e.key === 'Escape') setSuggestionsOpen(false);
                        return;
                      }
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setActiveSuggestionIdx((prev) => (prev + 1) % totalOpts);
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setActiveSuggestionIdx((prev) =>
                          prev <= 0 ? totalOpts - 1 : prev - 1
                        );
                      } else if (e.key === 'Escape') {
                        setSuggestionsOpen(false);
                      }
                    }}
                  />
                  <SearchPlaceholderShimmer
                    text={t('catalog.searchPlaceholder')}
                    visible={searchInput.length === 0}
                  />
                </div>
                {searchInput.length > 0 && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <AnimateIcon animateOnHover asChild>
                        <button
                          type="button"
                          className="catalog-search-clear-btn"
                          aria-label={t('home.clearSearchTooltip')}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setSearchInput('');
                            setSuggestionsOpen(false);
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

              {showAutocomplete && (
                <div
                  id="catalog-autocomplete-listbox"
                  role="listbox"
                  aria-label={t('catalog.suggestionsAria')}
                  className="catalog-autocomplete-popover"
                >
                  {autocompleteDocMatches.length > 0 && (
                    <>
                      <div className="catalog-autocomplete-group-label">
                        {t('catalog.suggestionsDocs')}
                      </div>
                      {autocompleteDocMatches.map((doc, idx) => (
                        <button
                          key={doc.id}
                          type="button"
                          role="option"
                          aria-selected={activeSuggestionIdx === idx}
                          className={`catalog-autocomplete-item${
                            activeSuggestionIdx === idx ? ' is-active' : ''
                          }`}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setSuggestionsOpen(false);
                            startTransition(() => {
                              router.push(`/documents/${doc.id}`);
                            });
                          }}
                        >
                          <span className="catalog-autocomplete-title">{doc.title}</span>
                          <span className="catalog-autocomplete-meta">
                            <Badge variant="primary">{t(`category.${doc.category}`)}</Badge>
                            {doc.year && <Badge>{doc.year}</Badge>}
                          </span>
                        </button>
                      ))}
                    </>
                  )}

                  {quickFilterSuggestions.length > 0 && (
                    <>
                      <div className="catalog-autocomplete-group-label">
                        {t('catalog.suggestionsFilters')}
                      </div>
                      {quickFilterSuggestions.map((item, fIdx) => {
                        const globalIdx = autocompleteDocMatches.length + fIdx;
                        return (
                          <button
                            key={`${item.kind}-${item.value}`}
                            type="button"
                            role="option"
                            aria-selected={activeSuggestionIdx === globalIdx}
                            className={`catalog-autocomplete-item${
                              activeSuggestionIdx === globalIdx ? ' is-active' : ''
                            }`}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              setSuggestionsOpen(false);
                              setSearchInput('');
                              if (item.kind === 'category') {
                                updateUrl({ q: '', category: item.value, page: 1 });
                              } else {
                                updateUrl({ q: '', program: item.value, page: 1 });
                              }
                            }}
                          >
                            <span className="catalog-autocomplete-title">{item.label}</span>
                          </button>
                        );
                      })}
                    </>
                  )}
                </div>
              )}
            </div>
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
              {catList.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className="filter-chip"
                  onClick={() => toggleCategoryImmediate(cat)}
                >
                  <span>{t(`category.${cat}`)}</span>
                  <X size={14} aria-hidden="true" />
                </button>
              ))}
              {progList.map((prog) => (
                <button
                  key={prog}
                  type="button"
                  className="filter-chip"
                  onClick={() => toggleProgramImmediate(prog)}
                >
                  <span>{getProgramName(prog)}</span>
                  <X size={14} aria-hidden="true" />
                </button>
              ))}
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
                  <PublicationCardSkeleton key={idx} />
                ))}
              </div>
            ) : error ? (
              <ErrorState
                title={t('auth.errors.unknown')}
                retryLabel={t('common.retry')}
                onRetry={loadDocuments}
              />
            ) : displayedItems.length === 0 ? (
              <EmptyState
                title={hasFilters ? t('catalog.noResultsTitle') : t('catalog.emptyTitle')}
                description={hasFilters ? t('catalog.noResultsDesc') : t('catalog.emptyDesc')}
                action={
                  hasFilters ? (
                    <div className="catalog-empty-actions">
                      <Button variant="secondary" onClick={resetAll}>
                        {t('common.resetFilters')}
                      </Button>
                      <div className="catalog-recovery-wrap">
                        <span className="catalog-recovery-label">
                          {t('catalog.trySuggestions')}
                        </span>
                        <div className="catalog-recovery-chips">
                          <button
                            type="button"
                            className="filter-chip"
                            onClick={() => {
                              setSearchInput('');
                              updateUrl({ q: '', category: 'Jurnal', program: '', year: '', page: 1 });
                            }}
                          >
                            {t('category.Jurnal')}
                          </button>
                          <button
                            type="button"
                            className="filter-chip"
                            onClick={() => {
                              setSearchInput('');
                              updateUrl({ q: '', category: 'Skripsi', program: '', year: '', page: 1 });
                            }}
                          >
                            {t('category.Skripsi')}
                          </button>
                          <button
                            type="button"
                            className="filter-chip"
                            onClick={() => {
                              setSearchInput('');
                              updateUrl({ q: '', category: '', program: 'TI', year: '', page: 1 });
                            }}
                          >
                            {getProgramName('TI')}
                          </button>
                          <button
                            type="button"
                            className="filter-chip"
                            onClick={() => {
                              setSearchInput('');
                              updateUrl({ q: '', category: '', program: 'SI', year: '', page: 1 });
                            }}
                          >
                            {getProgramName('SI')}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : undefined
                }
              />
            ) : (
              <div className="catalog-cards-stack">
                {displayedItems.map((doc) => (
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
      <div
        className="catalog-filter-sheet-backdrop"
        data-open={filterOpen ? 'true' : 'false'}
        role="dialog"
        aria-modal="true"
        aria-labelledby="catalog-mobile-filter-title"
        inert={!filterOpen}
        onClick={() => setFilterOpen(false)}
      >
        <div
          id="catalog-mobile-filter-sheet"
          className="catalog-filter-sheet"
          onClick={(e) => e.stopPropagation()}
          onTouchStart={(e) => {
            const touch = e.touches[0];
            if (!touch) return;
            const bodyScrollTop = filterBodyRef.current?.scrollTop ?? 0;
            if (bodyScrollTop <= 0) {
              filterSwipeStartRef.current = { y: touch.clientY, time: Date.now() };
            }
          }}
          onTouchEnd={(e) => {
            const start = filterSwipeStartRef.current;
            filterSwipeStartRef.current = null;
            if (!start) return;
            const touch = e.changedTouches[0];
            if (!touch) return;
            const dy = touch.clientY - start.y;
            const elapsed = Date.now() - start.time;
            if (dy > 56 && elapsed < 500) {
              setFilterOpen(false);
            }
          }}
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
                  tabIndex={filterOpen ? 0 : -1}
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

          <div ref={filterBodyRef} className="catalog-filter-sheet-body">
              <div className="catalog-filter-group">
                <div className="catalog-filter-group-label" id="mobile-cat-label">
                  <span>{t('catalog.categoryLabel')}</span>
                  {draftCategories.length > 0 && (
                    <Badge variant="primary">{draftCategories.length}</Badge>
                  )}
                </div>
                <div
                  className="catalog-multiselect-chips"
                  role="group"
                  aria-labelledby="mobile-cat-label"
                >
                  <button
                    type="button"
                    className={`catalog-multiselect-chip${draftCategories.length === 0 ? ' is-selected' : ''}`}
                    aria-pressed={draftCategories.length === 0}
                    onClick={() => setDraftCategories([])}
                  >
                    <span className="catalog-multiselect-check" aria-hidden="true">
                      {draftCategories.length === 0 && <Check size={12} />}
                    </span>
                    <span>{t('common.all')}</span>
                  </button>
                  {CATEGORIES.map((c) => {
                    const selected = draftCategories.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        className={`catalog-multiselect-chip${selected ? ' is-selected' : ''}`}
                        aria-pressed={selected}
                        onClick={() => toggleDraftCategory(c)}
                      >
                        <span className="catalog-multiselect-check" aria-hidden="true">
                          {selected && <Check size={12} />}
                        </span>
                        <span>{t(`category.${c}`)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="catalog-filter-group">
                <div className="catalog-filter-group-label" id="mobile-prog-label">
                  <span>{t('catalog.programLabel')}</span>
                  {draftPrograms.length > 0 && (
                    <Badge variant="primary">{draftPrograms.length}</Badge>
                  )}
                </div>
                <div
                  className="catalog-multiselect-chips"
                  role="group"
                  aria-labelledby="mobile-prog-label"
                >
                  <button
                    type="button"
                    className={`catalog-multiselect-chip${draftPrograms.length === 0 ? ' is-selected' : ''}`}
                    aria-pressed={draftPrograms.length === 0}
                    onClick={() => setDraftPrograms([])}
                  >
                    <span className="catalog-multiselect-check" aria-hidden="true">
                      {draftPrograms.length === 0 && <Check size={12} />}
                    </span>
                    <span>{t('common.all')}</span>
                  </button>
                  {programs.map((p) => {
                    const selected = draftPrograms.includes(p.code);
                    return (
                      <button
                        key={p.code}
                        type="button"
                        className={`catalog-multiselect-chip${selected ? ' is-selected' : ''}`}
                        aria-pressed={selected}
                        onClick={() => toggleDraftProgram(p.code)}
                      >
                        <span className="catalog-multiselect-check" aria-hidden="true">
                          {selected && <Check size={12} />}
                        </span>
                        <span>{lang === 'en' ? p.name_en : p.name_id}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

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
              <Button type="button" variant="ghost" onClick={resetAll}>
                {t('common.resetFilters')}
              </Button>
              <Button type="button" variant="primary" onClick={applyMobileFilters}>
                {t('catalog.applyFilters')}
              </Button>
            </div>
          </div>
        </div>
    </div>
  );
}
