'use client';

import {
  AnimatePresence,
  LazyMotion,
  MotionValue,
  domAnimation,
  m,
  useMotionValue,
  useSpring,
  useTransform,
  type SpringOptions,
} from 'framer-motion';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const DOCK_HEIGHT = 128;
const DEFAULT_MAGNIFICATION = 52;
const DEFAULT_BASE_SIZE = 36;
const DEFAULT_DISTANCE = 140;
const DEFAULT_PANEL_HEIGHT = 48;

export type DockTooltipPlacement = 'top' | 'bottom';

export type DockProps = {
  children: React.ReactNode;
  className?: string;
  distance?: number;
  panelHeight?: number;
  baseSize?: number;
  magnification?: number;
  spring?: SpringOptions;
  tooltipPlacement?: DockTooltipPlacement;
  fixedContainerHeight?: boolean;
  ariaLabel?: string;
};

type DockItemProps = {
  className?: string;
  children: React.ReactNode;
};

type DockLabelProps = {
  className?: string;
  children: React.ReactNode;
};

type DockIconProps = {
  className?: string;
  children: React.ReactNode;
};

type DockContextType = {
  mouseX: MotionValue<number>;
  spring: SpringOptions;
  baseSize: number;
  magnification: number;
  distance: number;
  tooltipPlacement: DockTooltipPlacement;
};

type DockItemContextType = {
  width: MotionValue<number>;
  isHovered: MotionValue<number>;
  tooltipPlacement: DockTooltipPlacement;
};

const DockContext = createContext<DockContextType | undefined>(undefined);
const DockItemContext = createContext<DockItemContextType | undefined>(undefined);

function useDock() {
  const context = useContext(DockContext);
  if (!context) {
    throw new Error('useDock must be used within a Dock');
  }
  return context;
}

function useDockItem() {
  const context = useContext(DockItemContext);
  if (!context) {
    throw new Error('DockIcon and DockLabel must be used within a DockItem');
  }
  return context;
}

function Dock({
  children,
  className,
  spring = { mass: 0.1, stiffness: 180, damping: 14 },
  baseSize = DEFAULT_BASE_SIZE,
  magnification = DEFAULT_MAGNIFICATION,
  distance = DEFAULT_DISTANCE,
  panelHeight = DEFAULT_PANEL_HEIGHT,
  tooltipPlacement = 'bottom',
  fixedContainerHeight = true,
  ariaLabel = 'Primary navigation dock',
}: DockProps) {
  const mouseX = useMotionValue(Infinity);
  const isHovered = useMotionValue(0);

  const maxHeight = useMemo(
    () => Math.max(DOCK_HEIGHT, magnification + magnification / 2 + 4),
    [magnification],
  );
  const heightRow = useTransform(isHovered, [0, 1], [panelHeight, maxHeight]);
  const dynamicHeight = useSpring(heightRow, spring);

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        style={{ height: fixedContainerHeight ? panelHeight : dynamicHeight }}
        className="flex max-w-full items-center overflow-visible"
      >
        <m.div
          onMouseMove={(e) => {
            isHovered.set(1);
            mouseX.set(e.clientX);
          }}
          onMouseLeave={() => {
            isHovered.set(0);
            mouseX.set(Infinity);
          }}
          className={cn(
            'mx-auto flex w-fit items-center gap-1.5 rounded-xl border border-white/15 bg-navy/75 px-2 backdrop-blur-md',
            className,
          )}
          style={{ height: panelHeight }}
          role="toolbar"
          aria-label={ariaLabel}
        >
          <DockContext.Provider
            value={{ mouseX, spring, baseSize, magnification, distance, tooltipPlacement }}
          >
            {children}
          </DockContext.Provider>
        </m.div>
      </m.div>
    </LazyMotion>
  );
}

function DockItem({ children, className }: DockItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { baseSize, distance, magnification, mouseX, spring, tooltipPlacement } = useDock();
  const isHovered = useMotionValue(0);

  const mouseDistance = useTransform(mouseX, (val) => {
    const domRect = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - domRect.x - domRect.width / 2;
  });

  const widthTransform = useTransform(
    mouseDistance,
    [-distance, 0, distance],
    [baseSize, magnification, baseSize],
  );
  const width = useSpring(widthTransform, spring);

  return (
    <DockItemContext.Provider value={{ width, isHovered, tooltipPlacement }}>
      <m.div
        ref={ref}
        style={{ width, height: width }}
        onHoverStart={() => isHovered.set(1)}
        onHoverEnd={() => isHovered.set(0)}
        onFocus={() => isHovered.set(1)}
        onBlur={() => isHovered.set(0)}
        className={cn(
          'relative inline-flex shrink-0 items-center justify-center rounded-lg',
          className,
        )}
      >
        {children}
      </m.div>
    </DockItemContext.Provider>
  );
}

function DockLabel({ children, className }: DockLabelProps) {
  const { isHovered, tooltipPlacement } = useDockItem();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const unsubscribe = isHovered.on('change', (latest) => {
      setIsVisible(latest === 1);
    });
    return () => unsubscribe();
  }, [isHovered]);

  const isBottom = tooltipPlacement === 'bottom';

  return (
    <AnimatePresence>
      {isVisible && (
        <m.div
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: 1, y: isBottom ? 6 : -6 }}
          exit={{ opacity: 0, y: 0 }}
          transition={{ duration: 0.16 }}
          className={cn(
            'pointer-events-none absolute left-1/2 z-50 w-fit whitespace-nowrap rounded-md border border-white/15 bg-navy-elevated px-2.5 py-1 font-heading text-xs font-medium text-white shadow-lg',
            isBottom ? 'top-full mt-1' : '-top-7',
            className,
          )}
          role="tooltip"
          style={{ x: '-50%' }}
        >
          {children}
        </m.div>
      )}
    </AnimatePresence>
  );
}

function DockIcon({ children, className }: DockIconProps) {
  const { width } = useDockItem();
  const iconSize = useTransform(width, (val) => Math.max(16, Math.round(val * 0.45)));

  return (
    <m.div
      style={{ width: iconSize, height: iconSize }}
      className={cn('pointer-events-none flex items-center justify-center', className)}
    >
      {children}
    </m.div>
  );
}

export { Dock, DockIcon, DockItem, DockLabel };
