import React from 'react';

export interface SlidingTabIndicatorStyle {
  transform: string;
  width: string;
  opacity: number;
}

export function useSlidingTabIndicator(
  containerRef: React.RefObject<HTMLElement | null>,
  activeKey: string
): SlidingTabIndicatorStyle {
  const [style, setStyle] = React.useState<SlidingTabIndicatorStyle>({
    transform: 'translateX(0px)',
    width: '0px',
    opacity: 0,
  });

  const updateIndicator = React.useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const activeTab = container.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!activeTab) {
      setStyle((prev) => (prev.opacity === 0 ? prev : { ...prev, opacity: 0 }));
      return;
    }

    const left = activeTab.offsetLeft;
    const width = activeTab.offsetWidth;
    setStyle({
      transform: `translateX(${left}px)`,
      width: `${width}px`,
      opacity: width > 0 ? 1 : 0,
    });
  }, [containerRef]);

  React.useLayoutEffect(() => {
    updateIndicator();
  }, [updateIndicator, activeKey]);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleResize = () => updateIndicator();
    window.addEventListener('resize', handleResize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleResize);
      observer.observe(container);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [containerRef, updateIndicator]);

  return style;
}
