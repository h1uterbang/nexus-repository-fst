'use client';

import * as React from 'react';
import { motion, type Variants } from 'motion/react';
import {
  getVariants,
  useAnimateIconContext,
  IconWrapper,
  type IconProps,
} from '@animate-ui/react/icons';

type DownloadProps = IconProps<keyof typeof animations>;

const animations = {
  default: {
    arrow: {
      initial: { y: 0 },
      animate: {
        y: [0, 3, 0],
        transition: { duration: 0.45, ease: 'easeInOut' },
      },
    },
    tray: {
      initial: { scaleX: 1 },
      animate: {
        scaleX: [1, 1.06, 1],
        transition: { duration: 0.45, ease: 'easeInOut' },
      },
    },
  } satisfies Record<string, Variants>,
} as const;

function IconComponent({ size, ...props }: DownloadProps) {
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
      <motion.path
        d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
        variants={variants.tray}
        initial="initial"
        animate={controls}
        style={{ transformOrigin: '12px 19px' }}
      />
      <motion.g variants={variants.arrow} initial="initial" animate={controls}>
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" x2="12" y1="15" y2="3" />
      </motion.g>
    </motion.svg>
  );
}

export function Download(props: DownloadProps) {
  return <IconWrapper icon={IconComponent} {...props} />;
}
