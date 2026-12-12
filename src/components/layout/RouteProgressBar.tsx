'use client';

import React from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

function RouteProgressBarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [active, setActive] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const timerRef = React.useRef<number | null>(null);
  const doneTimerRef = React.useRef<number | null>(null);

  const clearTimers = React.useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (doneTimerRef.current !== null) {
      window.clearTimeout(doneTimerRef.current);
      doneTimerRef.current = null;
    }
  }, []);

  const startProgress = React.useCallback(() => {
    clearTimers();
    setActive(true);
    setProgress(0.28);
    timerRef.current = window.setTimeout(() => {
      setProgress(0.72);
    }, 120);
  }, [clearTimers]);

  const finishProgress = React.useCallback(() => {
    clearTimers();
    setProgress(1);
    doneTimerRef.current = window.setTimeout(() => {
      setActive(false);
      setProgress(0);
    }, 180);
  }, [clearTimers]);

  React.useEffect(() => {
    finishProgress();
  }, [pathname, searchParams, finishProgress]);

  React.useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const href = anchor.getAttribute('href');
      if (!href || !href.startsWith('/') || href.startsWith('//')) return;

      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (href === currentUrl) return;

      startProgress();
    };

    document.addEventListener('click', handleClick, { capture: true });
    return () => {
      document.removeEventListener('click', handleClick, { capture: true });
      clearTimers();
    };
  }, [startProgress, clearTimers]);

  return (
    <div
      className="route-progress-bar"
      data-active={active ? 'true' : 'false'}
      style={{ transform: `scaleX(${progress})` }}
      aria-hidden="true"
    />
  );
}

export function RouteProgressBar() {
  return (
    <React.Suspense fallback={null}>
      <RouteProgressBarInner />
    </React.Suspense>
  );
}
