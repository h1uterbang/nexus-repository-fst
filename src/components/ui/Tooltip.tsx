'use client';

import React from 'react';
import { Tooltip as TooltipPrimitive } from '@animate-ui/react/primitives/base-ui/tooltip';
import styles from './Tooltip.module.css';

export interface TooltipProviderProps {
  children: React.ReactNode;
  delayDuration?: number;
  skipDelayDuration?: number;
}

export function TooltipProvider({
  children,
  delayDuration = 200,
  skipDelayDuration = 300,
}: TooltipProviderProps) {
  return (
    <TooltipPrimitive.Provider delay={delayDuration} timeout={skipDelayDuration}>
      {children}
    </TooltipPrimitive.Provider>
  );
}

export type TooltipProps = TooltipPrimitive.Root.Props;

export function Tooltip(props: TooltipProps) {
  return <TooltipPrimitive.Root {...props} />;
}

export interface TooltipTriggerProps extends Omit<TooltipPrimitive.Trigger.Props, 'render'> {
  asChild?: boolean;
  children?: React.ReactNode;
}

export function TooltipTrigger({ asChild = false, children, ...props }: TooltipTriggerProps) {
  if (asChild && React.isValidElement(children)) {
    return <TooltipPrimitive.Trigger render={children} {...props} />;
  }
  return <TooltipPrimitive.Trigger {...props}>{children}</TooltipPrimitive.Trigger>;
}

export interface TooltipContentProps extends TooltipPrimitive.Popup.Props {
  side?: 'top' | 'right' | 'bottom' | 'left';
  sideOffset?: number;
}

export function TooltipContent({
  side = 'top',
  sideOffset = 6,
  className = '',
  children,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        className={styles.positioner}
      >
        <TooltipPrimitive.Popup className={`${styles.content} ${className}`.trim()} {...props}>
          {children}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}
