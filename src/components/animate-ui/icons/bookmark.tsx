'use client';

import * as React from 'react';
import { motion, type Variants } from 'motion/react';
import {
  getVariants,
  useAnimateIconContext,
  IconWrapper,
  type IconProps,
} from '@animate-ui/react/icons';

type BookmarkProps = IconProps<keyof typeof animations>;

const animations = {
  default: {
    path: {
      initial: { scaleY: 1, scaleX: 1 },
      animate: {
        scaleY: [1, 1.15, 0.94, 1],
        scaleX: [1, 0.94, 1.04, 1],
        transition: { duration: 0.45, ease: 'easeOut' },
      },
    },
  } satisfies Record<string, Variants>,
} as const;

function IconComponent({ size, ...props }: BookmarkProps) {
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
        d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"
        variants={variants.path}
        initial="initial"
        animate={controls}
        style={{ transformOrigin: '12px 4px' }}
      />
    </motion.svg>
  );
}

export function Bookmark(props: BookmarkProps) {
  return <IconWrapper icon={IconComponent} {...props} />;
}
