'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowRight, ArrowUp } from 'lucide-react';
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
 * Full-page 4-stage interactive scroll showcase depicting real-world QurA-I & Thynx Labs
 * deployment topologies. Scrubs smoothly via GSAP ScrollTrigger across 440vh without leaving
 * the full-viewport 3D stage; falls back to an editorial overview on Static / Reduced Motion tiers.
 */
export function ConceptSequenceStage({
  stages,
  conceptCaption,
}: ConceptSequenceStageProps) {
  const tier = useCapabilityTier();
  const [canvasReady, setCanvasReady] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [forcedStage, setForcedStage] = useState<number | undefined>(undefined);
  const [scrollPct, setScrollPct] = useState(0);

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
          setScrollPct(Math.round(([0.05, 0.36, 0.62, 0.9][parsed] ?? 0) * 100));
          wrapperRef.current?.scrollIntoView({ behavior: 'auto' });
        }
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [stages.length]);

  useEffect(() => {
    if (!tier || tier === 'static' || typeof forcedStage === 'number') return;

    const updateProgress = () => {
      if (!wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const raw = Math.max(0, Math.min(1, -rect.top / scrollable));
      scrollProgressRef.current = raw;
      setScrollPct(Math.round(raw * 100));
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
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
      <section aria-label="Product use cases overview" className="min-h-screen bg-navy pb-20 pt-24 text-white sm:pt-28">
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
                  <ul className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-xs text-white/90">
                    {stage.highlights.map((item) => (
                      <li key={item}>— {item}</li>
                    ))}
                  </ul>
                </div>
                <div className="mt-5 border-t border-white/10 pt-4">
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
      id="concept-sequence-stage"
      ref={wrapperRef}
      aria-label="QurA-I & Thynx Labs 3D product use-case showcase"
      className="relative h-[440vh] bg-navy pt-16"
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

        {/* Top HUD synchronized narrative overlay & stage controller */}
        <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-7xl flex-col justify-between gap-4 px-4 pt-6 sm:flex-row sm:items-start sm:px-6 lg:px-8">
          <div className="pointer-events-auto max-w-md overflow-hidden rounded-xl border border-white/15 bg-navy/92 text-white shadow-2xl backdrop-blur-md">
            {/* Scroll progression accent bar */}
            <div className="h-0.5 w-full bg-white/10">
              <div
                className="h-full bg-pod-accent transition-[width] duration-150"
                style={{ width: `${Math.max(8, scrollPct)}%` }}
              />
            </div>

            <div className="p-5">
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
              <ul className="mt-3.5 space-y-1.5 border-t border-white/10 pt-3 text-xs text-white/90">
                {currentStage.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-0.5 text-pod-accent" aria-hidden="true">
                      —
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
                <Link
                  href={currentStage.productHref}
                  className="inline-flex items-center gap-1.5 font-heading text-xs font-medium text-pod-accent transition-colors duration-150 hover:text-white"
                >
                  <span>{currentStage.productLabel}</span>
                  <ArrowRight strokeWidth={1.5} className="h-3.5 w-3.5" />
                </Link>
                <span className="font-mono text-[11px] tabular-nums text-muted-dark">
                  {String(activeStage + 1).padStart(2, '0')} / {String(stages.length).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>

          <div className="pointer-events-auto flex w-fit items-center gap-1.5 rounded-lg border border-white/15 bg-navy/92 p-1 text-white backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label="Back to showcase film"
              className="inline-flex min-h-9 items-center gap-1 rounded px-2.5 py-1.5 font-heading text-xs font-medium text-pod-accent transition-colors duration-150 hover:bg-white/10 hover:text-white"
            >
              <ArrowUp strokeWidth={1.6} className="h-3.5 w-3.5" />
              <span>Film</span>
            </button>
            <div role="tablist" aria-label="Select 3D use-case stage" className="flex gap-1.5">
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
                      setScrollPct(Math.round(([0.05, 0.36, 0.62, 0.9][idx] ?? 0) * 100));
                      return;
                    }
                    if (wrapperRef.current) {
                      const top = wrapperRef.current.offsetTop;
                      const height = wrapperRef.current.offsetHeight - window.innerHeight;
                      const targetRatio = [0.05, 0.36, 0.62, 0.9][idx] ?? 0;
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
        </div>

        {/* Bottom status bar */}
        <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 pb-5 sm:px-6 lg:px-8">
          <span className="rounded bg-navy/85 px-2.5 py-1 font-heading text-[11px] font-medium text-white backdrop-blur-sm">
            {conceptCaption}
          </span>
          <span className="rounded bg-navy/85 px-2.5 py-1 font-heading text-[11px] font-medium text-muted-dark backdrop-blur-sm">
            Scroll to explore 3D use cases
          </span>
        </div>
      </div>
    </section>
  );
}
