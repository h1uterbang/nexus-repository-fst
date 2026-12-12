'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';

interface MarqueeItem {
  key: string;
  label: string;
  accent?: boolean;
}

const TOP_KEYS = ['top1', 'top2', 'top3', 'top4'] as const;
const BOTTOM_KEYS = [
  'bottom1',
  'bottom2',
  'bottom3',
  'bottom4',
  'bottom5',
  'bottom6',
  'bottom7',
  'bottom8',
] as const;

const TRACK_COPIES = [0, 1, 2, 3] as const;

function MarqueeTrack({
  items,
  variant,
}: {
  items: MarqueeItem[];
  variant: 'top' | 'bottom';
}) {
  return (
    <div className="academic-marquee-row">
      <div className={`academic-marquee-track academic-marquee-track--${variant}`}>
        {TRACK_COPIES.map((copyIndex) => (
          <div
            key={copyIndex}
            className="academic-marquee-group"
            aria-hidden={copyIndex > 0 ? 'true' : undefined}
          >
            {items.map((item) => (
              <span
                key={`copy-${copyIndex}-${item.key}`}
                className={`academic-marquee-item academic-marquee-item--${variant}${
                  item.accent ? ' academic-marquee-accent' : ''
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`academic-marquee-dot academic-marquee-dot--${variant}`}
                  aria-hidden="true"
                >
                  ·
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export type AcademicMarqueeVariant = 'hero-dark' | 'page-light' | 'both';

export function AcademicMarqueeStrip({
  variant = 'both',
}: {
  variant?: AcademicMarqueeVariant;
}) {
  const { t } = useTranslation();

  // Strictly 1:1 alternating colors across even-length rows
  // so the pattern remains seamless across the infinite loop boundary.
  const topItems: MarqueeItem[] = [
    { key: TOP_KEYS[0], label: t('home.marquee.top1'), accent: false },
    { key: TOP_KEYS[1], label: t('home.marquee.top2'), accent: true },
    { key: TOP_KEYS[2], label: t('home.marquee.top3'), accent: false },
    { key: TOP_KEYS[3], label: t('home.marquee.top4'), accent: true },
  ];

  const bottomItems: MarqueeItem[] = [
    { key: BOTTOM_KEYS[0], label: t('home.marquee.bottom1'), accent: false },
    { key: BOTTOM_KEYS[1], label: t('home.marquee.bottom2'), accent: true },
    { key: BOTTOM_KEYS[2], label: t('home.marquee.bottom3'), accent: false },
    { key: BOTTOM_KEYS[3], label: t('home.marquee.bottom4'), accent: true },
    { key: BOTTOM_KEYS[4], label: t('home.marquee.bottom5'), accent: false },
    { key: BOTTOM_KEYS[5], label: t('home.marquee.bottom6'), accent: true },
    { key: BOTTOM_KEYS[6], label: t('home.marquee.bottom7'), accent: false },
    { key: BOTTOM_KEYS[7], label: t('home.marquee.bottom8'), accent: true },
  ];

  if (variant === 'hero-dark') {
    return (
      <div
        className="academic-marquee-strip academic-marquee-strip--hero-dark"
        role="region"
        aria-label={t('home.marquee.ariaLabel')}
      >
        <MarqueeTrack items={topItems} variant="top" />
      </div>
    );
  }

  if (variant === 'page-light') {
    return (
      <section
        className="academic-marquee-strip academic-marquee-strip--page-light"
        aria-label={t('home.marquee.ariaLabel')}
      >
        <MarqueeTrack items={bottomItems} variant="bottom" />
      </section>
    );
  }

  return (
    <section
      className="academic-marquee-strip"
      aria-label={t('home.marquee.ariaLabel')}
    >
      <div className="academic-marquee-stack">
        <MarqueeTrack items={topItems} variant="top" />
        <MarqueeTrack items={bottomItems} variant="bottom" />
      </div>
    </section>
  );
}
