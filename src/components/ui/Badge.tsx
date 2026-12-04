import React from 'react';

export interface BadgeProps {
  variant?: 'default' | 'primary';
  className?: string;
  children: React.ReactNode;
}

export function Badge({ variant = 'default', className = '', children }: BadgeProps) {
  const variantClass = variant === 'primary' ? 'badge-primary' : '';
  return <span className={`badge ${variantClass} ${className}`.trim()}>{children}</span>;
}
