'use client';

import React from 'react';
import { animate, useInView, useMotionValue, useReducedMotion } from 'motion/react';

export interface CountingNumberProps {
  value: number;
  duration?: number;
  delay?: number;
  formatter?: (value: number) => string;
  className?: string;
  style?: React.CSSProperties;
  svg?: boolean;
}

export function CountingNumber({
  value,
  duration = 0.5,
  delay = 0,
  formatter,
  className,
  style,
  svg = false,
}: CountingNumberProps) {
  const prefersReducedMotion = useReducedMotion();
  const spanRef = React.useRef<HTMLSpanElement | null>(null);
  const tspanRef = React.useRef<SVGTSpanElement | null>(null);
  const isInView = useInView(svg ? tspanRef : spanRef, { once: true });
  const motionValue = useMotionValue(0);
  const [displayValue, setDisplayValue] = React.useState<number>(() =>
    prefersReducedMotion ? value : 0
  );

  React.useEffect(() => {
    if (prefersReducedMotion) {
      motionValue.set(value);
      setDisplayValue(value);
      return;
    }

    if (!isInView) return;

    const controls = animate(motionValue, value, {
      duration,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
    });

    return () => {
      controls.stop();
    };
  }, [value, duration, delay, isInView, prefersReducedMotion, motionValue]);

  const formatted = formatter ? formatter(displayValue) : String(displayValue);
  const mergedStyle: React.CSSProperties = {
    fontVariantNumeric: 'tabular-nums',
    ...style,
  };

  if (svg) {
    return (
      <tspan ref={tspanRef} className={className} style={mergedStyle}>
        {formatted}
      </tspan>
    );
  }

  return (
    <span ref={spanRef} className={className} style={mergedStyle}>
      {formatted}
    </span>
  );
}
