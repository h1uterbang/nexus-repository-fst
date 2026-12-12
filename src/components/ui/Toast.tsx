'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, Check, Notification01, X } from '@/components/animate-ui/icons';
import { Tooltip, TooltipContent, TooltipTrigger } from './Tooltip';
import styles from './animated.module.css';

export interface ToastItem {
  id: string;
  message?: string;
  messageKey?: string;
  variant: 'info' | 'success' | 'error';
}

export interface ToastListProps {
  toasts: ToastItem[];
  closeLabel: string;
  onDismiss: (id: string) => void;
}

export function ToastList({ toasts, closeLabel, onDismiss }: ToastListProps) {
  const { t } = useTranslation();

  if (toasts.length === 0) return null;

  return (
    <div className={styles.toastRegion} role="region" aria-live="polite" aria-label={closeLabel}>
      {toasts.map((toast) => {
        const iconClass =
          toast.variant === 'success'
            ? styles.toastIconSuccess
            : toast.variant === 'error'
              ? styles.toastIconError
              : styles.toastIconInfo;

        return (
          <div
            key={toast.id}
            role={toast.variant === 'error' ? 'alert' : 'status'}
            className={styles.toastCard}
          >
            <span className={`${styles.toastIcon} ${iconClass}`} aria-hidden="true">
              {toast.variant === 'success' ? (
                <Check size={16} strokeWidth={2} />
              ) : toast.variant === 'error' ? (
                <AlertCircle size={16} strokeWidth={2} />
              ) : (
                <Notification01 size={16} strokeWidth={2} animateOnHover />
              )}
            </span>
            <span className={styles.toastMessage}>
              {toast.messageKey ? t(toast.messageKey) : toast.message}
            </span>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className={styles.toastCloseBtn}
                  aria-label={closeLabel}
                  onClick={() => onDismiss(toast.id)}
                >
                  <X size={14} strokeWidth={2} animateOnHover aria-hidden="true" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={6}>
                {closeLabel}
              </TooltipContent>
            </Tooltip>
          </div>
        );
      })}
    </div>
  );
}

interface ToastContextValue {
  showToast: (messageKey: string, variant?: ToastItem['variant']) => void;
}

const ToastContext = React.createContext<ToastContextValue>({
  showToast: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);
  const timersRef = React.useRef<Map<string, number>>(new Map());

  const dismiss = React.useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = React.useCallback(
    (messageKey: string, variant: ToastItem['variant'] = 'info') => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current.clear();

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts([{ id, messageKey, variant }]);
      const timer = window.setTimeout(() => {
        dismiss(id);
      }, 2200);
      timersRef.current.set(id, timer);
    },
    [dismiss]
  );

  React.useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timer) => window.clearTimeout(timer));
      map.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastList toasts={toasts} closeLabel={t('common.close')} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  return React.useContext(ToastContext);
}
