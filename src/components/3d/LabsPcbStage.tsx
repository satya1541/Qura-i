'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { PCB_COMPONENTS } from './pcb-components';
import { useCapabilityTier } from './capability-tier';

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
  const tier = useCapabilityTier();
  const [canvasReady, setCanvasReady] = useState(false);
  const [activeComponentId, setActiveComponentId] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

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
        className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-navy"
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

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-navy via-transparent to-transparent"
        />
      </div>

      {/* Quiet inspection caption + hairline architectural component selector */}
      <p className="font-mono text-xs text-pod-accent">
        {activeDetail
          ? `${activeDetail.label} — ${activeDetail.detail}`
          : 'Select or focus a subsystem to inspect the PCB architecture'}
      </p>

      <div
        className="flex flex-wrap gap-1.5 border-t border-white/[0.08] pt-3"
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
              className={`rounded-md border px-2.5 py-1.5 font-mono text-xs transition-colors duration-150 ${
                selected
                  ? 'border-pod-accent bg-offwhite text-navy'
                  : 'border-white/10 text-muted-dark hover:border-white/25 hover:text-white'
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
