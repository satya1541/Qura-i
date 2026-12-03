'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useCapabilityTier } from './capability-tier';
import { PCB_COMPONENTS } from './pcb-components';

const LazyLabsPcbCanvas = dynamic(() => import('./LabsPcbCanvas'), {
  ssr: false,
  loading: () => null,
});

interface LabsPcbStageProps {
  posterSrc: string;
  posterAlt: string;
}

/**
 * Thynx Labs 3D PCB Hero viewport featuring the front-facing white & cyan Edge Compute
 * cube mounted on a cobalt multilayer PCB with subtle scroll zoom & pointer parallax.
 * Mounts zero WebGL canvas on Static tier or prefers-reduced-motion.
 */
export function LabsPcbStage({ posterSrc, posterAlt }: LabsPcbStageProps) {
  const tier = useCapabilityTier();
  const [canvasReady, setCanvasReady] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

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

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!stageRef.current || tier === 'static') return;
      const rect = stageRef.current.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointerRef.current = {
        x: Math.max(-1, Math.min(1, nx)),
        y: Math.max(-1, Math.min(1, ny)),
      };
    },
    [tier],
  );

  const handlePointerLeave = useCallback(() => {
    pointerRef.current = { x: 0, y: 0 };
  }, []);

  const handleFirstFrame = useCallback(() => setCanvasReady(true), []);
  const showCanvas = tier === 'high' || tier === 'mid';

  return (
    <div
      id="labs-pcb-viewport"
      ref={stageRef}
      data-tier={tier ?? 'pending'}
      data-canvas-ready={canvasReady ? 'true' : 'false'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-navy"
      role="region"
      aria-label="Interactive 3D PCB hardware assembly with ThynxAI Edge Compute enclosure"
    >
      {showCanvas && (
        <div className="absolute inset-0 z-10">
          <LazyLabsPcbCanvas
            tier={tier}
            scrollProgressRef={scrollProgressRef}
            pointerRef={pointerRef}
            onFirstFrame={handleFirstFrame}
          />
        </div>
      )}

      <div
        className={`poster-fade pointer-events-none absolute inset-0 z-20 ${
          canvasReady && showCanvas ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <Image
          src={posterSrc}
          alt={posterAlt}
          fill
          priority
          fetchPriority="high"
          sizes="(max-width: 1023px) 100vw, 58vw"
          className="object-cover"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-navy via-transparent to-transparent"
      />

      <div className="sr-only">
        <h2>Edge compute &amp; multilayer PCB subsystems</h2>
        <ul>
          {PCB_COMPONENTS.map((comp) => (
            <li key={comp.id}>
              <strong>{comp.label}:</strong> {comp.detail}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
