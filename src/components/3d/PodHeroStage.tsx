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

const SUBSYSTEM_STEPS = [
  '01 Chassis',
  '02 Shell',
  '03 Interior',
  '04 Power & HVAC',
  '05 Solar & Link',
];

interface PodHeroStageProps {
  posterSrc: string;
  posterAlt: string;
  conceptCaption: string;
  hasCustomGlb: boolean;
}

/**
 * Progressive 3D hero stage.
 * - Immediately paints the static poster image (never blocks LCP).
 * - Resolves High / Mid / Static tier after first paint.
 * - Mounts zero WebGL canvas when tier is Static or reduced motion is enabled.
 * - Attaches GSAP ScrollTrigger scrub dynamically for scroll hand-off without trapping scroll.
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
  const [posterCaptureMode, setPosterCaptureMode] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [posterMissing, setPosterMissing] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      if (params.get('instant') === '1') {
        setInstantMode(true);
      }
      if (params.get('poster') === '1') {
        setPosterCaptureMode(true);
      }
      const resolved = resolveCapabilityTier();
      setTier(resolved);
      if (resolved === 'static') {
        setActiveStep(4);
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Scroll-scrub hand-off via GSAP ScrollTrigger (loaded only when interactive 3D is active)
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
      className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-graphite-border/80 bg-navy-deep shadow-2xl"
      role="region"
      aria-label={getHeroSceneAccessibleDescription()}
    >
      {/* Left architectural step rail */}
      {!posterCaptureMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-3 z-30 hidden flex-col gap-1.5 rounded-lg border border-graphite-border/70 bg-navy/85 px-2.5 py-2 backdrop-blur-sm sm:flex"
        >
          {SUBSYSTEM_STEPS.map((label, idx) => {
            const completed = idx <= activeStep;
            return (
              <div key={label} className="flex items-center gap-2">
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                    completed ? 'bg-pod-accent' : 'bg-graphite-border'
                  }`}
                />
                <span
                  className={`font-mono text-[10px] tracking-wider ${
                    completed ? 'text-white' : 'text-muted-dark/60'
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      )}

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
            onAssemblyStep={setActiveStep}
          />
        </div>
      )}

      {/* Pre-rendered Poster (LCP-safe & Static tier fallback, zero CLS) */}
      <div
        className={`poster-fade pointer-events-none absolute inset-0 z-20 ${
          canvasReady && showCanvas ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {!posterMissing ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={posterSrc}
            alt={posterAlt}
            fetchPriority="high"
            onError={() => setPosterMissing(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-navy-deep p-6 text-center">
            <div className="h-24 w-44 rounded-lg border border-pod-accent/50 bg-navy-elevated/80 p-3 shadow-inner">
              <div className="h-2 w-12 rounded bg-pod-accent/70" />
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                <div className="h-10 rounded border border-graphite-border bg-navy" />
                <div className="h-10 rounded border border-pod-accent/40 bg-navy" />
                <div className="h-10 rounded border border-graphite-border bg-navy" />
              </div>
            </div>
            <p className="mt-3 font-mono text-xs text-muted-dark">{posterAlt}</p>
          </div>
        )}
      </div>

      {/* Bottom status bar with mandatory Concept visualisation caption */}
      {!posterCaptureMode && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2 border-t border-graphite-border/60 bg-navy/85 px-3 py-2 backdrop-blur-sm sm:px-3.5">
          <span className="truncate font-mono text-[10px] tracking-wide text-muted-dark sm:text-[11px]">
            {conceptCaption}
          </span>
          <span
            data-testid="capability-tier-badge"
            className="shrink-0 whitespace-nowrap rounded border border-graphite-border bg-navy-elevated px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-pod-accent"
          >
            {tier === null ? 'static poster' : `${tier} tier`}
          </span>
        </div>
      )}
    </div>
  );
}
