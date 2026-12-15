'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';
import { AnimateIcon, Bookmark } from '@/components/animate-ui/icons';
import { useAuth } from '@/features/auth';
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
  const prefersReducedMotion = useReducedMotion();
  const { session } = useAuth();
  const router = useRouter();
  const pathname = usePathname() || '/';
  const [pulseKey, setPulseKey] = React.useState(0);

  const handleClick = () => {
    if (!session) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!isBookmarked) {
      setPulseKey((k) => k + 1);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('nexus:bookmark-pulse'));
      }
    }
    onClick();
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <AnimateIcon animateOnHover asChild>
          <button
            type="button"
            className={`doc-save-btn ${className}`.trim()}
            aria-label={label}
            title={tooltipText}
            aria-pressed={isBookmarked}
            onClick={handleClick}
          >
            <motion.span
              key={pulseKey}
              className="doc-save-btn-icon"
              initial={false}
              animate={
                !prefersReducedMotion && pulseKey > 0
                  ? { scale: [1, 1.25, 0.96, 1] }
                  : { scale: 1 }
              }
              transition={{ type: 'tween', duration: 0.28, ease: 'easeOut' }}
            >
              <Bookmark
                size={18}
                fill={isBookmarked ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </motion.span>
          </button>
        </AnimateIcon>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={6}>
        {tooltipText}
      </TooltipContent>
    </Tooltip>
  );
}
