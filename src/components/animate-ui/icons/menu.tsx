'use client';

import * as React from 'react';
import { motion, type Variants } from 'motion/react';
import {
  getVariants,
  useAnimateIconContext,
  IconWrapper,
  type IconProps,
} from '@animate-ui/react/icons';

type MenuProps = IconProps<keyof typeof animations>;

const animations = {
  default: {
    line1: {
      initial: { x: 0 },
      animate: { x: [0, 2, 0], transition: { duration: 0.35, ease: 'easeOut' } },
    },
    line2: {
      initial: { x: 0 },
      animate: { x: [0, -2, 0], transition: { duration: 0.35, ease: 'easeOut' } },
    },
    line3: {
      initial: { x: 0 },
      animate: { x: [0, 2, 0], transition: { duration: 0.35, ease: 'easeOut' } },
    },
  } satisfies Record<string, Variants>,
} as const;

function IconComponent({ size, ...props }: MenuProps) {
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
      <motion.line x1="4" x2="20" y1="12" y2="12" variants={variants.line2} initial="initial" animate={controls} />
      <motion.line x1="4" x2="20" y1="6" y2="6" variants={variants.line1} initial="initial" animate={controls} />
      <motion.line x1="4" x2="20" y1="18" y2="18" variants={variants.line3} initial="initial" animate={controls} />
    </motion.svg>
  );
}

export function Menu(props: MenuProps) {
  return <IconWrapper icon={IconComponent} {...props} />;
}
