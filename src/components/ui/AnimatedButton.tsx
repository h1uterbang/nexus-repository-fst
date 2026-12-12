'use client';

import React from 'react';
import {
  Button as AnimatePrimitiveButton,
  type ButtonProps as AnimatePrimitiveButtonProps,
} from '@animate-ui/react/primitives/buttons/button';
import { AnimateIcon, Loader2 } from '@/components/animate-ui/icons';
import styles from './animated.module.css';

export interface AnimatedButtonProps
  extends Omit<AnimatePrimitiveButtonProps, 'children' | 'asChild'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'iconOnly';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  tapScale?: number;
  children?: React.ReactNode;
}

export const AnimatedButton = React.forwardRef<HTMLButtonElement, AnimatedButtonProps>(
  function AnimatedButton(
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      tapScale = 0.97,
      disabled,
      className = '',
      children,
      ...props
    },
    ref
  ) {
    return (
      <AnimateIcon animateOnHover asChild>
        <AnimatePrimitiveButton
          ref={ref}
          tapScale={tapScale}
          className={`${styles.animatedBtn} ${styles[variant]} ${styles[size]} ${className}`.trim()}
          disabled={disabled || loading}
          aria-busy={loading || undefined}
          {...props}
        >
          {loading && (
            <Loader2
              size={size === 'sm' ? 16 : 18}
              className="animate-spin"
              aria-hidden="true"
            />
          )}
          {children}
        </AnimatePrimitiveButton>
      </AnimateIcon>
    );
  }
);
