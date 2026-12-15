'use client';

import React from 'react';
import { ShimmeringText } from '@/components/animate-ui/texts/shimmering';

export interface SearchPlaceholderShimmerProps {
  text: string;
  visible: boolean;
  className?: string;
}

/**
 * Subtle, pointer-transparent shimmering placeholder overlay for search inputs.
 * Rendered only when the input value is empty so typing and focus never shift layout.
 */
export function SearchPlaceholderShimmer({
  text,
  visible,
  className,
}: SearchPlaceholderShimmerProps) {
  if (!visible || !text) return null;

  return (
    <span
      aria-hidden="true"
      className={
        className
          ? `search-placeholder-shimmer ${className}`
          : 'search-placeholder-shimmer'
      }
    >
      <ShimmeringText
        text={text}
        color="#64748B"
        shimmeringColor="#2B6097"
        duration={3.2}
        className="search-placeholder-shimmer-text"
      />
    </span>
  );
}
