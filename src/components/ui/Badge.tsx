import React from 'react';

export interface BadgeProps {
  variant?: 'default' | 'primary' | 'danger' | 'published' | 'neutral';
  className?: string;
  children: React.ReactNode;
}

export function Badge({ variant = 'default', className = '', children }: BadgeProps) {
  const variantClass =
    variant === 'primary'
      ? 'badge-primary'
      : variant === 'danger'
        ? 'badge-danger'
        : variant === 'published'
          ? 'badge-published'
          : variant === 'neutral'
            ? 'badge-neutral'
            : '';
  return <span className={`badge ${variantClass} ${className}`.trim()}>{children}</span>;
}
