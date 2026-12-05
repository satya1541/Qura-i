'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { QuraPodContent } from '@/lib/content';
import { POD_CONFIG } from '@content/pod.config';
import { useCapabilityTier } from './capability-tier';

const LazyPodSequenceCanvas = dynamic(() => import('./PodSequenceCanvas'), {
  ssr: false,
  loading: () => null,
});

interface PodSequenceStageProps {
  stages: QuraPodContent['scrollStages'];
  conceptCaption: string;
  hasCustomGlb: boolean;
}

/**
 * 4-stage pinned scroll sequence for QurA-Pod (Exterior -> Exploded -> Interior -> Deployment).
 * - Scrubs smoothly forward and backward with GSAP ScrollTrigger without trapping vertical scroll.
 * - Shows exploded infrastructure callout overlays during Stage 2.
 * - Mounts zero WebGL canvas on Static tier or prefers-reduced-motion, showing per-stage posters.
 */
export function PodSequenceStage({
  stages,
  conceptCaption,
  hasCustomGlb,
}: PodSequenceStageProps) {
  const tier = useCapabilityTier();
  const [canvasReady, setCanvasReady] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [forcedStage, setForcedStage] = useState<number | undefined>(undefined);
  const [posterCaptureMode, setPosterCaptureMode] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      const stageParam = params.get('stage');
      if (stageParam !== null) {
        const parsed = Number(stageParam);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 3) {
          setForcedStage(parsed);
          setActiveStage(parsed);
        }
      }
      if (params.get('poster') === '1') {
        setPosterCaptureMode(true);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (!tier || tier === 'static' || typeof forcedStage === 'number') return;

    let cancelled = false;
    let cleanupTrigger: (() => void) | undefined;

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (cancelled || !wrapperRef.current) return;

      gsap.registerPlugin(ScrollTrigger);
      const trigger = ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: 'top top',
        end: 'bottom bottom',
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
  }, [tier, forcedStage]);

  const handleFirstFrame = useCallback(() => setCanvasReady(true), []);

  const showCanvas = tier === 'high' || tier === 'mid';
  const currentStage = stages[activeStage] ?? stages[0];
  const isLightStage = currentStage.theme === 'light';
  const explodedCallouts = POD_CONFIG.modules.slice(2, 7);

  // Static tier & reduced motion: clean 4-stage vertical editorial sequence with pre-rendered stage posters
  if (tier === 'static') {
    return (
      <section aria-label="QurA-Pod 4-stage visual walkthrough" className="bg-navy pb-16 pt-24 text-white sm:pt-28">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          {stages.map((stage, idx) => (
            <div
              key={stage.id}
              data-stage-id={stage.id}
              className="grid items-center gap-8 border-b border-white/[0.08] pb-12 lg:grid-cols-12"
            >
              <div className="lg:col-span-5">
                <span className="font-heading text-xs font-medium tracking-wide text-pod-accent">Stage {stage.step}</span>
                <h2 className="mt-2 font-heading text-2xl font-medium text-white sm:text-3xl">
                  {stage.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-dark sm:text-base">
                  {stage.summary}
                </p>
                <p className="mt-4 font-mono text-xs text-muted-dark">{conceptCaption}</p>
              </div>
              <div className="lg:col-span-7">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-navy-deep">
                  <Image
                    src={stage.posterSrc}
                    alt={stage.posterAlt}
                    fill
                    priority={idx === 0}
                    fetchPriority={idx === 0 ? 'high' : undefined}
                    sizes="(max-width: 1023px) 100vw, 58vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={wrapperRef}
      aria-label="QurA-Pod 4-stage interactive scroll sequence"
      className="relative h-[300vh] bg-navy pt-16"
    >
      <div
        id="pod-sequence-viewport"
        data-tier={tier ?? 'pending'}
        data-canvas-ready={canvasReady ? 'true' : 'false'}
        data-active-stage={activeStage}
        className={`sticky top-16 flex h-[calc(100vh-4rem)] w-full flex-col justify-between overflow-hidden transition-colors duration-300 ${
          isLightStage ? 'bg-offwhite text-charcoal' : 'bg-navy text-white'
        }`}
      >
        {/* Live 3D canvas */}
        {showCanvas && (
          <div className="absolute inset-0 z-10">
            <LazyPodSequenceCanvas
              tier={tier}
              hasCustomGlb={hasCustomGlb}
              scrollProgressRef={scrollProgressRef}
              forcedStage={forcedStage}
              onFirstFrame={handleFirstFrame}
              onStageChange={setActiveStage}
            />
          </div>
        )}

        {/* Poster fallback before WebGL2 mount */}
        <div
          className={`poster-fade pointer-events-none absolute inset-0 z-20 ${
            canvasReady && showCanvas ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <Image
            src={currentStage.posterSrc}
            alt={currentStage.posterAlt}
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            className="object-cover"
          />
        </div>

        {/* All 4 architectural stages & subsystem callouts exposed in SSR HTML for crawlers */}
        <div className="sr-only">
          {stages.map((stage) => (
            <div key={stage.id}>
              <h2>
                Stage {stage.step}: {stage.title}
              </h2>
              <p>{stage.summary}</p>
            </div>
          ))}
          <ul>
            {explodedCallouts.map((mod) => (
              <li key={mod.id}>
                {mod.category}: {mod.label} — {mod.summary}
              </li>
            ))}
          </ul>
        </div>

        {/* Top stage narrative & step selector */}
        {!posterCaptureMode && (
          <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-7xl flex-col justify-between gap-4 px-4 pt-6 sm:flex-row sm:items-start sm:px-6 lg:px-8">
            <div className="pointer-events-auto max-w-md rounded-xl border border-white/15 bg-navy/90 p-4 text-white backdrop-blur-md">
              <span className="font-heading text-xs font-medium tracking-wide text-pod-accent">
                Stage {currentStage.step} / 04
              </span>
              <h2 className="mt-1 font-heading text-xl font-medium text-white sm:text-2xl">
                {currentStage.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-muted-dark sm:text-sm">
                {currentStage.summary}
              </p>
            </div>

            <div className="pointer-events-auto flex gap-1.5 rounded-lg border border-white/15 bg-navy/90 p-1 text-white backdrop-blur-md">
              {stages.map((stage, idx) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => {
                    if (wrapperRef.current) {
                      const top = wrapperRef.current.offsetTop;
                      const height = wrapperRef.current.offsetHeight - window.innerHeight;
                      const targetRatio = [0.08, 0.4, 0.68, 0.92][idx];
                      window.scrollTo({ top: top + height * targetRatio, behavior: 'smooth' });
                    }
                  }}
                  className={`min-h-9 min-w-9 rounded px-2.5 py-1.5 font-mono text-xs transition-colors duration-150 ${
                    idx === activeStage
                      ? 'bg-offwhite text-navy'
                      : 'text-muted-dark hover:text-white'
                  }`}
                >
                  {stage.step}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Exploded subsystem callout chips visible during Stage 2 */}
        {!posterCaptureMode && activeStage === 1 && (
          <div className="pointer-events-none relative z-30 mx-auto hidden w-full max-w-7xl flex-wrap justify-between gap-2 px-4 sm:px-6 lg:flex lg:px-8">
            {explodedCallouts.map((mod) => (
              <div
                key={mod.id}
                className="rounded-lg border border-charcoal/10 bg-surface-light/90 px-3 py-2 text-charcoal shadow-sm backdrop-blur-sm"
              >
                <span className="block font-mono text-[10px] uppercase text-pod-accent-text">
                  {mod.category}
                </span>
                <span className="font-heading text-xs font-medium">{mod.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Bottom caption */}
        {!posterCaptureMode && (
          <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between px-4 pb-5 sm:px-6 lg:px-8">
            <span className="rounded bg-navy/75 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur-sm">
              {conceptCaption}
            </span>
            <span className="rounded bg-navy/75 px-2.5 py-1 font-mono text-[11px] text-muted-dark backdrop-blur-sm">
              Scroll to scrub stages
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
