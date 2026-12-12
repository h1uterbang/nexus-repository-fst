'use client';

import React from 'react';
import {
  CopyButton as AnimatePrimitiveCopyButton,
  CopyButtonIcon,
  type CopyButtonProps as AnimatePrimitiveCopyButtonProps,
} from '@animate-ui/react/primitives/buttons/copy';
import { AnimateIcon, Check, Copy } from '@/components/animate-ui/icons';
import styles from './animated.module.css';

export interface AnimatedCopyButtonProps
  extends Omit<AnimatePrimitiveCopyButtonProps, 'content' | 'children' | 'asChild'> {
  text: string;
  label: string;
  copiedLabel: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  onCopied?: () => void;
}

export function AnimatedCopyButton({
  text,
  label,
  copiedLabel,
  variant = 'outline',
  size = 'md',
  tapScale = 0.97,
  className = '',
  onCopied,
  ...props
}: AnimatedCopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  return (
    <AnimateIcon animateOnHover asChild>
      <AnimatePrimitiveCopyButton
        type="button"
        content={text}
        delay={2000}
        tapScale={tapScale}
        data-copied={copied ? 'true' : 'false'}
        className={`${styles.animatedBtn} ${styles[variant]} ${styles[size]} ${styles.copyBtn} ${className}`.trim()}
        onCopiedChange={(nextCopied) => {
          setCopied(nextCopied);
          if (nextCopied) {
            onCopied?.();
          }
        }}
        {...props}
      >
        <CopyButtonIcon
          icon={<Copy size={16} strokeWidth={2} aria-hidden="true" />}
          copiedIcon={<Check size={16} strokeWidth={2} aria-hidden="true" />}
        />
        <span>{copied ? copiedLabel : label}</span>
      </AnimatePrimitiveCopyButton>
    </AnimateIcon>
  );
}
