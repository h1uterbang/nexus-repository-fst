'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  RotatingText,
  RotatingTextContainer,
} from '@animate-ui/react/primitives/texts/rotating';
import {
  AnimateIcon,
  ChevronRight,
  FileText,
  Folder,
  GraduationCap,
} from '@/components/animate-ui/icons';
import { AcademicMarqueeStrip } from '@/components/home/AcademicMarqueeStrip';
import { HeroSearchBar } from '@/components/layout/HeroSearchBar';
import { Card, CountingNumber, ErrorState, Skeleton, useToast } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { bookmarkService } from '@/features/bookmarks/bookmarkService';
import { catalogService } from '@/features/catalog/catalogService';
import { statsService } from '@/features/dashboard/statsService';
import { PublicationCard } from '@/features/documents/PublicationCard';
import { storageService } from '@/features/documents/storageService';
import { CATEGORIES, type SupportedLang } from '@/lib/constants';
import { formatNumber } from '@/lib/format';
import type { DocumentRow, DocumentStat, StudyProgram } from '@/types';

export interface HomeClientProps {
  initialDocs: DocumentRow[];
  initialPrograms: StudyProgram[];
  initialStats: DocumentStat[];
  initialError?: boolean;
}

export function HomeClient({
  initialDocs,
  initialPrograms,
  initialStats,
  initialError = false,
}: HomeClientProps) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [, startTransition] = React.useTransition();
  const { session, user } = useAuth();
  const { showToast } = useToast();
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const phrases = React.useMemo(() => {
    const translated = t('home.headlinePhrases', { returnObjects: true });
    if (
      Array.isArray(translated) &&
      translated.length > 0 &&
      translated.every((item): item is string => typeof item === 'string')
    ) {
      return translated;
    }
    return lang === 'en'
      ? ['With Ease.', 'In Seconds.', 'For Your Research.']
      : ['Dengan Mudah.', 'Dalam Hitungan Detik.', 'Untuk Riset Anda.'];
  }, [t, lang]);

  const mobilePhrases = React.useMemo(() => {
    const translated = t('home.headlineMobilePhrases', { returnObjects: true });
    if (
      Array.isArray(translated) &&
      translated.length > 0 &&
      translated.every((item): item is string => typeof item === 'string')
    ) {
      return translated;
    }
    return lang === 'en'
      ? ['Your Research.', 'Your Studies.']
      : ['Riset Anda.', 'Studi Anda.'];
  }, [t, lang]);

  const [recentDocs, setRecentDocs] = React.useState<DocumentRow[]>(initialDocs);
  const [programs, setPrograms] = React.useState<StudyProgram[]>(initialPrograms);
  const [stats, setStats] = React.useState<DocumentStat[]>(initialStats);
  const [bookmarkedIds, setBookmarkedIds] = React.useState<Set<string>>(new Set());
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(initialError);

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
    if (initialError) {
      void loadHomeData();
    }
  }, [initialError, loadHomeData]);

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

  const handleToggleBookmark = React.useCallback(
    async (docId: string) => {
      if (!session || !user?.id) {
        startTransition(() => {
          router.push(`/login?next=${encodeURIComponent('/')}`);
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
    [session, user?.id, bookmarkedIds, router, showToast]
  );

  const totalPublished = React.useMemo(
    () => stats.reduce((acc, row) => acc + row.total, 0),
    [stats]
  );

  const handleQuickDownload = React.useCallback(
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

  return (
    <>
      <section className="hero-band">
        <div className="hero-arch-grid" aria-hidden="true" />

        <div className="hero-editorial-stack">
          <h1
            className={`hero-editorial-title ${
              lang === 'en' ? 'hero-editorial-title--en' : 'hero-editorial-title--id'
            }`}
          >
            <span className="hero-title-line">{t('home.headlineLead')}</span>
            <em className="hero-title-serif-accent hero-title-serif-accent--desktop">
              <RotatingTextContainer
                key={`desktop-${lang}`}
                text={phrases}
                align="center"
                duration={4800}
                delay={4800}
                y={-42}
                className="hero-title-serif-desktop"
              >
                <RotatingText className="hero-title-serif-rotating" />
              </RotatingTextContainer>
            </em>
            <span className="hero-title-mobile-line2">
              <span className="hero-title-mobile-prep">
                {t('home.headlineMobilePreposition')}
              </span>
              <em className="hero-title-serif-accent hero-title-serif-mobile">
                <RotatingTextContainer
                  key={`mobile-${lang}`}
                  text={mobilePhrases}
                  align="center"
                  duration={4800}
                  delay={4800}
                  y={-32}
                  className="hero-title-serif-mobile-container"
                >
                  <RotatingText className="hero-title-serif-rotating" />
                </RotatingTextContainer>
              </em>
            </span>
          </h1>

          <p className="hero-editorial-subtitle">{t('home.subtitle')}</p>

          <div className="hero-editorial-search-wrap">
            <HeroSearchBar
              variant="editorial"
              inputId="hero-search-input"
              liveDocs={recentDocs}
            />
          </div>

          <div className="hero-inline-metrics">
            <AnimateIcon animateOnHover asChild>
              <Link href="/metrik" className="hero-metric-item">
                <span className="hero-metric-top">
                  <FileText size={16} className="hero-metric-icon" aria-hidden="true" />
                  <span className="hero-metric-value">
                    {loading ? (
                      '—'
                    ) : (
                      <CountingNumber
                        value={totalPublished}
                        delay={0}
                        formatter={(n) => formatNumber(n, lang)}
                      />
                    )}
                  </span>
                </span>
                <span className="hero-metric-label hero-metric-label--desktop">
                  {t('home.statsLabelDocs')}
                </span>
                <span className="hero-metric-label hero-metric-label--mobile">
                  {t('home.statsLabelDocsShort')}
                </span>
              </Link>
            </AnimateIcon>

            <AnimateIcon animateOnHover asChild>
              <Link href="/metrik" prefetch={false} className="hero-metric-item">
                <span className="hero-metric-top">
                  <Folder size={16} className="hero-metric-icon" aria-hidden="true" />
                  <span className="hero-metric-value">
                    <CountingNumber value={CATEGORIES.length} delay={0.08} />
                  </span>
                </span>
                <span className="hero-metric-label hero-metric-label--desktop">
                  {t('home.statsLabelCategories')}
                </span>
                <span className="hero-metric-label hero-metric-label--mobile">
                  {t('home.statsLabelCategoriesShort')}
                </span>
              </Link>
            </AnimateIcon>

            <AnimateIcon animateOnHover asChild>
              <Link href="/metrik" prefetch={false} className="hero-metric-item">
                <span className="hero-metric-top">
                  <GraduationCap size={16} className="hero-metric-icon" aria-hidden="true" />
                  <span className="hero-metric-value">
                    {loading ? '—' : <CountingNumber value={programs.length} delay={0.16} />}
                  </span>
                </span>
                <span className="hero-metric-label hero-metric-label--desktop">
                  {t('home.statsLabelPrograms')}
                </span>
                <span className="hero-metric-label hero-metric-label--mobile">
                  {t('home.statsLabelProgramsShort')}
                </span>
              </Link>
            </AnimateIcon>
          </div>
        </div>

        <AcademicMarqueeStrip variant="hero-dark" />
      </section>

      <div className="home-lower-viewport">
        <AcademicMarqueeStrip variant="page-light" />

        <section className="home-recent-section">
          <div className="home-recent-inner">
            <div className="home-recent-header">
              <h2>{t('home.recentTitle')}</h2>
              <AnimateIcon animateOnHover asChild>
                <Link href="/publikasi" className="section-link-all">
                  <span>{t('home.viewAllDocs')}</span>
                  <ChevronRight size={16} aria-hidden="true" />
                </Link>
              </AnimateIcon>
            </div>

            {loading ? (
              <div className="home-recent-grid grid-cards">
                {Array.from({ length: 6 }).map((_, i) => (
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
              <>
                <div className="home-recent-grid grid-cards">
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
                <div className="home-recent-mobile-cta">
                  <AnimateIcon animateOnHover asChild>
                    <Link href="/publikasi" className="btn btn-outline home-recent-view-all-mobile">
                      <span>{t('home.viewAllDocs')}</span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </Link>
                  </AnimateIcon>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
