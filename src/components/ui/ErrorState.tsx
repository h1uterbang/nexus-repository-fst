import React from 'react';
import { AlertCircle } from '@/components/animate-ui/icons';
import { AnimatedButton } from './AnimatedButton';

export interface ErrorStateProps {
  title: string;
  description?: string;
  retryLabel?: string;
  onRetry?: () => void;
}

export function ErrorState({ title, description, retryLabel, onRetry }: ErrorStateProps) {
  return (
    <div className="state-box" role="alert">
      <div className="state-box-icon" aria-hidden="true">
        <AlertCircle size={32} />
      </div>
      <h3>{title}</h3>
      {description && <p className="measure">{description}</p>}
      {onRetry && retryLabel && (
        <AnimatedButton variant="secondary" onClick={onRetry}>
          {retryLabel}
        </AnimatedButton>
      )}
    </div>
  );
}
