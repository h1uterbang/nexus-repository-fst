'use client';

import React from 'react';
import { AnimateIcon, Bookmark } from '@/components/animate-ui/icons';
import { Tooltip, TooltipContent, TooltipTrigger } from './Tooltip';

export interface BookmarkButtonProps {
  isBookmarked: boolean;
  label: string;
  title?: string;
  onClick: () => void;
  className?: string;
}

export function BookmarkButton({
  isBookmarked,
  label,
  title,
  onClick,
  className = '',
}: BookmarkButtonProps) {
  const tooltipText = title ?? label;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <AnimateIcon animateOnHover asChild>
          <button
            type="button"
            className={`doc-save-btn ${className}`.trim()}
            aria-label={label}
            aria-pressed={isBookmarked}
            onClick={onClick}
          >
            <span className="doc-save-btn-icon">
              <Bookmark
                size={18}
                fill={isBookmarked ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </span>
          </button>
        </AnimateIcon>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={6}>
        {tooltipText}
      </TooltipContent>
    </Tooltip>
  );
}
