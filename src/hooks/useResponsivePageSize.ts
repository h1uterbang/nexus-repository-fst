'use client';

import React from 'react';

export function useResponsivePageSize(desktopSize = 20, mobileSize = 15): number {
  const [pageSize, setPageSize] = React.useState(desktopSize);

  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(max-width: 768px)');
    const sync = () => {
      setPageSize(mediaQuery.matches ? mobileSize : desktopSize);
    };

    sync();

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', sync);
      return () => mediaQuery.removeEventListener('change', sync);
    }

    mediaQuery.addListener(sync);
    return () => mediaQuery.removeListener(sync);
  }, [desktopSize, mobileSize]);

  return pageSize;
}
