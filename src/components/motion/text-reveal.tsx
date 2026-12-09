'use client';

import { motion, type Transition, useInView, useReducedMotion } from 'framer-motion';
import { useRef, type ElementType, type ReactNode } from 'react';
import { EASE_OUT } from '@/lib/ease';
import { cn } from '@/lib/utils';

type SplitMode = 'word' | 'char';

export interface TextRevealProps {
  text: string | string[];
  as?: ElementType;
  className?: string;
  split?: SplitMode;
  stagger?: number;
  delay?: number;
  blur?: number;
  yOffset?: string | number;
  spring?: { stiffness?: number; damping?: number; mass?: number };
  once?: boolean;
  whileInView?: boolean;
  children?: ReactNode;
}

const DEFAULT_SPRING = { stiffness: 140, damping: 26, mass: 1.2 };

type WordGroup = { text: string; trailing: string };

type RevealUnit = {
  key: string;
  text: string;
  delay: number;
};

type RevealLine =
  | { lineKey: string; mode: 'word'; units: RevealUnit[] }
  | { lineKey: string; mode: 'char'; groups: Array<{ key: string; chars: RevealUnit[] }> };

/**
 * Tokenizes one line into words carrying trailing whitespace so word and char splits align.
 */
function toWordGroups(line: string): WordGroup[] {
  const chunks = line.match(/\S+\s*|\s+/g) ?? [];
  return chunks.map((chunk) => {
    const text = chunk.replace(/\s+$/, '');
    return { text, trailing: chunk.slice(text.length) };
  });
}

function buildRevealLines(
  lines: string[],
  split: SplitMode,
  delay: number,
  stagger: number,
): RevealLine[] {
  let unitIndex = 0;
  const lineCounts = new Map<string, number>();
  const result: RevealLine[] = [];

  for (const line of lines) {
    const lineCount = lineCounts.get(line) ?? 0;
    lineCounts.set(line, lineCount + 1);
    const lineKey = `${line}-${lineCount}`;
    const groups = toWordGroups(line);
    const groupCounts = new Map<string, number>();
    const unitCounts = new Map<string, number>();

    const makeUnit = (unit: string): RevealUnit => {
      const unitDelay = delay + unitIndex * stagger;
      unitIndex += 1;
      const unitCount = unitCounts.get(unit) ?? 0;
      unitCounts.set(unit, unitCount + 1);
      return { key: `${unit}-${unitCount}`, text: unit, delay: unitDelay };
    };

    if (split !== 'char') {
      result.push({
        lineKey,
        mode: 'word',
        units: groups.map((group) => makeUnit(group.text + group.trailing)),
      });
    } else {
      result.push({
        lineKey,
        mode: 'char',
        groups: groups.map((group) => {
          const whole = group.text + group.trailing;
          const groupCount = groupCounts.get(whole) ?? 0;
          groupCounts.set(whole, groupCount + 1);
          return {
            key: `${whole}-${groupCount}`,
            chars: Array.from(whole).map((char) => makeUnit(char)),
          };
        }),
      });
    }
  }

  return result;
}

/**
 * Staggered word or character blur-and-rise reveal with reduced-motion fallback.
 */
export function TextReveal({
  text,
  as: Comp = 'span',
  className,
  split = 'word',
  stagger = 0.09,
  delay = 0,
  blur = 12,
  yOffset = '40%',
  spring,
  once = true,
  whileInView = false,
  children,
}: TextRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once, amount: 0.4 });
  const reduce = useReducedMotion();
  const shouldAnimate = whileInView ? inView : true;

  const lines = Array.isArray(text) ? text : [text];
  const s = { ...DEFAULT_SPRING, ...spring };
  const revealLines = buildRevealLines(lines, split, delay, stagger);

  const renderUnit = (unit: RevealUnit) => {
    const initial = reduce
      ? { opacity: 0 }
      : { y: yOffset, opacity: 0, filter: `blur(${blur}px)` };
    const animate = shouldAnimate
      ? reduce
        ? { opacity: 1 }
        : { y: 0, opacity: 1, filter: 'blur(0px)' }
      : initial;
    const transition: Transition = reduce
      ? { opacity: { duration: 0.25, ease: EASE_OUT, delay: unit.delay * 0.3 } }
      : {
          y: { type: 'spring' as const, ...s, delay: unit.delay },
          opacity: { duration: 0.7, ease: EASE_OUT, delay: unit.delay },
          filter: { duration: 0.9, ease: EASE_OUT, delay: unit.delay },
        };

    return (
      <motion.span
        key={unit.key}
        initial={initial}
        animate={animate}
        transition={transition}
        className="inline-block whitespace-pre will-change-transform"
      >
        {unit.text}
      </motion.span>
    );
  };

  return (
    <Comp ref={ref} className={cn('block', className)}>
      {revealLines.map((line) => (
        <span key={line.lineKey} className="block">
          {line.mode === 'word'
            ? line.units.map((unit) => renderUnit(unit))
            : line.groups.map((group) => (
                <span key={group.key} className="inline-block whitespace-pre">
                  {group.chars.map((char) => renderUnit(char))}
                </span>
              ))}
        </span>
      ))}
      {children}
    </Comp>
  );
}
