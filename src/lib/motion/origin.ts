export interface PopupOrigin {
  x: number;
  y: number;
}

export function getTriggerOrigin(el: HTMLElement | null | undefined): PopupOrigin | null {
  if (!el || typeof el.getBoundingClientRect !== 'function') return null;
  const rect = el.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

export function computeRelativeTransformOrigin(
  panelEl: HTMLElement | null,
  origin: PopupOrigin | null | undefined
): string {
  if (!panelEl || !origin) return 'center center';
  const rect = panelEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return 'center center';
  const x = Math.round(origin.x - rect.left);
  const y = Math.round(origin.y - rect.top);
  return `${x}px ${y}px`;
}
