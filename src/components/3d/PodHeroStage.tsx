'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  getHeroSceneAccessibleDescription,
  resolveCapabilityTier,
  type CapabilityTier,
} from './capability-tier';

const LazyPodHeroCanvas = dynamic(() => import('./PodHeroCanvas'), {
  ssr: false,
  loading: () => null,
});

interface PodHeroStageProps {
  posterSrc: string;
  posterAlt: string;
  conceptCaption: string;
  hasCustomGlb: boolean;
}

/**
 * Full-bleed edge-to-edge 3D hero viewport.
 * No card box, no floating status HUDs—renders seamless poster on first paint / Static tier
 * and mounts Three.js WebGL2 canvas cleanly over the scene on High / Mid tiers.
 */
export function PodHeroStage({
  posterSrc,
  posterAlt,
  conceptCaption,
  hasCustomGlb,
}: PodHeroStageProps) {
  const [tier, setTier] = useState<CapabilityTier | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const [instantMode, setInstantMode] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      if (params.get('instant') === '1') {
        setInstantMode(true);
      }
      setTier(resolveCapabilityTier());
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (!tier || tier === 'static') return;

    let cancelled = false;
    let cleanupTrigger: (() => void) | undefined;

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (cancelled || !stageRef.current) return;

      gsap.registerPlugin(ScrollTrigger);
      const heroSection = stageRef.current.closest('section') ?? stageRef.current;

      const trigger = ScrollTrigger.create({
        trigger: heroSection,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.45,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });

      cleanupTrigger = () => trigger.kill();
    })();

    return () => {
      cancelled = true;
      cleanupTrigger?.();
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

  const handleFirstFrame = useCallback(() => {
    setCanvasReady(true);
  }, []);

  const showCanvas = tier === 'high' || tier === 'mid';

  return (
    <div
      id="hero-3d-viewport"
      ref={stageRef}
      data-tier={tier ?? 'pending'}
      data-canvas-ready={canvasReady ? 'true' : 'false'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative h-full w-full overflow-hidden bg-navy"
      role="region"
      aria-label={getHeroSceneAccessibleDescription()}
    >
      {/* Live WebGL2 Canvas mounted strictly after first paint and never on Static tier */}
      {showCanvas && (
        <div className="absolute inset-0 z-10">
          <LazyPodHeroCanvas
            tier={tier}
            hasCustomGlb={hasCustomGlb}
            scrollProgressRef={scrollProgressRef}
            pointerRef={pointerRef}
            instantAssemble={instantMode}
            onFirstFrame={handleFirstFrame}
          />
        </div>
      )}

      {/* Pre-rendered Poster (LCP-safe & Static tier fallback, seamless edge blend) */}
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
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Left gradient veil for calm typography zone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-25 hidden bg-gradient-to-r from-navy via-navy/70 to-transparent lg:block lg:w-3/5"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-25 h-24 bg-gradient-to-t from-navy to-transparent"
      />
      <span className="sr-only">{conceptCaption}</span>
    </div>
  );
}
