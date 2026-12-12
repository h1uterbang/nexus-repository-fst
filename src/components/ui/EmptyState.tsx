import React from 'react';
import { Inbox } from '@/components/animate-ui/icons';

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="state-box">
      <div className="state-box-icon" aria-hidden="true">
        {icon ?? <Inbox size={32} />}
      </div>
      <h3>{title}</h3>
      {description && <p className="measure">{description}</p>}
      {action}
    </div>
  );
}
