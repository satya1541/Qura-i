'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, Pause, Play } from 'lucide-react';
import type { QuraMoveContent } from '@/lib/content';
import { useCapabilityTier } from '@/components/3d/capability-tier';

interface MoveScrollExperienceProps {
  hero: QuraMoveContent['hero'];
  parentAssociation: string;
  scrollExperience: QuraMoveContent['scrollExperience'];
}

/**
 * Apple-style full-viewport scroll-scrubbed walkthrough for QurA-I Move.
 * - Scrubs through a dense-keyframe 21s MP4 synced via GSAP ScrollTrigger and a non-blocking
 *   requestAnimationFrame seek loop so scrolling forward and backward stays responsive.
 * - Offers chapter quick-jump controls and optional auto-play tour toggle.
 * - Falls back cleanly on static / reduced-motion tiers to 4 static WebP chapter posters.
 */
export function MoveScrollExperience({
  hero,
  parentAssociation,
  scrollExperience,
}: MoveScrollExperienceProps) {
  const tier = useCapabilityTier();
  const allowMotion = tier === 'high' || tier === 'mid';

  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const desiredProgressRef = useRef(0);
  const scrubRafRef = useRef(0);
  const autoPlayRef = useRef(false);

  const [videoReady, setVideoReady] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [autoPlaying, setAutoPlaying] = useState(false);

  const chapters = scrollExperience.chapters;

  const resolveChapterIndex = useCallback(
    (progress: number) => {
      const idx = chapters.findIndex(
        (ch, i) =>
          (progress >= ch.startProgress && progress < ch.endProgress) ||
          (i === chapters.length - 1 && progress >= ch.startProgress),
      );
      return idx >= 0 ? idx : 0;
    },
    [chapters],
  );

  const scheduleVideoSeek = useCallback(() => {
    if (scrubRafRef.current) return;

    const tick = () => {
      scrubRafRef.current = 0;
      const vid = videoRef.current;
      if (!vid || autoPlayRef.current) return;

      const duration = vid.duration;
      if (Number.isFinite(duration) && duration > 0) {
        const targetTime = Math.min(
          Math.max(0, desiredProgressRef.current * (duration - 0.04)),
          duration - 0.04,
        );
        const diff = Math.abs(vid.currentTime - targetTime);
        if (vid.seeking) return;
        if (diff > 0.025) {
          vid.currentTime = targetTime;
        }
        if (diff > 0.03) {
          scrubRafRef.current = window.requestAnimationFrame(tick);
        }
      }
    };

    scrubRafRef.current = window.requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    if (!allowMotion) return;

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
        scrub: true,
        onUpdate: (self) => {
          // Switching back to manual scroll stops auto-play tour cleanly
          if (autoPlayRef.current) {
            autoPlayRef.current = false;
            videoRef.current?.pause();
            setAutoPlaying(false);
          }
          desiredProgressRef.current = self.progress;
          setProgressPct(Math.round(self.progress * 100));
          setActiveChapter(resolveChapterIndex(self.progress));
          scheduleVideoSeek();
        },
      });
      cleanupTrigger = () => trigger.kill();
    })();

    return () => {
      cancelled = true;
      cleanupTrigger?.();
      if (scrubRafRef.current) {
        window.cancelAnimationFrame(scrubRafRef.current);
        scrubRafRef.current = 0;
      }
    };
  }, [allowMotion, resolveChapterIndex, scheduleVideoSeek]);

  const jumpToChapter = (idx: number) => {
    const ch = chapters[idx];
    const wrapper = wrapperRef.current;
    if (!ch || !wrapper) return;

    const midProgress = idx === 0 ? 0.02 : (ch.startProgress + ch.endProgress) / 2;
    const rect = wrapper.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, wrapper.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: docTop + midProgress * scrollable,
      behavior: 'smooth',
    });
  };

  const toggleAutoPlay = () => {
    const vid = videoRef.current;
    if (!vid) return;

    if (autoPlayRef.current) {
      autoPlayRef.current = false;
      vid.pause();
      setAutoPlaying(false);
      return;
    }

    autoPlayRef.current = true;
    setAutoPlaying(true);
    if (vid.currentTime >= (vid.duration || 21) - 0.15) {
      vid.currentTime = 0;
    }
    void vid.play().catch(() => {
      autoPlayRef.current = false;
      setAutoPlaying(false);
    });
  };

  const handleVideoTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || !autoPlayRef.current || !vid.duration) return;
    const progress = Math.min(1, Math.max(0, vid.currentTime / vid.duration));
    desiredProgressRef.current = progress;
    setProgressPct(Math.round(progress * 100));
    setActiveChapter(resolveChapterIndex(progress));
  };

  const currentChapter = chapters[activeChapter] ?? chapters[0];

  // Static tier / prefers-reduced-motion fallback: crisp editorial cards with chapter posters
  if (tier === 'static') {
    return (
      <section aria-label="QurA-I Move mobile clinical walkthrough" className="bg-navy pb-16 pt-24 text-white sm:pt-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl pb-12">
            <p className="font-heading text-xs font-medium uppercase tracking-[0.14em] text-pod-accent">
              {hero.eyebrow}
            </p>
            <h1 className="mt-3 font-heading text-4xl font-medium tracking-tight text-white sm:text-5xl">
              {hero.heading}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-dark sm:text-lg">
              {hero.description}
            </p>
          </div>

          <div className="space-y-10">
            {chapters.map((ch, idx) => (
              <div
                key={ch.id}
                data-chapter-id={ch.id}
                className="grid items-center gap-8 border-t border-white/10 pt-10 lg:grid-cols-12"
              >
                <div className="lg:col-span-5">
                  <span className="font-mono text-xs text-pod-accent">
                    {`CHAPTER ${ch.step} · ${ch.eyebrow}`}
                  </span>
                  <h2 className="mt-2 font-heading text-2xl font-medium text-white">
                    {ch.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-dark">{ch.summary}</p>
                </div>
                <div className="lg:col-span-7">
                  <div className="relative aspect-video overflow-hidden rounded-xl border border-white/10 bg-navy-deep">
                    <Image
                      src={ch.posterSrc}
                      alt={ch.posterAlt}
                      fill
                      priority={idx === 0}
                      sizes="(max-width: 1023px) 100vw, 58vw"
                      className="object-cover"
                    />
                  </div>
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
      id="move-scroll-walkthrough"
      data-tier={tier ?? 'pending'}
      data-video-ready={videoReady ? 'true' : 'false'}
      data-active-chapter={currentChapter.id}
      aria-label="QurA-I Move immersive scroll walkthrough"
      className="relative min-h-[340vh] bg-navy-deep text-white"
    >
      {/* Sticky full-viewport cinema canvas (never wrap in overflow-hidden ancestor) */}
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-navy-deep">
        {allowMotion && (
          <video
            ref={videoRef}
            src={scrollExperience.videoSrc}
            poster={scrollExperience.posterSrc}
            muted
            playsInline
            loop={autoPlaying}
            preload="auto"
            aria-hidden="true"
            onLoadedData={() => setVideoReady(true)}
            onCanPlay={() => setVideoReady(true)}
            onSeeked={scheduleVideoSeek}
            onTimeUpdate={handleVideoTimeUpdate}
            className="absolute inset-0 z-10 h-full w-full object-cover object-center"
          />
        )}

        {/* Instant LCP poster layer until dense-keyframe video buffer completes initial decode */}
        <div
          className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-500 ${
            allowMotion && videoReady ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <Image
            src={scrollExperience.posterSrc}
            alt={scrollExperience.posterAlt}
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>

        {/* Left & bottom dark editorial feathering keeping the central clinic view luminous */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-25 bg-gradient-to-t from-navy-deep/90 via-navy-deep/20 to-navy-deep/45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-25 w-full bg-gradient-to-r from-navy-deep/75 via-navy-deep/25 to-transparent lg:w-[56%]"
        />

        {/* Top-right auto-play toggle & progress readout aligned below fixed navbar */}
        <div className="pointer-events-none absolute inset-x-4 top-20 z-30 mx-auto flex max-w-7xl items-center justify-between gap-4 sm:inset-x-6 lg:inset-x-8">
          <div className="pointer-events-auto hidden items-center gap-3 rounded-lg border border-white/15 bg-navy/75 px-3 py-1.5 backdrop-blur-md sm:inline-flex">
            <span className="font-mono text-xs text-pod-accent">{parentAssociation}</span>
          </div>

          <div className="pointer-events-auto ml-auto flex items-center gap-2">
            {allowMotion && (
              <button
                type="button"
                onClick={toggleAutoPlay}
                aria-pressed={autoPlaying}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/15 bg-navy/80 px-3.5 font-heading text-xs font-medium text-white backdrop-blur-md transition-colors duration-150 hover:border-pod-accent"
              >
                {autoPlaying ? (
                  <>
                    <Pause strokeWidth={1.6} className="h-3.5 w-3.5 text-pod-accent" />
                    <span>Pause tour</span>
                  </>
                ) : (
                  <>
                    <Play strokeWidth={1.6} className="h-3.5 w-3.5 text-pod-accent" />
                    <span>Auto-play tour</span>
                  </>
                )}
              </button>
            )}
            <a
              href={hero.primaryCta.href}
              className="inline-flex h-9 items-center rounded-lg bg-offwhite px-3.5 font-heading text-xs font-medium text-navy transition-colors duration-150 hover:bg-white"
            >
              Enquire
            </a>
          </div>
        </div>

        {/* Bottom HUD: Hero Title on Chapter 01 + Dynamic Chapter Narrative & Scrubber Bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 pb-6 pt-12 sm:pb-10">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-end lg:px-8">
            <div className="pointer-events-auto max-w-xl">
              {activeChapter === 0 && (
                <div className="mb-4">
                  <p className="font-heading text-xs font-medium uppercase tracking-[0.14em] text-pod-accent">
                    {hero.eyebrow}
                  </p>
                  <h1 className="mt-2 font-heading text-3xl font-medium leading-[1.08] tracking-tight text-white sm:text-5xl">
                    {hero.heading}
                  </h1>
                </div>
              )}

              <div className="rounded-xl border border-white/12 bg-navy/80 p-4 backdrop-blur-md sm:p-5">
                <div className="flex items-center gap-2.5 font-mono text-xs text-pod-accent">
                  <span>{`CHAPTER ${currentChapter.step} / 0${chapters.length}`}</span>
                  <span aria-hidden="true" className="text-white/30">
                    ·
                  </span>
                  <span>{currentChapter.eyebrow}</span>
                </div>
                <h2 className="mt-1.5 font-heading text-lg font-medium text-white sm:text-xl">
                  {currentChapter.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-dark">
                  {currentChapter.summary}
                </p>
              </div>
            </div>

            {/* Interactive Chapter Switcher & Scroll Progress Indicator */}
            <div className="pointer-events-auto flex flex-col gap-3 rounded-xl border border-white/12 bg-navy/80 p-4 backdrop-blur-md lg:w-72">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-muted-dark">Scroll walkthrough</span>
                <span className="tabular-nums text-white">{`${progressPct}%`}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-pod-accent transition-[width] duration-100"
                  style={{ width: `${Math.max(4, progressPct)}%` }}
                />
              </div>
              <div
                role="group"
                aria-label="Jump to QurA-I Move chapter"
                className="grid grid-cols-4 gap-1.5"
              >
                {chapters.map((ch, idx) => {
                  const active = idx === activeChapter;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      data-jump-chapter={ch.id}
                      aria-pressed={active}
                      onClick={() => jumpToChapter(idx)}
                      className={`rounded-md py-1.5 font-mono text-xs font-medium transition-colors duration-150 ${
                        active
                          ? 'bg-pod-accent text-navy'
                          : 'border border-white/12 bg-navy-elevated/60 text-muted-dark hover:border-white/30 hover:text-white'
                      }`}
                    >
                      {ch.step}
                    </button>
                  );
                })}
              </div>
              <a
                href="#clinical-zones"
                className="inline-flex items-center justify-between pt-1 font-heading text-xs font-medium text-pod-accent hover:text-white"
              >
                <span>Skip to technical specs</span>
                <ArrowDown strokeWidth={1.6} className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Screen-reader full transcript of all 4 chapters */}
      <div className="sr-only">
        {chapters.map((ch) => (
          <div key={ch.id}>
            <h2>{`${ch.step} ${ch.title}`}</h2>
            <p>{ch.summary}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
