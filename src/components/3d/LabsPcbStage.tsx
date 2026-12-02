'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { PCB_COMPONENTS } from './LabsPcbCanvas';
import { resolveCapabilityTier, type CapabilityTier } from './capability-tier';

const LazyLabsPcbCanvas = dynamic(() => import('./LabsPcbCanvas'), {
  ssr: false,
  loading: () => null,
});

interface LabsPcbStageProps {
  posterSrc: string;
  posterAlt: string;
}

/**
 * Thynx Labs 3D PCB Hero viewport with scroll-linked zoom and hover/focus component labels.
 * Mounts zero WebGL canvas on Static tier or prefers-reduced-motion.
 */
export function LabsPcbStage({ posterSrc, posterAlt }: LabsPcbStageProps) {
  const [tier, setTier] = useState<CapabilityTier | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const [activeComponentId, setActiveComponentId] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setTier(resolveCapabilityTier());
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (!tier || tier === 'static') return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (cancelled || !stageRef.current) return;

      gsap.registerPlugin(ScrollTrigger);
      const section = stageRef.current.closest('section') ?? stageRef.current;

      const trigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.4,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
      cleanup = () => trigger.kill();
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [tier]);

  const handleFirstFrame = useCallback(() => setCanvasReady(true), []);
  const showCanvas = tier === 'high' || tier === 'mid';
  const activeDetail = PCB_COMPONENTS.find((c) => c.id === activeComponentId);

  return (
    <div className="space-y-4">
      <div
        id="labs-pcb-viewport"
        ref={stageRef}
        data-tier={tier ?? 'pending'}
        data-canvas-ready={canvasReady ? 'true' : 'false'}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-navy-deep"
        role="region"
        aria-label="Interactive 3D PCB hardware assembly with ThynxAI Edge Compute enclosure"
      >
        {showCanvas && (
          <div className="absolute inset-0 z-10">
            <LazyLabsPcbCanvas
              tier={tier}
              scrollProgressRef={scrollProgressRef}
              activeComponentId={activeComponentId}
              onFirstFrame={handleFirstFrame}
            />
          </div>
        )}

        <div
          className={`poster-fade pointer-events-none absolute inset-0 z-20 ${
            canvasReady && showCanvas ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={posterSrc}
            alt={posterAlt}
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-white/10 bg-navy/85 px-4 py-2 text-xs text-muted-dark backdrop-blur-sm">
          <span className="font-mono">
            {activeDetail ? `${activeDetail.label}: ${activeDetail.detail}` : 'Hover or select a hardware block to inspect PCB components'}
          </span>
        </div>
      </div>

      {/* Hover & keyboard focusable component selector strip */}
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="PCB hardware components"
      >
        {PCB_COMPONENTS.map((comp) => {
          const selected = comp.id === activeComponentId;
          return (
            <button
              key={comp.id}
              type="button"
              onMouseEnter={() => setActiveComponentId(comp.id)}
              onMouseLeave={() => setActiveComponentId(null)}
              onFocus={() => setActiveComponentId(comp.id)}
              onClick={() => setActiveComponentId((prev) => (prev === comp.id ? null : comp.id))}
              className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors duration-150 ${
                selected
                  ? 'border-pod-accent bg-navy-elevated text-white'
                  : 'border-white/10 bg-navy-elevated/40 text-muted-dark hover:border-white/25 hover:text-white'
              }`}
            >
              {comp.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
