import React from 'react';
import styles from './Skeleton.module.css';

export type SkeletonVariant = 'line' | 'pill' | 'rect' | 'circle';

export interface SkeletonProps {
  height?: string;
  width?: string;
  variant?: SkeletonVariant;
  className?: string;
}

export function Skeleton({
  height = '1.25rem',
  width = '100%',
  variant = 'rect',
  className = '',
}: SkeletonProps) {
  return (
    <div
      className={`${styles.skeleton} ${styles[variant]} ${className}`.trim()}
      style={{ height, width }}
      aria-hidden="true"
    />
  );
}
