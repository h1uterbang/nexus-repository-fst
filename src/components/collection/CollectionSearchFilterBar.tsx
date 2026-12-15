'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { SlidersHorizontal } from 'lucide-react';
import { Search, SendHorizontal, X } from '@/components/animate-ui/icons';
import { SearchPlaceholderShimmer } from '@/components/ui';
import { CATEGORIES, type SupportedLang } from '@/lib/constants';
import type { DocumentCategory, StudyProgram } from '@/types';

export interface CollectionSearchFilterBarProps {
  inputId: string;
  searchLabel: string;
  searchPlaceholder: string;
  clearSearchLabel: string;
  searchQuery: string;
  onSearchChange: (nextQuery: string) => void;
  selectedCategory: DocumentCategory | '';
  onCategoryChange: (nextCategory: DocumentCategory | '') => void;
  selectedProgram: string;
  onProgramChange: (nextProgram: string) => void;
  programs: readonly StudyProgram[];
  lang: SupportedLang;
}

export function CollectionSearchFilterBar({
  inputId,
  searchLabel,
  searchPlaceholder,
  clearSearchLabel,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedProgram,
  onProgramChange,
  programs,
  lang,
}: CollectionSearchFilterBarProps) {
  const { t } = useTranslation();
  const [filterOpen, setFilterOpen] = React.useState(false);
  const groupRef = React.useRef<HTMLDivElement>(null);

  const activeFilterCount = (selectedCategory ? 1 : 0) + (selectedProgram ? 1 : 0);

  React.useEffect(() => {
    if (!filterOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (groupRef.current && !groupRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFilterOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [filterOpen]);

  return (
    <div ref={groupRef} className="collection-search-filter-group">
      <button
        type="button"
        className="collection-filter-btn"
        aria-label={t('catalog.filterButton')}
        aria-expanded={filterOpen}
        aria-haspopup="true"
        onClick={() => setFilterOpen((prev) => !prev)}
      >
        <SlidersHorizontal size={17} strokeWidth={2} aria-hidden="true" />
        {activeFilterCount > 0 && (
          <span className="collection-filter-badge">{activeFilterCount}</span>
        )}
      </button>

      <form
        className="collection-search-box"
        role="search"
        aria-label={searchLabel}
        onSubmit={(e) => e.preventDefault()}
      >
        <Search size={16} className="collection-search-icon" aria-hidden="true" />
        <label htmlFor={inputId} className="sr-only">
          {searchLabel}
        </label>
        <div className="search-input-shimmer-wrap">
          <input
            id={inputId}
            type="search"
            enterKeyHint="search"
            className="collection-search-input"
            aria-label={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <SearchPlaceholderShimmer
            text={searchPlaceholder}
            visible={searchQuery.length === 0}
          />
        </div>
        {searchQuery.length > 0 && (
          <button
            type="button"
            className="collection-search-clear"
            aria-label={clearSearchLabel}
            onClick={() => onSearchChange('')}
          >
            <X size={15} aria-hidden="true" />
          </button>
        )}
        <button
          type="submit"
          className="collection-search-submit"
          aria-label={t('home.searchButton')}
        >
          <SendHorizontal size={15} aria-hidden="true" />
        </button>
      </form>

      {filterOpen && (
        <div
          className="collection-filter-popover"
          role="region"
          aria-label={t('catalog.filtersHeading')}
        >
          <div className="collection-filter-popover-header">
            <h3 className="collection-filter-popover-title">
              {t('catalog.filtersHeading')}
            </h3>
            {activeFilterCount > 0 && (
              <button
                type="button"
                className="collection-filter-reset-btn"
                onClick={() => {
                  onCategoryChange('');
                  onProgramChange('');
                }}
              >
                {t('common.reset')}
              </button>
            )}
          </div>

          <div className="collection-filter-group">
            <span className="collection-filter-group-label">
              {t('catalog.categoryLabel')}
            </span>
            <div className="collection-filter-chips">
              <button
                type="button"
                className={`collection-filter-chip${
                  selectedCategory === '' ? ' is-selected' : ''
                }`}
                aria-pressed={selectedCategory === ''}
                onClick={() => onCategoryChange('')}
              >
                {t('common.all')}
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`collection-filter-chip${
                    selectedCategory === cat ? ' is-selected' : ''
                  }`}
                  aria-pressed={selectedCategory === cat}
                  onClick={() =>
                    onCategoryChange(selectedCategory === cat ? '' : cat)
                  }
                >
                  {t(`category.${cat}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="collection-filter-group">
            <span className="collection-filter-group-label">
              {t('catalog.programLabel')}
            </span>
            <div className="collection-filter-chips">
              <button
                type="button"
                className={`collection-filter-chip${
                  selectedProgram === '' ? ' is-selected' : ''
                }`}
                aria-pressed={selectedProgram === ''}
                onClick={() => onProgramChange('')}
              >
                {t('common.all')}
              </button>
              {programs.map((prog) => {
                const label = lang === 'en' ? prog.name_en : prog.name_id;
                const isSelected = selectedProgram === prog.code;
                return (
                  <button
                    key={prog.code}
                    type="button"
                    className={`collection-filter-chip${
                      isSelected ? ' is-selected' : ''
                    }`}
                    aria-pressed={isSelected}
                    onClick={() =>
                      onProgramChange(isSelected ? '' : prog.code)
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
