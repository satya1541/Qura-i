'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { QuraMoveContent } from '@/lib/content';
import { useCapabilityTier } from '@/components/3d/capability-tier';

const CINEMA_EASE = [0.22, 1, 0.36, 1] as const;

interface MoveScrollExperienceProps {
  hero: QuraMoveContent['hero'];
  parentAssociation: string;
  scrollExperience: QuraMoveContent['scrollExperience'];
}

/**
 * Full-viewport auto-play tour for QurA-I Move.
 * - Plays the 21s clinical van walkthrough automatically on arrival with live chapter sync.
 * - Locks vertical page scrolling on motion-capable tiers until the full tour finishes so
 *   visitors experience all 4 clinical zones without manual scrubbing.
 * - Upon completion, unlocks scroll and smoothly scrolls down to #clinical-zones.
 * - Falls back cleanly on static / reduced-motion tiers with unrestricted scroll.
 */
export function MoveScrollExperience({
  hero,
  parentAssociation,
  scrollExperience,
}: MoveScrollExperienceProps) {
  const tier = useCapabilityTier();
  const allowMotion = tier === 'high' || tier === 'mid';

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const autoScrollTimerRef = useRef<number | null>(null);
  const isScrollLockedRef = useRef(false);

  const [videoReady, setVideoReady] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [videoProgress, setVideoProgress] = useState(0);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [tourCompleted, setTourCompleted] = useState(false);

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

  // Unlock if user landed directly on a deeper anchor hash (#clinical-zones / #move-enquiry)
  useEffect(() => {
    if (!allowMotion) return;
    const syncHash = () => {
      if (window.location.hash === '#clinical-zones' || window.location.hash === '#move-enquiry') {
        setTourCompleted(true);
      }
    };
    const raf = window.requestAnimationFrame(syncHash);
    window.addEventListener('hashchange', syncHash);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('hashchange', syncHash);
    };
  }, [allowMotion]);

  // Lock page vertical scroll while the mandatory first-pass auto-play tour runs
  useEffect(() => {
    if (!allowMotion || tourCompleted) {
      isScrollLockedRef.current = false;
      return;
    }
    if (window.location.hash === '#clinical-zones' || window.location.hash === '#move-enquiry') {
      isScrollLockedRef.current = false;
      return;
    }

    isScrollLockedRef.current = true;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.dataset.scrollLocked = 'true';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    window.scrollTo({ top: 0, behavior: 'instant' });

    const preventWheelOrTouch = (e: Event) => {
      if (isScrollLockedRef.current) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    const preventScrollKeys = (e: KeyboardEvent) => {
      if (!isScrollLockedRef.current) return;
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    const clampToTop = () => {
      if (isScrollLockedRef.current && window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };

    window.addEventListener('wheel', preventWheelOrTouch, { passive: false, capture: true });
    window.addEventListener('touchmove', preventWheelOrTouch, { passive: false, capture: true });
    window.addEventListener('keydown', preventScrollKeys, { capture: true });
    window.addEventListener('scroll', clampToTop, { passive: true });

    return () => {
      isScrollLockedRef.current = false;
      delete document.documentElement.dataset.scrollLocked;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener('wheel', preventWheelOrTouch, { capture: true });
      window.removeEventListener('touchmove', preventWheelOrTouch, { capture: true });
      window.removeEventListener('keydown', preventScrollKeys, { capture: true });
      window.removeEventListener('scroll', clampToTop);
    };
  }, [allowMotion, tourCompleted]);

  // Ensure playback starts automatically once the video element mounts
  useEffect(() => {
    if (!allowMotion) return;
    const vid = videoRef.current;
    if (!vid) return;

    vid.muted = true;
    vid.defaultMuted = true;
    void vid.play().then(
      () => {
        setAutoPlaying(true);
      },
      () => {
        // Fallback if browser blocks muted autoplay: unlock scroll rather than stranding user
        setAutoPlaying(false);
        setTourCompleted(true);
      },
    );

    return () => {
      if (autoScrollTimerRef.current !== null) {
        window.clearTimeout(autoScrollTimerRef.current);
      }
    };
  }, [allowMotion]);

  const handleVideoTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || !vid.duration || !Number.isFinite(vid.duration)) return;
    const progress = Math.min(1, Math.max(0, vid.currentTime / vid.duration));
    setVideoProgress(progress);
    setActiveChapter(resolveChapterIndex(progress));
  };

  const handleVideoEnded = () => {
    isScrollLockedRef.current = false;
    delete document.documentElement.dataset.scrollLocked;
    setAutoPlaying(false);
    setVideoProgress(1);
    setActiveChapter(chapters.length - 1);
    setTourCompleted(true);

    // Clear overflow locks synchronously before scheduling smooth scroll to section 02
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';

    autoScrollTimerRef.current = window.setTimeout(() => {
      document.getElementById('clinical-zones')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 260);
  };

  const handleVideoError = () => {
    isScrollLockedRef.current = false;
    delete document.documentElement.dataset.scrollLocked;
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    setTourCompleted(true);
    setAutoPlaying(false);
  };

  const currentChapter = chapters[activeChapter] ?? chapters[0];

  // Static tier / prefers-reduced-motion fallback: unrestricted static cards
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
      id="move-scroll-walkthrough"
      data-tier={tier ?? 'pending'}
      data-video-ready={videoReady ? 'true' : 'false'}
      data-active-chapter={currentChapter.id}
      data-playing={autoPlaying ? 'true' : 'false'}
      data-tour-completed={tourCompleted ? 'true' : 'false'}
      data-scroll-locked={allowMotion && !tourCompleted ? 'true' : 'false'}
      aria-label="QurA-I Move guided auto-play walkthrough"
      className="relative h-[100dvh] w-full overflow-hidden bg-navy-deep text-white"
    >
      {allowMotion && (
        <video
          ref={videoRef}
          src={scrollExperience.videoSrc}
          poster={scrollExperience.posterSrc}
          autoPlay
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => {
            setVideoReady(true);
            const vid = videoRef.current;
            if (vid && vid.paused && !vid.ended && !tourCompleted) {
              vid.muted = true;
              void vid.play().then(
                () => setAutoPlaying(true),
                () => undefined,
              );
            }
          }}
          onPlay={() => setAutoPlaying(true)}
          onPause={() => setAutoPlaying(false)}
          onTimeUpdate={handleVideoTimeUpdate}
          onEnded={handleVideoEnded}
          onError={handleVideoError}
          className="absolute inset-0 z-10 h-full w-full object-cover object-center"
        />
      )}

      {/* Instant LCP poster layer until video decodes its initial frame */}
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

      {/* Bottom & left cinema vignette gradients so borderless typography reads cleanly over bright frames */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-25 bg-gradient-to-t from-navy-deep/90 via-navy-deep/35 to-navy-deep/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-25 w-full bg-gradient-to-r from-navy-deep/80 via-navy-deep/35 to-transparent lg:w-[62%]"
      />

      {/* Top controls aligned below fixed navbar */}
      <div className="pointer-events-none absolute inset-x-4 top-20 z-30 mx-auto flex max-w-7xl items-center justify-between gap-4 sm:inset-x-6 lg:inset-x-8">
        <div className="pointer-events-auto hidden items-center gap-3 rounded-lg border border-white/15 bg-navy/75 px-3 py-1.5 backdrop-blur-md sm:inline-flex">
          <span className="font-mono text-xs text-pod-accent">{parentAssociation}</span>
        </div>

        <div className="pointer-events-auto ml-auto flex items-center gap-2">
          <a
            href={hero.primaryCta.href}
            onClick={() => {
              isScrollLockedRef.current = false;
              delete document.documentElement.dataset.scrollLocked;
              document.documentElement.style.overflow = '';
              document.body.style.overflow = '';
              setTourCompleted(true);
            }}
            className="inline-flex h-9 items-center rounded-lg bg-offwhite px-3.5 font-heading text-xs font-medium text-navy transition-colors duration-150 hover:bg-white"
          >
            Enquire
          </a>
        </div>
      </div>

      {/* Bottom Cinematic Lower-Third Typography Overlay */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 pb-10 pt-16 sm:pb-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <AnimatePresence>
              {activeChapter === 0 && (
                <motion.div
                  key="move-cinema-hero-title"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14, filter: 'blur(3px)' }}
                  transition={{ duration: 0.65, ease: CINEMA_EASE }}
                  className="mb-7"
                >
                  <motion.p
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, ease: CINEMA_EASE }}
                    className="font-heading text-xs font-medium uppercase tracking-[0.22em] text-pod-accent drop-shadow-[0_2px_10px_rgba(6,13,31,0.8)]"
                  >
                    {hero.eyebrow}
                  </motion.p>
                  <div className="mt-2.5 overflow-hidden">
                    <motion.h1
                      initial={{ opacity: 0, y: 28 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.75, delay: 0.08, ease: CINEMA_EASE }}
                      className="font-heading text-3xl font-medium leading-[1.06] tracking-[-0.02em] text-white drop-shadow-[0_4px_24px_rgba(6,13,31,0.85)] sm:text-5xl lg:text-[3.5rem]"
                    >
                      {hero.heading}
                    </motion.h1>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Staggered Scene Caption Reveal (borderless film lower-third) */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentChapter.id}
                data-cinema-chapter={currentChapter.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -10, filter: 'blur(3px)', transition: { duration: 0.28, ease: CINEMA_EASE } }}
                transition={{ duration: 0.35, ease: CINEMA_EASE }}
              >
                <div className="flex items-center gap-3">
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.45, ease: CINEMA_EASE }}
                    className="h-[2px] w-8 origin-left bg-pod-accent"
                  />
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45, delay: 0.04, ease: CINEMA_EASE }}
                    className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-pod-accent drop-shadow-[0_2px_10px_rgba(6,13,31,0.85)]"
                  >
                    <span>{`${currentChapter.step} / 0${chapters.length}`}</span>
                    <span aria-hidden="true" className="text-white/40">
                      ·
                    </span>
                    <span>{currentChapter.eyebrow}</span>
                  </motion.div>
                </div>

                <motion.h2
                  initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.6, delay: 0.1, ease: CINEMA_EASE }}
                  className="mt-3 font-heading text-xl font-medium leading-snug text-white drop-shadow-[0_3px_18px_rgba(6,13,31,0.85)] sm:text-2xl"
                >
                  {currentChapter.title}
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.2, ease: CINEMA_EASE }}
                  className="mt-2 max-w-xl text-sm leading-relaxed text-white/80 drop-shadow-[0_2px_12px_rgba(6,13,31,0.85)] sm:text-base"
                >
                  {currentChapter.summary}
                </motion.p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Subtle ambient 2px film progression filament along the bottom frame edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[2px] bg-white/10"
      >
        <div
          className="h-full origin-left bg-pod-accent/85 transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${Math.max(0.02, videoProgress)})` }}
        />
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
