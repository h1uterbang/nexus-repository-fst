'use client';

import React from 'react';
import Link from 'next/link';
import * as PaginationPrimitive from '@animate-ui/react/primitives/pagination';
import { useTranslation } from 'react-i18next';
import { AnimateIcon, ChevronLeft, ChevronRight } from '@/components/animate-ui/icons';
import styles from './Pagination.module.css';

export function PaginationContent({
  className = '',
  ...props
}: React.ComponentProps<'ul'>) {
  return (
    <ul
      data-slot="pagination-content"
      className={`${styles.content} ${className}`.trim()}
      {...props}
    />
  );
}

export function PaginationItem({
  className = '',
  ...props
}: React.ComponentProps<'li'>) {
  return (
    <li
      data-slot="pagination-item"
      className={`${styles.item} ${className}`.trim()}
      {...props}
    />
  );
}

export interface PaginationLinkProps extends React.HTMLAttributes<HTMLElement> {
  isActive?: boolean;
  href?: string;
  disabled?: boolean;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  'aria-label'?: string;
  children: React.ReactNode;
}

export function PaginationLink({
  isActive = false,
  href,
  disabled = false,
  className = '',
  onClick,
  'aria-label': ariaLabel,
  children,
  ...rest
}: PaginationLinkProps) {
  const combinedClass = `${styles.link} ${className}`.trim();

  if (href && !disabled) {
    return (
      <Link
        href={href}
        scroll={false}
        data-slot="pagination-link"
        aria-current={isActive ? 'page' : undefined}
        data-active={isActive || undefined}
        aria-label={ariaLabel}
        className={combinedClass}
        onClick={onClick}
        {...rest}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      data-slot="pagination-link"
      aria-current={isActive ? 'page' : undefined}
      data-active={isActive || undefined}
      aria-label={ariaLabel}
      disabled={disabled}
      className={combinedClass}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
}

export function PaginationPrevious({
  href,
  disabled = false,
  onClick,
  label,
}: {
  href?: string;
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
  label?: string;
}) {
  const { t } = useTranslation();
  const text = label ?? t('common.previous');

  return (
    <AnimateIcon animateOnHover={!disabled} asChild>
      <PaginationLink
        href={href}
        disabled={disabled}
        onClick={onClick}
        aria-label={text}
        className={styles.navLink}
      >
        <ChevronLeft size={16} aria-hidden="true" />
        <span className={styles.navLabel}>{text}</span>
      </PaginationLink>
    </AnimateIcon>
  );
}

export function PaginationNext({
  href,
  disabled = false,
  onClick,
  label,
}: {
  href?: string;
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
  label?: string;
}) {
  const { t } = useTranslation();
  const text = label ?? t('common.next');

  return (
    <AnimateIcon animateOnHover={!disabled} asChild>
      <PaginationLink
        href={href}
        disabled={disabled}
        onClick={onClick}
        aria-label={text}
        className={styles.navLink}
      >
        <span className={styles.navLabel}>{text}</span>
        <ChevronRight size={16} aria-hidden="true" />
      </PaginationLink>
    </AnimateIcon>
  );
}

export function PaginationEllipsis({ className = '' }: { className?: string }) {
  return (
    <span
      data-slot="pagination-ellipsis"
      aria-hidden="true"
      className={`${styles.ellipsis} ${className}`.trim()}
    >
      &hellip;
    </span>
  );
}

function getPageItems(
  page: number,
  totalPages: number,
  isMobile: boolean
): Array<number | 'ellipsis-left' | 'ellipsis-right'> {
  if (isMobile) {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, idx) => idx + 1);
    }
    if (page <= 2) {
      return [1, 2, 3, 'ellipsis-right', totalPages];
    }
    if (page >= totalPages - 1) {
      return [1, 'ellipsis-left', totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, 'ellipsis-left', page, 'ellipsis-right', totalPages];
  }

  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const items: Array<number | 'ellipsis-left' | 'ellipsis-right'> = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);

  if (start > 2) {
    items.push('ellipsis-left');
  }
  for (let i = start; i <= end; i += 1) {
    items.push(i);
  }
  if (end < totalPages - 1) {
    items.push('ellipsis-right');
  }
  items.push(totalPages);
  return items;
}

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  getPageHref?: (targetPage: number) => string;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  getPageHref,
}: PaginationProps) {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 640px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  if (totalPages <= 1) return null;

  const pageItems = getPageItems(page, totalPages, isMobile);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLElement>,
    targetPage: number
  ) => {
    if (getPageHref && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) {
      return;
    }
    e.preventDefault();
    onPageChange(targetPage);
  };

  return (
    <PaginationPrimitive.Root
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      className={styles.root}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={page > 1 && getPageHref ? getPageHref(page - 1) : undefined}
            disabled={page <= 1}
            onClick={(e) => {
              if (page > 1) handleLinkClick(e, page - 1);
            }}
          />
        </PaginationItem>

        {pageItems.map((item) => {
          if (item === 'ellipsis-left' || item === 'ellipsis-right') {
            return (
              <PaginationItem key={item}>
                <PaginationEllipsis />
              </PaginationItem>
            );
          }

          return (
            <PaginationItem key={item}>
              <PaginationLink
                href={getPageHref ? getPageHref(item) : undefined}
                isActive={item === page}
                onClick={(e) => handleLinkClick(e, item)}
              >
                {item}
              </PaginationLink>
            </PaginationItem>
          );
        })}

        <PaginationItem>
          <PaginationNext
            href={page < totalPages && getPageHref ? getPageHref(page + 1) : undefined}
            disabled={page >= totalPages}
            onClick={(e) => {
              if (page < totalPages) handleLinkClick(e, page + 1);
            }}
          />
        </PaginationItem>
      </PaginationContent>
    </PaginationPrimitive.Root>
  );
}
