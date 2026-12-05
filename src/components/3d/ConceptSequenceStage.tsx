'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowRight } from 'lucide-react';
import type { ConceptContent } from '@/lib/content';
import { useCapabilityTier } from './capability-tier';

const LazyConceptCanvas = dynamic(() => import('./ConceptSequenceCanvas'), {
  ssr: false,
  loading: () => null,
});

interface ConceptSequenceStageProps {
  stages: ConceptContent['scrollStages'];
  conceptCaption: string;
}

/**
 * 4-stage pinned scroll showcase for real-world QurA-I & Thynx Labs product use cases.
 * Scrubs smoothly forward and backward via GSAP ScrollTrigger while allowing direct stage
 * button navigation and pointer parallax. Falls back to a crisp zero-WebGL grid when Static.
 */
export function ConceptSequenceStage({
  stages,
  conceptCaption,
}: ConceptSequenceStageProps) {
  const tier = useCapabilityTier();
  const [canvasReady, setCanvasReady] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [forcedStage, setForcedStage] = useState<number | undefined>(undefined);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      const stageParam = params.get('stage');
      if (stageParam !== null) {
        const parsed = Number(stageParam);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= stages.length - 1) {
          setForcedStage(parsed);
          setActiveStage(parsed);
        }
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [stages.length]);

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
        scrub: 0.2,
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

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!wrapperRef.current || tier === 'static') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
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
  const currentStage = stages[activeStage] ?? stages[0];
  const isLightStage = currentStage.theme === 'light';

  if (tier === 'static') {
    return (
      <section aria-label="Product use cases overview" className="bg-navy pb-16 pt-24 text-white sm:pt-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            {stages.map((stage) => (
              <div
                key={stage.id}
                className="flex flex-col justify-between rounded-2xl border border-white/15 bg-navy-elevated p-6"
              >
                <div>
                  <span className="font-heading text-xs font-medium uppercase tracking-[0.12em] text-pod-accent">
                    {stage.badge}
                  </span>
                  <h2 className="mt-2 font-heading text-2xl font-medium text-white">
                    {stage.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-dark">{stage.summary}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-white/10">
                  <Link
                    href={stage.productHref}
                    className="inline-flex items-center gap-2 font-heading text-xs font-medium text-pod-accent hover:text-white"
                  >
                    <span>{stage.productLabel}</span>
                    <ArrowRight strokeWidth={1.5} className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={wrapperRef}
      aria-label="QurA-I & Thynx Labs 3D product use-case showcase"
      className="relative h-[300vh] bg-navy pt-16"
    >
      <div
        id="concept-sequence-viewport"
        data-tier={tier ?? 'pending'}
        data-canvas-ready={canvasReady ? 'true' : 'false'}
        data-active-stage={activeStage}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`sticky top-16 flex h-[calc(100vh-4rem)] w-full flex-col justify-between overflow-hidden transition-colors duration-300 ${
          isLightStage ? 'bg-offwhite text-charcoal' : 'bg-navy text-white'
        }`}
      >
        {/* Interactive Three.js 3D Scene */}
        {showCanvas && (
          <div
            className={`absolute inset-0 z-10 transition-opacity duration-300 ${
              canvasReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <LazyConceptCanvas
              tier={tier}
              scrollProgressRef={scrollProgressRef}
              pointerRef={pointerRef}
              forcedStage={forcedStage}
              onFirstFrame={handleFirstFrame}
              onStageChange={setActiveStage}
            />
          </div>
        )}

        {/* SSR-crawlable use-case narrative */}
        <div className="sr-only">
          {stages.map((stage) => (
            <div key={stage.id}>
              <h2>
                {stage.badge}: {stage.title}
              </h2>
              <p>{stage.summary}</p>
              <ul>
                {stage.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Top HUD narrative card & use-case step selector */}
        <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-7xl flex-col justify-between gap-4 px-4 pt-6 sm:flex-row sm:items-start sm:px-6 lg:px-8">
          <div className="pointer-events-auto max-w-md rounded-xl border border-white/15 bg-navy/92 p-5 text-white shadow-xl backdrop-blur-md">
            <span className="font-heading text-xs font-medium uppercase tracking-[0.12em] text-pod-accent">
              {currentStage.badge}
            </span>
            <h2
              data-testid="concept-stage-heading"
              className="mt-1.5 font-heading text-xl font-medium text-white sm:text-2xl"
            >
              {currentStage.title}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-dark sm:text-sm">
              {currentStage.summary}
            </p>
            <ul className="mt-3 space-y-1 border-t border-white/10 pt-3 text-xs text-white/90">
              {currentStage.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-0.5 text-pod-accent" aria-hidden="true">
                    —
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3.5">
              <Link
                href={currentStage.productHref}
                className="inline-flex items-center gap-1.5 font-heading text-xs font-medium text-pod-accent transition-colors duration-150 hover:text-white"
              >
                <span>{currentStage.productLabel}</span>
                <ArrowRight strokeWidth={1.5} className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Select 3D use-case stage"
            className="pointer-events-auto flex w-fit gap-1.5 rounded-lg border border-white/15 bg-navy/92 p-1 text-white backdrop-blur-md"
          >
            {stages.map((stage, idx) => (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={idx === activeStage}
                aria-label={`Stage ${stage.step}: ${stage.title}`}
                onClick={() => {
                  if (typeof forcedStage === 'number') {
                    setForcedStage(idx);
                    setActiveStage(idx);
                    return;
                  }
                  if (wrapperRef.current) {
                    const top = wrapperRef.current.offsetTop;
                    const height = wrapperRef.current.offsetHeight - window.innerHeight;
                    const targetRatio = [0.06, 0.34, 0.62, 0.92][idx] ?? 0;
                    window.scrollTo({ top: top + height * targetRatio, behavior: 'smooth' });
                  }
                }}
                className={`min-h-9 min-w-9 rounded px-2.5 py-1.5 font-mono text-xs tabular-nums transition-colors duration-150 ${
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

        {/* Bottom indicator bar */}
        <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 pb-5 sm:px-6 lg:px-8">
          <span className="rounded bg-navy/80 px-2.5 py-1 font-heading text-[11px] font-medium text-white backdrop-blur-sm">
            {conceptCaption}
          </span>
          <span className="rounded bg-navy/80 px-2.5 py-1 font-heading text-[11px] font-medium text-muted-dark backdrop-blur-sm">
            Scroll to explore use cases
          </span>
        </div>
      </div>
    </section>
  );
}
