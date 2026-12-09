'use client';

import Link from 'next/link';
import { createContext, Fragment, useContext, useRef, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { EASE_OUT } from '@/lib/ease';
import { cn } from '@/lib/utils';

const VIEWPORT_ONCE = { once: true, amount: 'some' } as const;
const StaggerContext = createContext<boolean | null>(null);

function dividerColor(tone: 'light' | 'dark'): string {
  return tone === 'dark' ? 'bg-white/10' : 'bg-charcoal/[0.08]';
}

function useContextualReveal() {
  const ctxRevealed = useContext(StaggerContext);
  const localRef = useRef<HTMLDivElement & HTMLLIElement>(null);
  const localInView = useInView(localRef, VIEWPORT_ONCE);
  const hasContext = ctxRevealed !== null;
  return {
    ref: hasContext ? undefined : localRef,
    isRevealed: hasContext ? ctxRevealed : localInView,
  };
}

export interface MaskedRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: 'heading' | 'intro';
}

/**
 * #1 Masked Line Curtain reveal for headings, eyebrows, and section intros.
 * Clips and rises crisply out of its baseline mask without dimming SSR opacity to zero.
 */
export function MaskedReveal({
  children,
  className,
  delay = 0,
  variant = 'heading',
}: MaskedRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, VIEWPORT_ONCE);
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  const startY = variant === 'heading' ? 22 : 16;

  return (
    <div ref={ref} className={className}>
      <motion.div
        initial={{ clipPath: 'inset(0% -2% 100% -2%)', y: startY }}
        animate={
          inView
            ? { clipPath: 'inset(-8% -4% -24% -4%)', y: 0 }
            : { clipPath: 'inset(0% -2% 100% -2%)', y: startY }
        }
        transition={{ duration: 0.56, ease: EASE_OUT, delay }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export interface RevealRuleProps {
  className?: string;
  tone?: 'light' | 'dark';
  delay?: number;
}

/**
 * Architectural horizontal hairline rule that draws cleanly from left to right on enter.
 */
export function RevealRule({ className, tone = 'light', delay = 0 }: RevealRuleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, VIEWPORT_ONCE);
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={cn('h-px w-full', dividerColor(tone), className)} />;
  }

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      animate={inView ? { scaleX: 1 } : { scaleX: 0 }}
      transition={{ duration: 0.62, ease: EASE_OUT, delay }}
      className={cn('h-px w-full origin-left', dividerColor(tone), className)}
    />
  );
}

export interface StaggerGroupProps {
  children: ReactNode;
  as?: 'div' | 'ul' | 'ol' | 'dl';
  className?: string;
  'data-testid'?: string;
}

/**
 * Single IntersectionObserver trigger coordinating divider draws and child staggers.
 */
export function StaggerGroup({
  children,
  as = 'div',
  className,
  'data-testid': testId,
}: StaggerGroupProps) {
  const ref = useRef<HTMLDivElement & HTMLUListElement & HTMLOListElement & HTMLDListElement>(null);
  const inView = useInView(ref, VIEWPORT_ONCE);

  const Tag = as;

  return (
    <StaggerContext.Provider value={inView}>
      <Tag ref={ref} data-testid={testId} className={className}>
        {children}
      </Tag>
    </StaggerContext.Provider>
  );
}

export interface LedgerItemProps {
  children: ReactNode;
  index: number;
  as?: 'div' | 'li';
  tone?: 'light' | 'dark';
  className?: string;
  drawTopOnFirst?: boolean;
}

/**
 * #3 Ledger row combining left-to-right hairline divider draw with staggered row entry.
 */
export function LedgerItem({
  children,
  index,
  as = 'div',
  tone = 'light',
  className,
  drawTopOnFirst = true,
}: LedgerItemProps) {
  const { ref, isRevealed } = useContextualReveal();
  const reduce = useReducedMotion();
  const Comp = as;
  const delay = Math.min(index, 7) * 0.055;
  const borderClass = dividerColor(tone);

  if (reduce) {
    return (
      <Comp className={cn('relative', className)}>
        {drawTopOnFirst && index === 0 && (
          <span aria-hidden="true" className={cn('pointer-events-none absolute inset-x-0 top-0 h-px', borderClass)} />
        )}
        {children}
        <span aria-hidden="true" className={cn('pointer-events-none absolute inset-x-0 bottom-0 h-px', borderClass)} />
      </Comp>
    );
  }

  return (
    <Comp ref={ref} className="relative">
      {drawTopOnFirst && index === 0 && (
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={isRevealed ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: 0.52, ease: EASE_OUT }}
          className={cn('pointer-events-none absolute inset-x-0 top-0 h-px origin-left', borderClass)}
        />
      )}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.44, ease: EASE_OUT, delay: delay + 0.03 }}
        className={className}
      >
        {children}
      </motion.div>
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={isRevealed ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.52, ease: EASE_OUT, delay }}
        className={cn('pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left', borderClass)}
      />
    </Comp>
  );
}

export interface StaggerCardProps {
  children: ReactNode;
  index: number;
  className?: string;
  tone?: 'light' | 'dark';
  drawBottomRule?: boolean;
  fast?: boolean;
}

/**
 * #3 Staggered grid card or architectural tile with optional bottom divider draw.
 */
export function StaggerCard({
  children,
  index,
  className,
  tone = 'light',
  drawBottomRule = false,
  fast = false,
}: StaggerCardProps) {
  const { ref, isRevealed } = useContextualReveal();
  const reduce = useReducedMotion();
  const delay = Math.min(index, 6) * (fast ? 0.04 : 0.065);
  const borderClass = dividerColor(tone);

  if (reduce) {
    return (
      <div className={cn('relative', className)}>
        {children}
        {drawBottomRule && (
          <span aria-hidden="true" className={cn('pointer-events-none absolute inset-x-0 bottom-0 h-px', borderClass)} />
        )}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: fast ? 12 : 18 }}
      animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: fast ? 12 : 18 }}
      transition={{ duration: fast ? 0.36 : 0.48, ease: EASE_OUT, delay }}
      className={cn('relative', className)}
    >
      {children}
      {drawBottomRule && (
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={isRevealed ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT, delay }}
          className={cn('pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left', borderClass)}
        />
      )}
    </motion.div>
  );
}

/**
 * Coordinated `<tbody>` for specification tables, triggering `StaggerTableRow` children once.
 */
export function StaggerTableBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLTableSectionElement>(null);
  const inView = useInView(ref, VIEWPORT_ONCE);

  return (
    <StaggerContext.Provider value={inView}>
      <tbody ref={ref} className={className}>
        {children}
      </tbody>
    </StaggerContext.Provider>
  );
}

/**
 * Valid `<tr>` child inside `StaggerTableBody` with crisp staggered rise.
 */
export function StaggerTableRow({
  children,
  index,
  className,
}: {
  children: ReactNode;
  index: number;
  className?: string;
}) {
  const { isRevealed } = useContextualReveal();
  const reduce = useReducedMotion();
  const delay = Math.min(index, 7) * 0.045;

  if (reduce) {
    return <tr className={className}>{children}</tr>;
  }

  return (
    <motion.tr
      initial={{ opacity: 0, y: 10 }}
      animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
      transition={{ duration: 0.42, ease: EASE_OUT, delay }}
      className={className}
    >
      {children}
    </motion.tr>
  );
}

export type ManifestoSegment = string | { text: string; href: string };

interface WordToken {
  word: string;
  trailing: string;
  ordinal: number;
}

interface ParsedSegment {
  key: string;
  href?: string;
  words: WordToken[];
  trailingAfterLink?: string;
}

interface ParsedParagraph {
  paragraphIndex: number;
  segments: ParsedSegment[];
}

function parseParagraphs(paragraphs: Array<string | ManifestoSegment[]>): {
  parsed: ParsedParagraph[];
  totalWords: number;
} {
  let ordinal = 0;
  const parsed: ParsedParagraph[] = [];

  paragraphs.forEach((para, pIdx) => {
    const rawSegments: ManifestoSegment[] = Array.isArray(para) ? para : [para];
    const segments: ParsedSegment[] = rawSegments.map((seg, sIdx) => {
      const text = typeof seg === 'string' ? seg : seg.text;
      const href = typeof seg === 'string' ? undefined : seg.href;
      const tokens = text.match(/\S+\s*|\s+/g) ?? [];
      const words: WordToken[] = [];

      for (const chunk of tokens) {
        const clean = chunk.replace(/\s+$/, '');
        const trailing = chunk.slice(clean.length);
        if (!clean) continue;
        words.push({ word: clean, trailing, ordinal });
        ordinal += 1;
      }

      // Move trailing space after the final word in a link segment outside <a>
      const last = words[words.length - 1];
      let trailingAfterLink = '';
      if (href && last && last.trailing) {
        trailingAfterLink = last.trailing;
        last.trailing = '';
      }

      return {
        key: `${pIdx}-${sIdx}`,
        href,
        words,
        trailingAfterLink,
      };
    });

    parsed.push({ paragraphIndex: pIdx, segments });
  });

  return { parsed, totalWords: ordinal };
}

function ScrubWord({
  word,
  progress,
  start,
  end,
}: {
  word: string;
  progress: MotionValue<number>;
  start: number;
  end: number;
}) {
  const opacity = useTransform(progress, [start, end], [0.24, 1]);
  return <motion.span style={{ opacity }}>{word}</motion.span>;
}

export interface ScrollScrubManifestoProps {
  paragraphs: Array<string | ManifestoSegment[]>;
  className?: string;
  paragraphClassName?: string;
}

/**
 * #2 Scroll-scrubbed word illumination reserved for long manifesto copy (/about and /qura).
 * Keeps multi-word links as single semantic links and renders at full contrast for reduced motion.
 */
export function ScrollScrubManifesto({
  paragraphs,
  className,
  paragraphClassName,
}: ScrollScrubManifestoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.88', 'end 0.48'],
  });

  const { parsed, totalWords } = parseParagraphs(paragraphs);
  const denom = Math.max(totalWords, 1);

  return (
    <div ref={ref} className={className}>
      {parsed.map((para) => (
        <p key={para.paragraphIndex} className={paragraphClassName}>
          {para.segments.map((seg) => {
            const innerWords = seg.words.map((item) => {
              const start = (item.ordinal / denom) * 0.82;
              const end = Math.min(1, start + 0.16);
              return (
                <Fragment key={item.ordinal}>
                  {reduce ? (
                    item.word
                  ) : (
                    <ScrubWord
                      word={item.word}
                      progress={scrollYProgress}
                      start={start}
                      end={end}
                    />
                  )}
                  {item.trailing}
                </Fragment>
              );
            });

            if (seg.href) {
              return (
                <Fragment key={seg.key}>
                  <Link
                    href={seg.href}
                    className="text-electric underline underline-offset-4 hover:text-charcoal"
                  >
                    {innerWords}
                  </Link>
                  {seg.trailingAfterLink}
                </Fragment>
              );
            }

            return <Fragment key={seg.key}>{innerWords}</Fragment>;
          })}
        </p>
      ))}
    </div>
  );
}
