'use client';

import * as React from 'react';
import { motion, type Variants } from 'motion/react';
import {
  getVariants,
  useAnimateIconContext,
  IconWrapper,
  type IconProps,
} from '@animate-ui/react/icons';

type FileTextProps = IconProps<keyof typeof animations>;

const animations = {
  default: {
    line1: {
      initial: { scaleX: 1 },
      animate: {
        scaleX: [1, 0.7, 1],
        transition: { duration: 0.4, ease: 'easeInOut' },
      },
    },
    line2: {
      initial: { scaleX: 1 },
      animate: {
        scaleX: [1, 0.6, 1],
        transition: { duration: 0.4, delay: 0.08, ease: 'easeInOut' },
      },
    },
  } satisfies Record<string, Variants>,
} as const;

function IconComponent({ size, ...props }: FileTextProps) {
  const { controls } = useAnimateIconContext();
  const variants = getVariants(animations);

  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <motion.path
        d="M16 13H8"
        variants={variants.line1}
        initial="initial"
        animate={controls}
        style={{ transformOrigin: '8px 13px' }}
      />
      <motion.path
        d="M16 17H8"
        variants={variants.line2}
        initial="initial"
        animate={controls}
        style={{ transformOrigin: '8px 17px' }}
      />
    </motion.svg>
  );
}

export function FileText(props: FileTextProps) {
  return <IconWrapper icon={IconComponent} {...props} />;
}
