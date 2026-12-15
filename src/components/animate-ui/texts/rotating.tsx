'use client';

import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface RotatingTextContextValue {
  currentText: string;
  y: number;
  hasRotated: boolean;
  label: string;
}

const RotatingTextContext = React.createContext<RotatingTextContextValue | null>(null);

function useRotatingText() {
  const ctx = React.useContext(RotatingTextContext);
  if (!ctx) {
    throw new Error('RotatingText must be used within RotatingTextContainer');
  }
  return ctx;
}

export interface RotatingTextContainerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  text: string | string[];
  y?: number;
  duration?: number;
  delay?: number;
  align?: 'start' | 'center' | 'end';
  children: React.ReactNode;
}

export function RotatingTextContainer({
  text,
  y = -42,
  duration = 4800,
  delay = 4800,
  align = 'center',
  style,
  children,
  ...props
}: RotatingTextContainerProps) {
  const texts = React.useMemo(
    () => (Array.isArray(text) ? text : [text]).filter(Boolean),
    [text]
  );
  const count = texts.length;
  const [index, setIndex] = React.useState(0);
  const [hasRotated, setHasRotated] = React.useState(false);
  const [pageVisible, setPageVisible] = React.useState(true);

  React.useEffect(() => {
    setIndex(0);
    setHasRotated(false);
  }, [texts]);

  React.useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibility = () => {
      setPageVisible(document.visibilityState !== 'hidden');
    };
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  React.useEffect(() => {
    if (count <= 1 || !pageVisible) return;
    const timeoutId = window.setTimeout(
      () => {
        setHasRotated(true);
        setIndex((prev) => (prev + 1) % count);
      },
      hasRotated ? duration : delay
    );
    return () => window.clearTimeout(timeoutId);
  }, [count, pageVisible, index, hasRotated, duration, delay]);

  const currentText = texts[index % Math.max(count, 1)] ?? '';
  const label = texts.join(', ');

  const value = React.useMemo(
    () => ({ currentText, y, hasRotated, label }),
    [currentText, y, hasRotated, label]
  );

  const uniqueTexts = React.useMemo(() => Array.from(new Set(texts)), [texts]);

  return (
    <RotatingTextContext.Provider value={value}>
      <div
        data-slot="rotating-text-container"
        style={{
          overflow: 'hidden',
          paddingBlock: '0.25rem',
          minHeight: '1.2em',
          display: 'inline-flex',
          alignItems: 'center',
          ...style,
        }}
        {...props}
      >
        <div
          data-slot="rotating-text-frame"
          style={{
            display: 'grid',
            justifyItems: align,
            alignItems: 'center',
            minHeight: '1.2em',
          }}
        >
          {uniqueTexts.map((item) => (
            <span
              key={item}
              aria-hidden="true"
              style={{
                gridArea: '1 / 1',
                visibility: 'hidden',
                whiteSpace: 'nowrap',
                minHeight: '1.2em',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              {item}
            </span>
          ))}
          <div
            style={{
              gridArea: '1 / 1',
              justifySelf: align,
              whiteSpace: 'nowrap',
              minHeight: '1.2em',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </RotatingTextContext.Provider>
  );
}

export interface RotatingTextProps {
  className?: string;
}

export function RotatingText({ className }: RotatingTextProps) {
  const { currentText, y, hasRotated, label } = useRotatingText();
  const shouldReduceMotion = useReducedMotion();
  const travel = shouldReduceMotion ? 0 : y;

  return (
    <>
      <span className="sr-only">{label}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={currentText}
          data-slot="rotating-text"
          aria-hidden="true"
          className={className}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            minHeight: '1.2em',
          }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          initial={hasRotated ? { opacity: 0, y: -travel } : false}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: travel }}
        >
          {currentText}
        </motion.span>
      </AnimatePresence>
    </>
  );
}
