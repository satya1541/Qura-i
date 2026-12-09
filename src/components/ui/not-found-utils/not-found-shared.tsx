'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SPRING_PRESS } from '@/lib/ease';
import { useHoverCapable } from '@/lib/hooks/use-hover-capable';
import { cn } from '@/lib/utils';

const MotionLink = motion.create(Link);

export interface NotFoundProps {
  className?: string;
  /** The big status code. */
  code?: string;
  title?: string;
  description?: string;
  homeHref?: string;
  homeLabel?: string;
  browseHref?: string;
  browseLabel?: string;
}

export const NOT_FOUND_DEFAULTS = {
  code: '404',
  title: 'Page not found',
  description: 'The page you are looking for moved, vanished, or never existed.',
  homeHref: '/',
  homeLabel: 'Back home',
  browseHref: '/qura',
  browseLabel: 'Explore QurA-I',
} as const;

type ActionsProps = Pick<
  NotFoundProps,
  'homeHref' | 'homeLabel' | 'browseHref' | 'browseLabel' | 'className'
>;

/** The shared dual CTA: a primary "Back home" and a secondary "Explore" action. */
export function NotFoundActions({
  homeHref = NOT_FOUND_DEFAULTS.homeHref,
  homeLabel = NOT_FOUND_DEFAULTS.homeLabel,
  browseHref = NOT_FOUND_DEFAULTS.browseHref,
  browseLabel = NOT_FOUND_DEFAULTS.browseLabel,
  className,
}: ActionsProps) {
  const reduce = useReducedMotion();
  const canHover = useHoverCapable();
  const whileTap = reduce ? undefined : { scale: 0.96 };
  const whileHover = reduce || !canHover ? undefined : { scale: 1.02 };

  return (
    <div className={cn('flex flex-wrap items-center justify-center gap-3', className)}>
      <MotionLink
        href={homeHref}
        whileTap={whileTap}
        whileHover={whileHover}
        transition={SPRING_PRESS}
        className="inline-flex h-11 select-none items-center justify-center rounded-full bg-navy px-6 text-sm font-medium text-white transition-colors hover:bg-navy-elevated"
      >
        {homeLabel}
      </MotionLink>
      <MotionLink
        href={browseHref}
        whileTap={whileTap}
        whileHover={whileHover}
        transition={SPRING_PRESS}
        className="inline-flex h-11 select-none items-center justify-center rounded-full border border-charcoal/15 bg-surface-light px-6 text-sm font-medium text-charcoal transition-colors hover:border-electric hover:text-electric"
      >
        {browseLabel}
      </MotionLink>
    </div>
  );
}

/** Centers a variant and gives it a consistent minimum stage height. */
export function NotFoundStage({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex min-h-[420px] w-full flex-col items-center justify-center gap-8 px-4 text-center',
        className,
      )}
    >
      {children}
    </div>
  );
}
