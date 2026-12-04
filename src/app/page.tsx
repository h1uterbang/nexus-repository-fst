'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { ChevronRight, FileText, FolderOpen, GraduationCap, Search } from 'lucide-react';
import { Card, ErrorState, Skeleton } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { bookmarkService } from '@/features/bookmarks/bookmarkService';
import { catalogService } from '@/features/catalog/catalogService';
import { statsService } from '@/features/dashboard/statsService';
import { PublicationCard } from '@/features/documents/PublicationCard';
import { storageService } from '@/features/documents/storageService';
import { CATEGORIES, type SupportedLang } from '@/lib/constants';
import { formatNumber } from '@/lib/format';
import type { DocumentRow, DocumentStat, StudyProgram } from '@/types';

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { session, user } = useAuth();
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const [query, setQuery] = React.useState('');
  const [recentDocs, setRecentDocs] = React.useState<DocumentRow[]>([]);
  const [programs, setPrograms] = React.useState<StudyProgram[]>([]);
  const [stats, setStats] = React.useState<DocumentStat[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = React.useState<Set<string>>(new Set());
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

  const loadHomeData = React.useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [res, progs, st] = await Promise.all([
        catalogService.searchDocuments({ page: 1 }),
        catalogService.listStudyPrograms(),
        statsService.getStats(),
      ]);
      setRecentDocs(res.items.slice(0, 6));
      setPrograms(progs);
      setStats(st);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadHomeData();
  }, [loadHomeData]);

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

  const handleToggleBookmark = async (docId: string) => {
    if (!session || !user?.id) {
      router.push(`/login?next=${encodeURIComponent('/')}`);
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/documents?q=${encodeURIComponent(trimmed)}` : '/documents');
  };

  const handleQuickDownload = async (doc: DocumentRow) => {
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

  const totalPublished = stats.reduce((acc, row) => acc + row.total, 0);

  const getProgramName = (code: string | null) => {
    if (!code) return '-';
    const found = programs.find((p) => p.code === code);
    if (!found) return code;
    return lang === 'en' ? found.name_en : found.name_id;
  };

  return (
    <>
      <section className="hero-band">
        <div className="hero-grid-pattern" aria-hidden="true" />
        <div className="container hero-content">
          <h1 className="hero-title">
            <span className="hero-title-line">{t('home.headlineLead')}</span>{' '}
            <span className="hero-title-accent">{t('home.headlineAccent')}</span>
          </h1>

          <form
            className="hero-search-form"
            role="search"
            aria-label={t('catalog.searchLabel')}
            onSubmit={handleSearch}
          >
            <Search size={18} className="hero-search-icon" aria-hidden="true" />
            <label htmlFor="hero-search-input" className="sr-only">
              {t('catalog.searchLabel')}
            </label>
            <input
              id="hero-search-input"
              type="search"
              className="hero-search-input"
              placeholder={t('home.searchPlaceholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="hero-search-btn">
              {t('home.searchButton')}
            </button>
          </form>

          <div className="hero-quick-links">
            <span className="hero-quick-label">{t('home.trySearching')}</span>
            <Link href="/documents?program=TI" className="hero-quick-link">
              Teknik Informatika
            </Link>
            <span className="hero-quick-sep" aria-hidden="true">
              ·
            </span>
            <Link href="/documents?program=SI" className="hero-quick-link">
              Sistem Informasi
            </Link>
            <span className="hero-quick-sep" aria-hidden="true">
              ·
            </span>
            <Link href="/documents?q=Machine%20Learning" className="hero-quick-link">
              Machine Learning
            </Link>
            <span className="hero-quick-sep" aria-hidden="true">
              ·
            </span>
            <Link href="/documents?category=Skripsi&year=2025" className="hero-quick-link">
              Skripsi 2025
            </Link>
          </div>

          {!loading && (
            <div className="hero-stats-row">
              <Link href="/dashboard" className="hero-stat-link">
                <FileText size={15} aria-hidden="true" />
                <span>
                  {t('home.statsDocs', {
                    count: formatNumber(totalPublished, lang) as unknown as number,
                  })}
                </span>
              </Link>
              <span className="hero-stat-sep" aria-hidden="true">
                ·
              </span>
              <Link href="/dashboard" className="hero-stat-link">
                <FolderOpen size={15} aria-hidden="true" />
                <span>{t('home.statsCategories', { count: CATEGORIES.length })}</span>
              </Link>
              <span className="hero-stat-sep" aria-hidden="true">
                ·
              </span>
              <Link href="/dashboard" className="hero-stat-link">
                <GraduationCap size={15} aria-hidden="true" />
                <span>{t('home.statsPrograms', { count: programs.length })}</span>
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="container" style={{ marginTop: 'var(--spacing-section)' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 'var(--space-4)',
            flexWrap: 'wrap',
            marginBottom: 'var(--space-4)',
          }}
        >
          <h2 style={{ marginBottom: 0 }}>{t('home.recentTitle')}</h2>
          <Link href="/documents" className="section-link-all">
            <span>{t('home.viewAllDocs')}</span>
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="grid-cards">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <Skeleton height="1.5rem" width="80%" />
                <div style={{ marginTop: 'var(--space-3)' }}>
                  <Skeleton height="4rem" />
                </div>
              </Card>
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title={t('auth.errors.network')}
            retryLabel={t('common.retry')}
            onRetry={loadHomeData}
          />
        ) : (
          <div className="grid-cards">
            {recentDocs.map((doc) => (
              <PublicationCard
                key={doc.id}
                doc={doc}
                programLabel={getProgramName(doc.study_program)}
                isBookmarked={bookmarkedIds.has(doc.id)}
                onToggleBookmark={handleToggleBookmark}
                onDownload={handleQuickDownload}
                titleHeading="h3"
                abstractLines={2}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
