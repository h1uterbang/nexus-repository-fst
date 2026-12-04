'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui';
import { CATEGORIES, type SupportedLang } from '@/lib/constants';
import { formatNumber } from '@/lib/format';
import type { DocumentCategory, DocumentStat, StudyProgram } from '@/types';

export interface StatsChartsProps {
  stats: DocumentStat[];
  programs: StudyProgram[];
  emptySlot?: React.ReactNode;
}

const CATEGORY_COLORS: Record<DocumentCategory, string> = {
  Jurnal: 'var(--color-primary)',
  Skripsi: '#0284C7',
  Penelitian: 'var(--color-success)',
  Artikel: 'var(--color-rating)',
  Laporan: 'var(--color-gray-500)',
};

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
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const [activeCategory, setActiveCategory] = React.useState<DocumentCategory | null>(null);
  const [hoveredProgramCode, setHoveredProgramCode] = React.useState<string | null>(null);
  const [hoveredProgram, setHoveredProgram] = React.useState<string | null>(null);
  const [hoveredSegment, setHoveredSegment] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<'all' | 'category' | 'program' | 'stacked'>('all');

  const buildCatalogHref = (params: { category?: DocumentCategory; program?: string }) => {
    const sp = new URLSearchParams();
    if (params.program) sp.set('program', params.program);
    if (params.category) sp.set('category', params.category);
    const qs = sp.toString();
    return qs ? `/documents?${qs}` : '/documents';
  };

  const totalDocuments = stats.reduce((acc, row) => acc + row.total, 0);

  const byCategory = CATEGORIES.map((cat) => ({
    code: cat,
    label: t(`category.${cat}`),
    total: stats.filter((s) => s.category === cat).reduce((acc, s) => acc + s.total, 0),
    color: CATEGORY_COLORS[cat],
  })).sort((a, b) => b.total - a.total);

  const byProgram = programs
    .map((prog) => {
      const programStats = stats.filter((s) => s.study_program === prog.code);
      const total = programStats.reduce((acc, s) => acc + s.total, 0);
      const segments = CATEGORIES.map((cat) => ({
        category: cat,
        label: t(`category.${cat}`),
        color: CATEGORY_COLORS[cat],
        total: programStats
          .filter((s) => s.category === cat)
          .reduce((acc, s) => acc + s.total, 0),
      })).filter((seg) => seg.total > 0);

      return {
        code: prog.code,
        label: lang === 'en' ? prog.name_en : prog.name_id,
        total,
        segments,
      };
    })
    .sort((a, b) => b.total - a.total);

  const maxProgramTotal = Math.max(2, ...byProgram.map((p) => p.total));

  // Donut Chart geometry (196x196 dengan label % di tiap irisan)
  const donutSize = 196;
  const donutCenter = donutSize / 2;
  const radius = 66;
  const labelRadius = 66;
  const circumference = 2 * Math.PI * radius;
  let cumulativeFraction = 0;

  const focusedCategory = activeCategory
    ? byCategory.find((c) => c.code === activeCategory) ?? null
    : null;
  const topCategory = byCategory[0]?.total > 0 ? byCategory[0] : null;

  // Vertical Bar Chart geometry (Dokumen per Prodi — responsif 100% di mobile & desktop)
  const vWidth = Math.max(380, byProgram.length * 64);
  const vHeight = 215;
  const padLeft = 26;
  const padRight = 14;
  const padTop = 22;
  const padBottom = 42;
  const plotW = vWidth - padLeft - padRight;
  const plotH = vHeight - padTop - padBottom;
  const yTicks = [0, Math.ceil(maxProgramTotal / 2), maxProgramTotal];

  if (totalDocuments === 0 && emptySlot) {
    return <>{emptySlot}</>;
  }

  return (
    <div className="dashboard-stack">
      {/* Navigasi Cepat Diagram (Mobile) */}
      <div className="chart-tabs-bar" role="tablist" aria-label={t('pages.dashboardTitle')}>
        {(
          [
            { id: 'all', label: t('dashboard.tabAll') },
            { id: 'category', label: t('dashboard.tabCategory') },
            { id: 'program', label: t('dashboard.tabProgram') },
            { id: 'stacked', label: t('dashboard.tabStacked') },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className="chart-tab-pill"
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Baris Pertama Diagram: Donut Chart (Kiri) + Vertical Bar Chart (Kanan) */}
      {(activeTab === 'all' || activeTab === 'category' || activeTab === 'program') && (
        <div className="dashboard-grid">
          {(activeTab === 'all' || activeTab === 'category') && (
            <Card className="chart-card">
              <h2>{t('dashboard.byCategoryTitle')}</h2>
              <div className="chart-body-center">
                <div className="donut-layout">
                  <svg
                    width={donutSize}
                    height={donutSize}
                    viewBox={`0 0 ${donutSize} ${donutSize}`}
                    role="img"
                    aria-label={t('dashboard.byCategoryTitle')}
                    style={{ flexShrink: 0 }}
                  >
                    <circle
                      cx={donutCenter}
                      cy={donutCenter}
                      r={radius}
                      fill="none"
                      stroke="var(--color-muted)"
                      strokeWidth="30"
                    />
                    {byCategory.map((item) => {
                      const fraction = totalDocuments > 0 ? item.total / totalDocuments : 0;
                      const dash = Math.max(0, fraction * circumference - 2);
                      const offset = -(cumulativeFraction * circumference);
                      const midAngle = (cumulativeFraction + fraction / 2) * 2 * Math.PI - Math.PI / 2;
                      cumulativeFraction += fraction;

                      if (item.total <= 0) return null;

                      const pct = formatPercent(item.total, totalDocuments);
                      const pctShort = `${Math.round(fraction * 100)}%`;
                      const labelX = donutCenter + labelRadius * Math.cos(midAngle);
                      const labelY = donutCenter + labelRadius * Math.sin(midAngle);
                      const isDimmed = activeCategory !== null && activeCategory !== item.code;
                      const tooltipText = `${item.label}: ${formatNumber(item.total, lang)} ${t('dashboard.documentsUnit')} (${pct})`;

                      const categoryHref = buildCatalogHref({ category: item.code });

                      return (
                        <g
                          key={item.code}
                          role="link"
                          tabIndex={0}
                          aria-label={tooltipText}
                          style={{
                            cursor: 'pointer',
                            opacity: isDimmed ? 0.45 : 1,
                            transition: 'opacity var(--duration-fast) var(--ease-out)',
                          }}
                          onMouseEnter={() => setActiveCategory(item.code)}
                          onMouseLeave={() => setActiveCategory(null)}
                          onClick={() => router.push(categoryHref)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              router.push(categoryHref);
                            }
                          }}
                        >
                          <title>{tooltipText}</title>
                          <circle
                            cx={donutCenter}
                            cy={donutCenter}
                            r={radius}
                            fill="none"
                            stroke={item.color}
                            strokeWidth="30"
                            strokeDasharray={`${dash} ${circumference}`}
                            strokeDashoffset={offset}
                            transform={`rotate(-90 ${donutCenter} ${donutCenter})`}
                          />
                          {fraction >= 0.08 && (
                            <text
                              x={labelX}
                              y={labelY + 4}
                              textAnchor="middle"
                              fill="var(--color-white)"
                              fontSize="11"
                              fontWeight="700"
                              style={{ pointerEvents: 'none' }}
                            >
                              {pctShort}
                            </text>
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
                    >
                      {focusedCategory
                        ? formatNumber(focusedCategory.total, lang)
                        : formatNumber(totalDocuments, lang)}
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
                    {byCategory.map((item) => {
                      const barW = totalDocuments > 0 ? Math.round((item.total / totalDocuments) * 100) : 0;
                      const categoryHref = buildCatalogHref({ category: item.code });
                      return (
                        <Link
                          key={item.code}
                          href={categoryHref}
                          className="donut-legend-row"
                          onMouseEnter={() => setActiveCategory(item.code)}
                          onMouseLeave={() => setActiveCategory(null)}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                            <span
                              className="donut-swatch"
                              style={{ backgroundColor: item.color }}
                              aria-hidden="true"
                            />
                            <span className="bar-chart-label">{item.label}</span>
                          </div>

                          <div className="donut-mini-track" aria-hidden="true">
                            <div
                              className="donut-mini-fill"
                              style={{ width: `${barW}%`, backgroundColor: item.color }}
                            />
                          </div>

                          <span className="bar-chart-value">
                            {formatNumber(item.total, lang)}
                          </span>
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
                <h2>{t('dashboard.byProgramTitle')}</h2>
                <div className="chart-scroll-x">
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
                            strokeDasharray={tick === 0 ? undefined : '4 4'}
                            strokeWidth="1"
                          />
                          <text
                            x={padLeft - 8}
                            y={y + 4}
                            textAnchor="end"
                            fill="var(--color-muted-foreground)"
                            fontSize="11"
                          >
                            {tick}
                          </text>
                        </g>
                      );
                    })}

                    {byProgram.map((row, idx) => {
                      const slotW = plotW / Math.max(1, byProgram.length);
                      const barW = Math.min(34, slotW * 0.48);
                      const x = padLeft + idx * slotW + (slotW - barW) / 2;
                      const barH =
                        row.total > 0 ? Math.max(4, (row.total / maxProgramTotal) * plotH) : 0;
                      const y = padTop + plotH - barH;
                      const pct = formatPercent(row.total, totalDocuments);
                      const tooltipText = `${row.label}: ${formatNumber(row.total, lang)} ${t('dashboard.documentsUnit')} (${pct})`;
                      const [line1, line2] = splitProgramLabel(row.label);

                      const programHref = buildCatalogHref({ program: row.code });
                      const isDimmed = hoveredProgramCode !== null && hoveredProgramCode !== row.code;

                      return (
                        <g
                          key={row.code}
                          role="link"
                          tabIndex={0}
                          aria-label={tooltipText}
                          style={{
                            cursor: 'pointer',
                            opacity: isDimmed ? 0.6 : 1,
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
                          onClick={() => router.push(programHref)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              router.push(programHref);
                            }
                          }}
                        >
                          <title>{tooltipText}</title>
                          {barH > 0 && (
                            <rect
                              x={x}
                              y={y}
                              width={barW}
                              height={barH}
                              rx="4"
                              fill="var(--color-primary)"
                            />
                          )}
                          <text
                            x={x + barW / 2}
                            y={Math.max(14, y - 6)}
                            textAnchor="middle"
                            fill="var(--color-foreground)"
                            fontSize="12"
                            fontWeight="600"
                          >
                            {formatNumber(row.total, lang)}
                          </text>
                          <text
                            x={x + barW / 2}
                            y={padTop + plotH + 15}
                            textAnchor="middle"
                            fill="var(--color-muted-foreground)"
                            fontSize="9.5"
                          >
                            <tspan x={x + barW / 2} dy="0">
                              {line1}
                            </tspan>
                            {line2 && (
                              <tspan x={x + barW / 2} dy="11">
                                {line2}
                              </tspan>
                            )}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
              <div className="chart-tooltip-bar" aria-live="polite">
                {hoveredProgram ?? ''}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Baris Kedua Diagram (Full Width): Stacked Horizontal Bar Chart "Kategori per Prodi" */}
      {(activeTab === 'all' || activeTab === 'stacked') && (
        <Card>
          <h2>{t('dashboard.stackedTitle')}</h2>

          <div className="chart-legend-inline" aria-label={t('dashboard.byCategoryTitle')}>
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                href={buildCatalogHref({ category: cat })}
                className="chart-legend-item"
              >
                <span
                  className="donut-swatch"
                  style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                  aria-hidden="true"
                />
                <span>{t(`category.${cat}`)}</span>
              </Link>
            ))}
          </div>

          <div className="stacked-bar-list">
            {byProgram.map((row) => {
              const trackWidthPct =
                row.total > 0 ? Math.max(4, Math.round((row.total / maxProgramTotal) * 100)) : 0;
              return (
                <div key={row.code} className="bar-chart-row">
                  <div className="bar-chart-meta">
                    <Link href={buildCatalogHref({ program: row.code })} className="bar-chart-label">
                      {row.label}
                    </Link>
                    <span className="bar-chart-value">
                      {formatNumber(row.total, lang)} {t('dashboard.documentsUnit')}
                    </span>
                  </div>

                  <div className="stacked-bar-track" style={{ height: '1.375rem' }}>
                    {row.total > 0 && (
                      <div
                        style={{
                          display: 'flex',
                          width: `${trackWidthPct}%`,
                          height: '100%',
                        }}
                      >
                        {row.segments.map((seg) => {
                          const segPct = (seg.total / row.total) * 100;
                          const tooltipText = `${row.label} — ${seg.label}: ${formatNumber(seg.total, lang)} ${t('dashboard.documentsUnit')} (${formatPercent(seg.total, row.total)})`;
                          return (
                            <Link
                              key={seg.category}
                              href={buildCatalogHref({ program: row.code, category: seg.category })}
                              className="stacked-bar-segment"
                              style={{
                                width: `${segPct}%`,
                                minWidth: '6px',
                                backgroundColor: seg.color,
                              }}
                              title={tooltipText}
                              aria-label={tooltipText}
                              onMouseEnter={() => setHoveredSegment(tooltipText)}
                              onMouseLeave={() => setHoveredSegment(null)}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="chart-tooltip-bar" aria-live="polite">
            {hoveredSegment ?? ''}
          </div>
        </Card>
      )}
    </div>
  );
}
