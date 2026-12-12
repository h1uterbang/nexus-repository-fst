'use client';

import * as React from 'react';
import { motion, type Variants } from 'motion/react';
import {
  getVariants,
  useAnimateIconContext,
  IconWrapper,
  type IconProps,
} from '@animate-ui/react/icons';

type Notification01Props = IconProps<keyof typeof animations>;

const animations = {
  default: {
    bell: {
      initial: { rotate: 0 },
      animate: {
        rotate: [0, -12, 10, -6, 0],
        transition: { duration: 0.55, ease: 'easeInOut' },
      },
    },
    clapper: {
      initial: { y: 0 },
      animate: {
        y: [0, 1, -0.5, 0],
        transition: { duration: 0.55, ease: 'easeInOut' },
      },
    },
  } satisfies Record<string, Variants>,
} as const;

function IconComponent({ size, ...props }: Notification01Props) {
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
        d="M18.375 11.25c0-3.521-2.854-6.375-6.375-6.375S5.625 7.729 5.625 11.25c0 2.75-.75 4.5-1.875 5.625h16.5c-1.125-1.125-1.875-2.875-1.875-5.625Z"
        variants={variants.bell}
        initial="initial"
        animate={controls}
        style={{ transformOrigin: '12px 5px' }}
      />
      <motion.path
        d="M9.5 19.5a2.5 2.5 0 0 0 5 0"
        variants={variants.clapper}
        initial="initial"
        animate={controls}
      />
    </motion.svg>
  );
}

export function Notification01(props: Notification01Props) {
  return <IconWrapper icon={IconComponent} {...props} />;
}
