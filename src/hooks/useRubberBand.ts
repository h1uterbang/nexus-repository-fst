import React from 'react';

export type RubberBandAxis = 'x' | 'y';

export function useRubberBand<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  axis: RubberBandAxis = 'x',
  maxPull = 18
) {
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let startCoord = 0;
    let pulling = false;
    let currentOffset = 0;

    const resetTransform = () => {
      if (!pulling && currentOffset === 0) return;
      pulling = false;
      currentOffset = 0;
      el.style.transition = 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = 'translate3d(0px, 0px, 0)';
    };

    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      startCoord = axis === 'x' ? touch.clientX : touch.clientY;
      currentOffset = 0;
      pulling = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;

      const delta = (axis === 'x' ? touch.clientX : touch.clientY) - startCoord;
      const atStart = axis === 'x' ? el.scrollLeft <= 0 : el.scrollTop <= 0;
      const atEnd =
        axis === 'x'
          ? el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
          : el.scrollTop + el.clientHeight >= el.scrollHeight - 1;

      if ((atStart && delta > 0) || (atEnd && delta < 0)) {
        pulling = true;
        currentOffset = Math.sign(delta) * Math.min(maxPull, Math.abs(delta) * 0.28);
        el.style.transition = 'none';
        el.style.transform =
          axis === 'x'
            ? `translate3d(${currentOffset.toFixed(1)}px, 0px, 0)`
            : `translate3d(0px, ${currentOffset.toFixed(1)}px, 0)`;
      } else if (pulling) {
        resetTransform();
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: true });
    el.addEventListener('touchend', resetTransform, { passive: true });
    el.addEventListener('touchcancel', resetTransform, { passive: true });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', resetTransform);
      el.removeEventListener('touchcancel', resetTransform);
      el.style.transform = '';
      el.style.transition = '';
    };
  }, [ref, axis, maxPull]);
}
