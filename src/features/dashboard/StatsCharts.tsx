'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'motion/react';
import { Card, CountingNumber } from '@/components/ui';
import { useRubberBand } from '@/hooks/useRubberBand';
import { useSlidingTabIndicator } from '@/hooks/useSlidingTabIndicator';
import { CATEGORIES, type SupportedLang } from '@/lib/constants';
import { formatNumber } from '@/lib/format';
import type { DocumentCategory, DocumentStat, StudyProgram } from '@/types';

export interface StatsChartsProps {
  stats: DocumentStat[];
  programs: StudyProgram[];
  emptySlot?: React.ReactNode;
}

const HOVER_ACCENT = '#D99B26';

/**
 * Curated 7-step dark-to-light single-hue UIN Text Blue (#2B6097) ramp:
 * Step 1 (Smallest) = #123254 -> Step 7 (Largest) = #A5C4E3
 */
const BLUE_RAMP = [
  { fill: '#123254', text: '#FFFFFF' },
  { fill: '#1D4670', text: '#FFFFFF' },
  { fill: '#2B6097', text: '#FFFFFF' },
  { fill: '#3B72AA', text: '#FFFFFF' },
  { fill: '#5287BC', text: '#FFFFFF' },
  { fill: '#7BA6D1', text: '#0F172A' },
  { fill: '#A5C4E3', text: '#0F172A' },
] as const;

const CATEGORY_RAMP_INDICES = [0, 1, 2, 3, 4] as const;

function getBlueStep(index: number, totalItems: number) {
  if (totalItems <= 1) return BLUE_RAMP[0];
  if (totalItems === BLUE_RAMP.length) return BLUE_RAMP[index] ?? BLUE_RAMP[BLUE_RAMP.length - 1];
  const mapped = Math.round((index / (totalItems - 1)) * (BLUE_RAMP.length - 1));
  return BLUE_RAMP[Math.min(BLUE_RAMP.length - 1, Math.max(0, mapped))];
}

function formatPercent(count: number, total: number): string {
  if (total <= 0) return '0.0%';
  return `${((count / total) * 100).toFixed(1)}%`;
}

function splitProgramLabel(label: string): [string, string | null] {
  const words = label.trim().split(/\s+/);
  if (words.length <= 1) return [label, null];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

export function StatsCharts({ stats, programs, emptySlot }: StatsChartsProps) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [, startTransition] = React.useTransition();
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const [activeCategory, setActiveCategory] = React.useState<DocumentCategory | null>(null);
  const [hoveredProgramCode, setHoveredProgramCode] = React.useState<string | null>(null);
  const [hoveredProgram, setHoveredProgram] = React.useState<string | null>(null);
  const [hoveredSegmentKey, setHoveredSegmentKey] = React.useState<string | null>(null);
  const [hoveredSegment, setHoveredSegment] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<'all' | 'category' | 'program' | 'stacked'>('all');
  const [isTouchOrMobile, setIsTouchOrMobile] = React.useState(false);
  const tabsRef = React.useRef<HTMLDivElement>(null);
  const tabIndicatorStyle = useSlidingTabIndicator(tabsRef, activeTab);
  useRubberBand(tabsRef, 'x');

  const clearAllSelections = React.useCallback(() => {
    setActiveCategory(null);
    setHoveredProgramCode(null);
    setHoveredProgram(null);
    setHoveredSegmentKey(null);
    setHoveredSegment(null);
  }, []);

  const hasSelection =
    activeCategory !== null || hoveredProgramCode !== null || hoveredSegmentKey !== null;

  React.useEffect(() => {
    if (!hasSelection) return;
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[data-chart-interactive="true"]')) return;
      clearAllSelections();
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') clearAllSelections();
    };
    document.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [hasSelection, clearAllSelections]);

  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 768px), (hover: none)');
    const sync = () => setIsTouchOrMobile(mq.matches);
    sync();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  const buildCatalogHref = (params: { category?: DocumentCategory; program?: string }) => {
    const sp = new URLSearchParams();
    if (params.program) sp.set('program', params.program);
    if (params.category) sp.set('category', params.category);
    const qs = sp.toString();
    return qs ? `/documents?${qs}` : '/documents';
  };

  const totalDocuments = React.useMemo(
    () => stats.reduce((acc, row) => acc + row.total, 0),
    [stats]
  );

  const byCategory = React.useMemo(() => {
    const sorted = CATEGORIES.map((cat) => ({
      code: cat,
      label: t(`category.${cat}`),
      total: stats.filter((s) => s.category === cat).reduce((acc, s) => acc + s.total, 0),
    })).sort((a, b) => a.total - b.total || a.code.localeCompare(b.code));

    return sorted.map((item, idx) => {
      const ramp = BLUE_RAMP[CATEGORY_RAMP_INDICES[idx] ?? idx] ?? BLUE_RAMP[0];
      return {
        ...item,
        color: ramp.fill,
        textColor: ramp.text,
      };
    });
  }, [stats, t]);

  const byProgram = React.useMemo(() => {
    const sorted = programs
      .map((prog) => {
        const programStats = stats.filter((s) => s.study_program === prog.code);
        const total = programStats.reduce((acc, s) => acc + s.total, 0);
        const segments = byCategory
          .map((cat) => ({
            category: cat.code,
            label: cat.label,
            color: cat.color,
            textColor: cat.textColor,
            total: programStats
              .filter((s) => s.category === cat.code)
              .reduce((acc, s) => acc + s.total, 0),
          }))
          .filter((seg) => seg.total > 0);

        return {
          code: prog.code,
          sortOrder: prog.sort_order ?? 99,
          label: lang === 'en' ? prog.name_en : prog.name_id,
          total,
          segments,
        };
      })
      .sort((a, b) => a.total - b.total || b.sortOrder - a.sortOrder);

    return sorted.map((row, idx) => {
      const ramp = getBlueStep(idx, sorted.length);
      return {
        ...row,
        color: ramp.fill,
        textColor: ramp.text,
      };
    });
  }, [programs, stats, lang, byCategory]);

  const maxProgramTotal = React.useMemo(
    () => Math.max(1, ...byProgram.map((p) => p.total)),
    [byProgram]
  );

  const donutSize = 204;
  const donutCenter = donutSize / 2;
  const radius = 68;
  const labelRadius = 68;
  const circumference = 2 * Math.PI * radius;
  let cumulativeFraction = 0;

  const focusedCategory = activeCategory
    ? byCategory.find((c) => c.code === activeCategory) ?? null
    : null;
  const topCategory =
    byCategory.length > 0 && byCategory[byCategory.length - 1].total > 0
      ? byCategory[byCategory.length - 1]
      : null;

  const vWidth = Math.max(580, byProgram.length * 98);
  const vHeight = 252;
  const padLeft = 30;
  const padRight = 18;
  const padTop = 26;
  const padBottom = 68;
  const plotW = vWidth - padLeft - padRight;
  const plotH = vHeight - padTop - padBottom;
  const yTicks = [0, Math.ceil(maxProgramTotal / 2), maxProgramTotal];

  if (totalDocuments === 0 && emptySlot) {
    return <>{emptySlot}</>;
  }

  return (
    <div className="dashboard-stack">
      {/* Navigasi Cepat Diagram */}
      <div
        ref={tabsRef}
        className="chart-tabs-bar"
        role="tablist"
        aria-label={t('pages.dashboardTitle')}
      >
        {(
          [
            { id: 'all', label: t('dashboard.tabAll'), shortLabel: t('dashboard.tabAll') },
            {
              id: 'category',
              label: t('dashboard.tabCategory'),
              shortLabel: t('dashboard.tabCategory'),
            },
            {
              id: 'program',
              label: t('dashboard.tabProgram'),
              shortLabel: t('dashboard.tabProgramShort'),
            },
            {
              id: 'stacked',
              label: t('dashboard.tabStacked'),
              shortLabel: t('dashboard.tabStacked'),
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className="chart-tab-pill"
            onClick={() => {
              setActiveTab(tab.id);
              clearAllSelections();
            }}
          >
            <span className="chart-tab-label-desktop">{tab.label}</span>
            <span className="chart-tab-label-mobile">{tab.shortLabel}</span>
          </button>
        ))}
        <span className="tab-sliding-indicator" style={tabIndicatorStyle} aria-hidden="true" />
      </div>

      {/* Baris Pertama Diagram: Donut Chart (Kiri) + Vertical Bar Chart (Kanan) */}
      {(activeTab === 'all' || activeTab === 'category' || activeTab === 'program') && (
        <div className={`dashboard-grid${activeTab !== 'all' ? ' dashboard-grid-single' : ''}`}>
          {(activeTab === 'all' || activeTab === 'category') && (
            <Card className="chart-card">
              <div className="chart-card-header">
                <h2>{t('dashboard.byCategoryTitle')}</h2>
                {focusedCategory && (
                  <span className="chart-floating-tooltip" role="status">
                    {focusedCategory.label}: {formatNumber(focusedCategory.total, lang)} (
                    {formatPercent(focusedCategory.total, totalDocuments)})
                  </span>
                )}
              </div>
              <div className="chart-body-center">
                <div className="donut-layout">
                  <svg
                    width={donutSize}
                    height={donutSize}
                    viewBox={`0 0 ${donutSize} ${donutSize}`}
                    role="img"
                    aria-label={t('dashboard.byCategoryTitle')}
                    style={{ flexShrink: 0, maxWidth: '100%', height: 'auto' }}
                  >
                    <circle
                      cx={donutCenter}
                      cy={donutCenter}
                      r={radius}
                      fill="none"
                      stroke="var(--color-muted)"
                      strokeWidth="26"
                    />
                    {byCategory.map((item, idx) => {
                      const fraction = totalDocuments > 0 ? item.total / totalDocuments : 0;
                      const dash = Math.max(0, fraction * circumference - 3);
                      const offset = -(cumulativeFraction * circumference);
                      const midAngle = (cumulativeFraction + fraction / 2) * 2 * Math.PI - Math.PI / 2;
                      cumulativeFraction += fraction;

                      if (item.total <= 0) return null;

                      const pct = formatPercent(item.total, totalDocuments);
                      const pctShort = `${Math.round(fraction * 100)}%`;
                      const labelX = donutCenter + labelRadius * Math.cos(midAngle);
                      const labelY = donutCenter + labelRadius * Math.sin(midAngle);
                      const isFocused = activeCategory === item.code;
                      const isDimmed = activeCategory !== null && !isFocused;
                      const tooltipText = `${item.label}: ${formatNumber(item.total, lang)} ${t('dashboard.documentsUnit')} (${pct})`;

                      const categoryHref = buildCatalogHref({ category: item.code });

                      return (
                        <g
                          key={item.code}
                          role="link"
                          data-chart-interactive="true"
                          tabIndex={0}
                          aria-label={tooltipText}
                          style={{
                            cursor: 'pointer',
                            opacity: isDimmed ? 0.45 : 1,
                            transform: isFocused ? 'scale(1.025)' : 'scale(1)',
                            transformOrigin: `${donutCenter}px ${donutCenter}px`,
                            filter: isFocused ? `drop-shadow(0 0 6px ${HOVER_ACCENT})` : undefined,
                            transition:
                              'opacity var(--duration-fast) var(--ease-out), transform var(--duration-fast) var(--ease-out)',
                          }}
                          onMouseEnter={() => setActiveCategory(item.code)}
                          onMouseLeave={() => setActiveCategory(null)}
                          onClick={() => {
                            if (isTouchOrMobile) {
                              setActiveCategory((prev) => (prev === item.code ? null : item.code));
                              return;
                            }
                            startTransition(() => router.push(categoryHref));
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              if (isTouchOrMobile) {
                                setActiveCategory((prev) => (prev === item.code ? null : item.code));
                                return;
                              }
                              startTransition(() => router.push(categoryHref));
                            }
                          }}
                        >
                          <title>{tooltipText}</title>
                          <motion.circle
                            cx={donutCenter}
                            cy={donutCenter}
                            r={radius}
                            fill="none"
                            stroke={item.color}
                            strokeWidth="26"
                            initial={
                              prefersReducedMotion
                                ? { strokeDasharray: `${dash} ${circumference}` }
                                : { strokeDasharray: `0 ${circumference}` }
                            }
                            animate={{ strokeDasharray: `${dash} ${circumference}` }}
                            transition={{
                              duration: prefersReducedMotion ? 0 : 0.85,
                              delay: prefersReducedMotion ? 0 : idx * 0.08,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            strokeDashoffset={offset}
                            transform={`rotate(-90 ${donutCenter} ${donutCenter})`}
                          />
                          {fraction >= 0.08 && (
                            <motion.text
                              x={labelX}
                              y={labelY + 4}
                              textAnchor="middle"
                              fill={item.textColor}
                              fontSize="11"
                              fontWeight="700"
                              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{
                                duration: prefersReducedMotion ? 0 : 0.35,
                                delay: prefersReducedMotion ? 0 : 0.35 + idx * 0.08,
                              }}
                              style={{ pointerEvents: 'none', fontVariantNumeric: 'tabular-nums' }}
                            >
                              {pctShort}
                            </motion.text>
                          )}
                        </g>
                      );
                    })}
                    <text
                      x={donutCenter}
                      y={donutCenter - 4}
                      textAnchor="middle"
                      fill="var(--color-foreground)"
                      fontSize="24"
                      fontWeight="700"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {focusedCategory ? (
                        formatNumber(focusedCategory.total, lang)
                      ) : (
                        <CountingNumber
                          svg
                          value={totalDocuments}
                          formatter={(n) => formatNumber(n, lang)}
                        />
                      )}
                    </text>
                    <text
                      x={donutCenter}
                      y={donutCenter + 14}
                      textAnchor="middle"
                      fill="var(--color-muted-foreground)"
                      fontSize="11"
                    >
                      {focusedCategory
                        ? `${focusedCategory.label} (${formatPercent(focusedCategory.total, totalDocuments)})`
                        : t('dashboard.documentsUnit')}
                    </text>
                  </svg>

                  <div className="donut-legend">
                    {byCategory.map((item, idx) => {
                      const barW = totalDocuments > 0 ? Math.round((item.total / totalDocuments) * 100) : 0;
                      const categoryHref = buildCatalogHref({ category: item.code });
                      const isFocused = activeCategory === item.code;
                      const isDimmed = activeCategory !== null && !isFocused;
                      const rowContent = (
                        <>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                            <span
                              className="donut-swatch"
                              style={{ backgroundColor: item.color }}
                              aria-hidden="true"
                            />
                            <span className="bar-chart-label">{item.label}</span>
                          </div>

                          <div className="donut-mini-track" aria-hidden="true">
                            <motion.div
                              className="donut-mini-fill"
                              initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{
                                duration: prefersReducedMotion ? 0 : 0.7,
                                delay: prefersReducedMotion ? 0 : idx * 0.06,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              style={{
                                width: `${barW}%`,
                                backgroundColor: item.color,
                                transformOrigin: 'left',
                              }}
                            />
                          </div>

                          <span className="bar-chart-value">
                            <CountingNumber
                              value={item.total}
                              delay={idx * 0.06}
                              formatter={(n) => formatNumber(n, lang)}
                            />
                          </span>
                        </>
                      );

                      if (isTouchOrMobile) {
                        return (
                          <button
                            key={item.code}
                            type="button"
                            data-chart-interactive="true"
                            className="donut-legend-row"
                            aria-pressed={isFocused}
                            style={{
                              width: '100%',
                              border: 0,
                              background: 'transparent',
                              padding: 0,
                              textAlign: 'left',
                              cursor: 'pointer',
                              opacity: isDimmed ? 0.45 : 1,
                              transition: 'opacity var(--duration-fast) var(--ease-out)',
                            }}
                            onClick={() =>
                              setActiveCategory((prev) => (prev === item.code ? null : item.code))
                            }
                          >
                            {rowContent}
                          </button>
                        );
                      }

                      return (
                        <Link
                          key={item.code}
                          href={categoryHref}
                          className="donut-legend-row"
                          style={{
                            opacity: isDimmed ? 0.45 : 1,
                            transition: 'opacity var(--duration-fast) var(--ease-out)',
                          }}
                          onMouseEnter={() => setActiveCategory(item.code)}
                          onMouseLeave={() => setActiveCategory(null)}
                        >
                          {rowContent}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
              {topCategory && (
                <div className="donut-summary-footer">
                  <span>
                    {t('dashboard.dominantCategory')}:{' '}
                    <strong style={{ color: 'var(--color-foreground)' }}>
                      {topCategory.label} ({formatPercent(topCategory.total, totalDocuments)})
                    </strong>
                  </span>
                  <span>
                    {formatNumber(totalDocuments, lang)} {t('dashboard.documentsUnit')}
                  </span>
                </div>
              )}
            </Card>
          )}

          {(activeTab === 'all' || activeTab === 'program') && (
            <Card className="chart-card">
              <div>
                <div className="chart-card-header">
                  <h2>{t('dashboard.byProgramTitle')}</h2>
                  {hoveredProgram && (
                    <span className="chart-floating-tooltip" role="status">
                      {hoveredProgram}
                    </span>
                  )}
                </div>
                <div className="chart-scroll-x prodi-chart-desktop">
                  <svg
                    viewBox={`0 0 ${vWidth} ${vHeight}`}
                    style={{ width: '100%', maxWidth: '100%', minWidth: 0, height: 'auto', display: 'block' }}
                    role="img"
                    aria-label={t('dashboard.byProgramTitle')}
                  >
                    {yTicks.map((tick) => {
                      const y = padTop + plotH - (tick / maxProgramTotal) * plotH;
                      return (
                        <g key={tick}>
                          <line
                            x1={padLeft}
                            y1={y}
                            x2={vWidth - padRight}
                            y2={y}
                            stroke="var(--color-border)"
                            strokeDasharray={tick === 0 ? undefined : '3 3'}
                            strokeWidth="1"
                          />
                          <text
                            x={padLeft - 8}
                            y={y + 4}
                            textAnchor="end"
                            fill="var(--color-muted-foreground)"
                            fontSize="11"
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {tick}
                          </text>
                        </g>
                      );
                    })}

                    {byProgram.map((row, idx) => {
                      const slotW = plotW / Math.max(1, byProgram.length);
                      const barW = Math.min(40, slotW * 0.48);
                      const x = padLeft + idx * slotW + (slotW - barW) / 2;
                      const barH =
                        row.total > 0 ? Math.max(6, (row.total / maxProgramTotal) * plotH) : 0;
                      const y = padTop + plotH - barH;
                      const pct = formatPercent(row.total, totalDocuments);
                      const tooltipText = `${row.label}: ${formatNumber(row.total, lang)} (${pct})`;
                      const [line1, line2] = splitProgramLabel(row.label);

                      const programHref = buildCatalogHref({ program: row.code });
                      const isHovered = hoveredProgramCode === row.code;
                      const isDimmed = hoveredProgramCode !== null && !isHovered;
                      const badgeW = Math.max(28, row.code.length * 7 + 12);

                      return (
                        <g
                          key={row.code}
                          role="link"
                          data-chart-interactive="true"
                          tabIndex={0}
                          aria-label={tooltipText}
                          style={{
                            cursor: 'pointer',
                            opacity: isDimmed ? 0.45 : 1,
                            filter: isHovered ? `drop-shadow(0 0 6px ${HOVER_ACCENT})` : undefined,
                            transition: 'opacity var(--duration-fast) var(--ease-out)',
                          }}
                          onMouseEnter={() => {
                            setHoveredProgramCode(row.code);
                            setHoveredProgram(tooltipText);
                          }}
                          onMouseLeave={() => {
                            setHoveredProgramCode(null);
                            setHoveredProgram(null);
                          }}
                          onClick={() => {
                            if (isTouchOrMobile) {
                              if (hoveredProgramCode === row.code) {
                                setHoveredProgramCode(null);
                                setHoveredProgram(null);
                              } else {
                                setHoveredProgramCode(row.code);
                                setHoveredProgram(tooltipText);
                              }
                              return;
                            }
                            startTransition(() => router.push(programHref));
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              if (isTouchOrMobile) {
                                if (hoveredProgramCode === row.code) {
                                  setHoveredProgramCode(null);
                                  setHoveredProgram(null);
                                } else {
                                  setHoveredProgramCode(row.code);
                                  setHoveredProgram(tooltipText);
                                }
                                return;
                              }
                              startTransition(() => router.push(programHref));
                            }
                          }}
                        >
                          <title>{tooltipText}</title>
                          {barH > 0 && (
                            <motion.rect
                              x={x}
                              y={y}
                              width={barW}
                              height={barH}
                              rx="8"
                              fill={row.color}
                              stroke={isHovered ? HOVER_ACCENT : '#FFFFFF'}
                              strokeWidth={isHovered ? 2.5 : 2}
                              initial={prefersReducedMotion ? { scaleY: 1 } : { scaleY: 0 }}
                              animate={{ scaleY: 1 }}
                              transition={{
                                duration: prefersReducedMotion ? 0 : 0.65,
                                delay: prefersReducedMotion ? 0 : idx * 0.06,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              style={{ transformOrigin: `${x + barW / 2}px ${padTop + plotH}px` }}
                            />
                          )}
                          <text
                            x={x + barW / 2}
                            y={Math.max(14, y - 6)}
                            textAnchor="middle"
                            fill="var(--color-foreground)"
                            fontSize="12"
                            fontWeight="600"
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            <CountingNumber
                              svg
                              value={row.total}
                              delay={idx * 0.06}
                              formatter={(n) => formatNumber(n, lang)}
                            />
                          </text>
                          <text
                            x={x + barW / 2}
                            y={padTop + plotH + 16}
                            textAnchor="middle"
                            fill="var(--color-muted-foreground)"
                            fontSize="10"
                          >
                            <tspan x={x + barW / 2} dy="0">
                              {line1}
                            </tspan>
                            {line2 && (
                              <tspan x={x + barW / 2} dy="12">
                                {line2}
                              </tspan>
                            )}
                          </text>
                          <rect
                            x={x + barW / 2 - badgeW / 2}
                            y={padTop + plotH + (line2 ? 34 : 24)}
                            width={badgeW}
                            height={16}
                            rx="8"
                            fill={isHovered ? HOVER_ACCENT : row.color}
                          />
                          <text
                            x={x + barW / 2}
                            y={padTop + plotH + (line2 ? 45 : 35)}
                            textAnchor="middle"
                            fill={isHovered ? '#FFFFFF' : row.textColor}
                            fontSize="9"
                            fontWeight="700"
                            style={{ letterSpacing: '0.03em' }}
                          >
                            {row.code}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="prodi-chart-mobile">
                  {byProgram.map((row) => {
                    const widthPct =
                      row.total > 0
                        ? Math.max(6, Math.round((row.total / maxProgramTotal) * 100))
                        : 0;
                    const pct = formatPercent(row.total, totalDocuments);
                    const detailText = `${row.label}: ${formatNumber(row.total, lang)} (${pct})`;
                    const isSelected = hoveredProgramCode === row.code;
                    const isDimmed = hoveredProgramCode !== null && !isSelected;

                    return (
                      <button
                        key={row.code}
                        type="button"
                        data-chart-interactive="true"
                        className="prodi-hbar-row"
                        aria-pressed={isSelected}
                        style={{
                          width: '100%',
                          border: 0,
                          background: 'transparent',
                          textAlign: 'left',
                          cursor: 'pointer',
                          opacity: isDimmed ? 0.45 : 1,
                          transition: 'opacity var(--duration-fast) var(--ease-out)',
                        }}
                        onClick={() => {
                          if (isSelected) {
                            setHoveredProgramCode(null);
                            setHoveredProgram(null);
                          } else {
                            setHoveredProgramCode(row.code);
                            setHoveredProgram(detailText);
                          }
                        }}
                      >
                        <span className="prodi-hbar-label">{row.label}</span>
                        <span className="prodi-hbar-track" aria-hidden="true">
                          <span
                            className="prodi-hbar-fill"
                            style={{
                              width: `${widthPct}%`,
                              backgroundColor: isSelected ? HOVER_ACCENT : undefined,
                            }}
                          />
                        </span>
                        <span className="prodi-hbar-count">
                          {formatNumber(row.total, lang)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Baris Kedua Diagram (Full Width): Stacked Horizontal Bar Chart "Kategori per Prodi" */}
      {(activeTab === 'all' || activeTab === 'stacked') && (
        <Card>
          <div className="chart-card-header">
            <h2>{t('dashboard.stackedTitle')}</h2>
            {hoveredSegment && (
              <span className="chart-floating-tooltip" role="status">
                {hoveredSegment}
              </span>
            )}
          </div>

          <div className="chart-legend-inline" aria-label={t('dashboard.byCategoryTitle')}>
            {byCategory.map((cat) =>
              isTouchOrMobile ? (
                <button
                  key={cat.code}
                  type="button"
                  data-chart-interactive="true"
                  className="chart-legend-item"
                  aria-pressed={activeCategory === cat.code}
                  style={{
                    border: 0,
                    background: 'transparent',
                    padding: 0,
                    cursor: 'pointer',
                    opacity: activeCategory !== null && activeCategory !== cat.code ? 0.45 : 1,
                    transition: 'opacity var(--duration-fast) var(--ease-out)',
                  }}
                  onClick={() =>
                    setActiveCategory((prev) => (prev === cat.code ? null : cat.code))
                  }
                >
                  <span
                    className="donut-swatch"
                    style={{ backgroundColor: cat.color }}
                    aria-hidden="true"
                  />
                  <span>{cat.label}</span>
                </button>
              ) : (
                <Link
                  key={cat.code}
                  href={buildCatalogHref({ category: cat.code })}
                  className="chart-legend-item"
                  onMouseEnter={() => setActiveCategory(cat.code)}
                  onMouseLeave={() => setActiveCategory(null)}
                >
                  <span
                    className="donut-swatch"
                    style={{ backgroundColor: cat.color }}
                    aria-hidden="true"
                  />
                  <span>{cat.label}</span>
                </Link>
              )
            )}
          </div>

          <div className="stacked-bar-list">
            {byProgram.map((row, idx) => {
              const trackWidthPct =
                row.total > 0 ? Math.max(12, Math.round((row.total / maxProgramTotal) * 100)) : 0;
              return (
                <div key={row.code} className="bar-chart-row">
                  <div className="bar-chart-meta">
                    {isTouchOrMobile ? (
                      <span className="bar-chart-label">{row.label}</span>
                    ) : (
                      <Link href={buildCatalogHref({ program: row.code })} className="bar-chart-label">
                        {row.label}
                      </Link>
                    )}
                    <span className="bar-chart-value">
                      <CountingNumber
                        value={row.total}
                        delay={idx * 0.08}
                        formatter={(n) => formatNumber(n, lang)}
                      />{' '}
                      {t('dashboard.documentsUnit')}
                    </span>
                  </div>

                  <div className="stacked-bar-track" style={{ height: '1.625rem', borderRadius: 'var(--radius-full)' }}>
                    {row.total > 0 && (
                      <motion.div
                        initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.7,
                          delay: prefersReducedMotion ? 0 : idx * 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          display: 'flex',
                          gap: '2px',
                          backgroundColor: '#FFFFFF',
                          width: `${trackWidthPct}%`,
                          minWidth: 0,
                          maxWidth: '100%',
                          height: '100%',
                          transformOrigin: 'left',
                        }}
                      >
                        {row.segments.map((seg) => {
                          const segKey = `${row.code}:${seg.category}`;
                          const segPct = (seg.total / row.total) * 100;
                          const tooltipText = `${row.label} — ${seg.label}: ${formatNumber(seg.total, lang)} (${formatPercent(seg.total, row.total)})`;
                          const isHovered = hoveredSegmentKey === segKey || activeCategory === seg.category;
                          const isDimmed =
                            (hoveredSegmentKey !== null && hoveredSegmentKey !== segKey) ||
                            (activeCategory !== null && activeCategory !== seg.category);
                          const segStyle: React.CSSProperties = {
                            flex: `${segPct} 0 26px`,
                            minWidth: '26px',
                            backgroundColor: seg.color,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#FFFFFF',
                            textShadow: '0 1px 2px rgba(18, 50, 84, 0.35)',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            lineHeight: 1,
                            fontVariantNumeric: 'tabular-nums',
                            border: 0,
                            padding: '0 4px',
                            cursor: 'pointer',
                            boxShadow: isHovered ? `0 0 0 2px ${HOVER_ACCENT}` : undefined,
                            opacity: isDimmed ? 0.45 : 1,
                            transition:
                              'opacity var(--duration-fast) var(--ease-out), box-shadow var(--duration-fast) var(--ease-out)',
                          };

                          if (isTouchOrMobile) {
                            return (
                              <button
                                key={seg.category}
                                type="button"
                                data-chart-interactive="true"
                                className="stacked-bar-segment"
                                aria-pressed={hoveredSegmentKey === segKey}
                                aria-label={tooltipText}
                                style={segStyle}
                                onClick={() => {
                                  if (hoveredSegmentKey === segKey) {
                                    setHoveredSegmentKey(null);
                                    setHoveredSegment(null);
                                  } else {
                                    setHoveredSegmentKey(segKey);
                                    setHoveredSegment(tooltipText);
                                  }
                                }}
                              >
                                {seg.total}
                              </button>
                            );
                          }

                          return (
                            <Link
                              key={seg.category}
                              href={buildCatalogHref({ program: row.code, category: seg.category })}
                              className="stacked-bar-segment"
                              style={segStyle}
                              title={tooltipText}
                              aria-label={tooltipText}
                              onMouseEnter={() => {
                                setHoveredSegmentKey(segKey);
                                setHoveredSegment(tooltipText);
                              }}
                              onMouseLeave={() => {
                                setHoveredSegmentKey(null);
                                setHoveredSegment(null);
                              }}
                            >
                              {seg.total}
                            </Link>
                          );
                        })}
                      </motion.div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
