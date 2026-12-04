'use client';

import React from 'react';
import { X } from 'lucide-react';
import { IconButton } from './IconButton';

export interface ToastItem {
  id: string;
  message: string;
  variant: 'info' | 'success' | 'error';
}

export interface ToastListProps {
  toasts: ToastItem[];
  closeLabel: string;
  onDismiss: (id: string) => void;
}

export function ToastList({ toasts, closeLabel, onDismiss }: ToastListProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-region" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.variant === 'error' ? 'alert' : 'status'}
          className={`toast toast-${toast.variant}`}
        >
          <span>{toast.message}</span>
          <IconButton label={closeLabel} onClick={() => onDismiss(toast.id)}>
            <X size={16} aria-hidden="true" />
          </IconButton>
        </div>
      ))}
    </div>
  );
}
