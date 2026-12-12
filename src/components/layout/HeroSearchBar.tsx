'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  AnimateIcon,
  ArrowUpLeft,
  Search,
  SendHorizontal,
  TrendingUp,
  X,
} from '@/components/animate-ui/icons';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui';
import type { DocumentRow } from '@/types';

interface SearchSuggestion {
  label: string;
  query: string;
  href: string;
}

const POPULAR_SUGGESTIONS: SearchSuggestion[] = [
  {
    label: 'Teknik Informatika',
    query: 'Teknik Informatika',
    href: '/publikasi?program=TI',
  },
  {
    label: 'Sistem Informasi',
    query: 'Sistem Informasi',
    href: '/publikasi?program=SI',
  },
  {
    label: 'Machine Learning',
    query: 'Machine Learning',
    href: '/publikasi?q=Machine%20Learning',
  },
  {
    label: 'Skripsi 2025',
    query: 'Skripsi 2025',
    href: '/publikasi?category=Skripsi&year=2025',
  },
];

const EXTRA_SUGGESTIONS: SearchSuggestion[] = [
  { label: 'Matematika', query: 'Matematika', href: '/publikasi?program=MAT' },
  { label: 'Fisika', query: 'Fisika', href: '/publikasi?program=FIS' },
  { label: 'Kimia', query: 'Kimia', href: '/publikasi?program=KIM' },
  { label: 'Biologi', query: 'Biologi', href: '/publikasi?program=BIO' },
  {
    label: 'Teknik Pertambangan',
    query: 'Teknik Pertambangan',
    href: '/publikasi?program=TP',
  },
  { label: 'Agribisnis', query: 'Agribisnis', href: '/publikasi?program=AGR' },
  { label: 'Jurnal Ilmiah', query: 'Jurnal', href: '/publikasi?category=Jurnal' },
  { label: 'Penelitian', query: 'Penelitian', href: '/publikasi?category=Penelitian' },
  { label: 'Data Mining', query: 'Data Mining', href: '/publikasi?q=Data%20Mining' },
  {
    label: 'Internet of Things',
    query: 'Internet of Things',
    href: '/publikasi?q=Internet%20of%20Things',
  },
];

interface HeroSearchBarProps {
  variant?: 'header' | 'desktop' | 'mobile' | 'editorial';
  inputId: string;
  autoFocus?: boolean;
  onClose?: () => void;
  liveDocs?: DocumentRow[];
}

export function HeroSearchBar({
  variant = 'header',
  inputId,
  autoFocus = false,
  onClose,
  liveDocs = [],
}: HeroSearchBarProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const [, startTransition] = React.useTransition();
  const [query, setQuery] = React.useState('');
  const [debouncedQuery, setDebouncedQuery] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const [isMobileViewport, setIsMobileViewport] = React.useState(false);
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  React.useEffect(() => {
    if (!autoFocus) return;
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      setOpen(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [autoFocus]);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const trimmed = debouncedQuery.trim();
  const isFiltering = trimmed.length > 0;

  const suggestions = React.useMemo<SearchSuggestion[]>(() => {
    if (!isFiltering) return POPULAR_SUGGESTIONS;
    const needle = trimmed.toLowerCase();
    const docMatches: SearchSuggestion[] = liveDocs
      .filter(
        (doc) =>
          doc.title.toLowerCase().includes(needle) ||
          doc.authors.some((a) => a.toLowerCase().includes(needle))
      )
      .slice(0, 3)
      .map((doc) => ({
        label: doc.title,
        query: doc.title,
        href: `/documents/${doc.id}`,
      }));

    const pool = [...POPULAR_SUGGESTIONS, ...EXTRA_SUGGESTIONS];
    const matched = pool.filter((item) => item.label.toLowerCase().includes(needle));
    const combined = [...docMatches, ...matched];
    if (combined.length > 0) return combined.slice(0, 6);
    return [
      {
        label: trimmed,
        query: trimmed,
        href: `/publikasi?q=${encodeURIComponent(trimmed)}`,
      },
    ];
  }, [isFiltering, trimmed, liveDocs]);

  React.useEffect(() => {
    setActiveIndex(-1);
  }, [query, open]);

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        onClose?.();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const executeSearch = (targetHref?: string, nextQuery?: string) => {
    if (typeof nextQuery === 'string') {
      setQuery(nextQuery);
    }
    setOpen(false);
    const destination =
      targetHref || (trimmed ? `/publikasi?q=${encodeURIComponent(trimmed)}` : '/publikasi');
    startTransition(() => {
      router.push(destination);
    });
  };

  const handleCancelSearch = () => {
    setQuery('');
    setDebouncedQuery('');
    setOpen(false);
    setActiveIndex(-1);
    if (onClose) {
      inputRef.current?.blur();
      onClose();
    } else {
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (open && activeIndex >= 0 && suggestions[activeIndex]) {
      const selected = suggestions[activeIndex];
      executeSearch(selected.href, selected.query);
      return;
    }
    executeSearch();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) {
      if (e.key === 'ArrowDown') {
        setOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const isMobileMode =
    variant === 'mobile' ||
    ((variant === 'header' || variant === 'editorial') && isMobileViewport);
  const wrapperClass =
    variant === 'editorial'
      ? 'hero-search-wrapper hero-search-wrapper-editorial'
      : variant === 'mobile'
        ? 'hero-search-wrapper hero-search-wrapper-mobile'
        : 'hero-search-wrapper hero-search-wrapper-desktop';

  const formClass =
    variant === 'editorial'
      ? 'hero-editorial-search-form'
      : variant === 'mobile'
        ? 'hero-search-form'
        : 'hero-top-search-form';
  const iconClass =
    variant === 'editorial'
      ? 'hero-editorial-search-icon'
      : variant === 'mobile'
        ? 'hero-search-icon'
        : 'hero-top-search-icon';
  const inputClass =
    variant === 'editorial'
      ? 'hero-editorial-search-input'
      : variant === 'mobile'
        ? 'hero-search-input'
        : 'hero-top-search-input';
  const btnClass =
    variant === 'editorial'
      ? 'hero-editorial-search-btn'
      : variant === 'mobile'
        ? 'hero-search-btn'
        : 'hero-top-search-btn';
  const dropdownId = `${inputId}-recommendations`;

  return (
    <div ref={wrapperRef} className={wrapperClass}>
      <form
        className={formClass}
        role="search"
        aria-label={t('catalog.searchLabel')}
        onSubmit={handleSubmit}
      >
        <Search
          size={16}
          className={iconClass}
          aria-hidden="true"
        />
        <label htmlFor={inputId} className="sr-only">
          {t('catalog.searchLabel')}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          enterKeyHint="search"
          className={inputClass}
          placeholder={
            isMobileMode
              ? t('home.searchPlaceholderMobile')
              : t('home.searchPlaceholder')
          }
          value={query}
          autoComplete="off"
          aria-expanded={open}
          aria-controls={dropdownId}
          aria-autocomplete="list"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleInputKeyDown}
        />
        {(open || query.length > 0 || onClose) && (
          <Tooltip>
            <TooltipTrigger asChild>
              <AnimateIcon animateOnHover asChild>
                <button
                  type="button"
                  className="hero-search-clear-btn"
                  aria-label={t('home.clearSearchTooltip')}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleCancelSearch}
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
                className={btnClass}
                aria-label={t('home.searchButton')}
              >
                {variant === 'editorial' ? (
                  <SendHorizontal size={18} aria-hidden="true" />
                ) : variant === 'mobile' ? (
                  <Search size={18} aria-hidden="true" />
                ) : (
                  t('home.searchButton')
                )}
              </button>
            </AnimateIcon>
          </TooltipTrigger>
          <TooltipContent side="top" sideOffset={6}>
            {t('home.searchButton')}
          </TooltipContent>
        </Tooltip>
      </form>

      {open && (
        <div
          id={dropdownId}
          role="listbox"
          aria-label={
            isFiltering ? t('home.searchSuggestions') : t('home.popularSearches')
          }
          className="hero-search-popover"
        >
          <div className="hero-search-popover-header">
            {isFiltering ? t('home.searchSuggestions') : t('home.popularSearches')}
          </div>
          <div className="hero-search-popover-list">
            {suggestions.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={`${item.href}-${item.label}`}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  className={`hero-search-popover-item${isActive ? ' is-active' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => executeSearch(item.href, item.query)}
                >
                  <span className="hero-search-popover-item-left">
                    {isFiltering ? (
                      <Search
                        size={16}
                        className="hero-search-popover-icon"
                        aria-hidden="true"
                      />
                    ) : (
                      <TrendingUp
                        size={16}
                        className="hero-search-popover-icon"
                        aria-hidden="true"
                      />
                    )}
                    <span>{item.label}</span>
                  </span>
                  <ArrowUpLeft
                    size={16}
                    className="hero-search-popover-arrow"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
