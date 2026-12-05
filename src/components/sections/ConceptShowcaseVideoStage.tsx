'use client';

import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, Volume2, VolumeX } from 'lucide-react';
import type { ConceptContent } from '@/lib/content';
import { useCapabilityTier } from '@/components/3d/capability-tier';

interface ConceptShowcaseVideoStageProps {
  video: ConceptContent['showcaseVideo'];
}

/**
 * Full-viewport borderless cinema stage on /concept for the 90s QurA-I & QurA-Pod showcase film.
 * - Plays with audio ON whenever the user is on /concept with an active tab (falling back cleanly to
 *   muted autoplay on cold loads without prior gesture and immediately unmuting on first interaction).
 * - Immediately pauses video and silences audio whenever switching browser tabs, leaving /concept,
 *   or navigating to another page, and resumes with audio when returning.
 */
export function ConceptShowcaseVideoStage({ video }: ConceptShowcaseVideoStageProps) {
  const pathname = usePathname();
  const tier = useCapabilityTier();
  const allowMotion = tier === 'high' || tier === 'mid';

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const userManuallyMutedRef = useRef(false);
  const userPausedRef = useRef(false);
  const autoPausedByVisibilityRef = useRef(false);
  // Tracks programmatic el.muted assignments so the async DOM volumechange event never poisons userManuallyMutedRef.
  const expectedMutedRef = useRef<boolean | null>(null);
  const onConceptRouteRef = useRef(pathname === '/concept');

  const [isMuted, setIsMuted] = useState(false);
  const [needsGestureForAudio, setNeedsGestureForAudio] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const trimmedSrc = video.videoSrc.trim();
  const hasStream = trimmedSrc.length > 0 && !videoError;
  const isOnConceptRoute = pathname === '/concept';

  const setElementMuted = useCallback((el: HTMLVideoElement, nextMuted: boolean) => {
    expectedMutedRef.current = nextMuted;
    el.muted = nextMuted;
  }, []);

  const startPlaybackWithAudioPreference = useCallback(async () => {
    const el = videoRef.current;
    if (
      !el ||
      !hasStream ||
      !allowMotion ||
      document.hidden ||
      !onConceptRouteRef.current ||
      userPausedRef.current
    ) {
      return;
    }

    el.volume = 1;
    const targetMuted = userManuallyMutedRef.current;
    setElementMuted(el, targetMuted);

    try {
      await el.play();
      setIsMuted(el.muted);
      if (!el.muted) {
        setNeedsGestureForAudio(false);
      }
    } catch {
      // Browser autoplay policy blocked unmuted playback on cold load before user interaction:
      // keep video running silently and unmute on the first click/tap/keypress anywhere on the page.
      if (!userManuallyMutedRef.current) {
        setElementMuted(el, true);
        setIsMuted(true);
        setNeedsGestureForAudio(true);
        try {
          await el.play();
        } catch {
          // Poster remains visible cleanly until the user interacts or presses Play.
        }
      }
    }
  }, [hasStream, allowMotion, setElementMuted]);

  // Keep route state synced and immediately pause video + audio when leaving /concept.
  useEffect(() => {
    onConceptRouteRef.current = isOnConceptRoute;
    const el = videoRef.current;
    if (!el) return;

    if (!isOnConceptRoute) {
      autoPausedByVisibilityRef.current = true;
      el.pause();
      setElementMuted(el, true);
      return;
    }

    if (hasStream && allowMotion) {
      autoPausedByVisibilityRef.current = false;
      void startPlaybackWithAudioPreference();
    }
  }, [isOnConceptRoute, hasStream, allowMotion, startPlaybackWithAudioPreference, setElementMuted]);

  // Pause video & silence audio on tab switch / pagehide / unmount; resume + unlock audio when active.
  useEffect(() => {
    if (!hasStream) return;
    const activeVideo = videoRef.current;

    const handleVisibilityChange = () => {
      const el = videoRef.current;
      if (!el) return;

      if (document.hidden || !onConceptRouteRef.current) {
        if (!el.paused || !el.muted) {
          autoPausedByVisibilityRef.current = true;
          el.pause();
          setElementMuted(el, true);
        }
      } else if (allowMotion && !userPausedRef.current) {
        autoPausedByVisibilityRef.current = false;
        void startPlaybackWithAudioPreference();
      }
    };

    const handlePageHide = () => {
      const el = videoRef.current;
      if (!el) return;
      autoPausedByVisibilityRef.current = true;
      el.pause();
      setElementMuted(el, true);
    };

    const handleFirstInteraction = (e: Event) => {
      if (e.target instanceof Element && e.target.closest('[data-sound-toggle="true"]')) {
        return;
      }
      const el = videoRef.current;
      if (
        !el ||
        document.hidden ||
        !onConceptRouteRef.current ||
        userManuallyMutedRef.current
      ) {
        return;
      }

      if (el.muted) {
        el.volume = 1;
        setElementMuted(el, false);
        setIsMuted(false);
        setNeedsGestureForAudio(false);
      }
      if (el.paused && !userPausedRef.current) {
        void el.play().catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);

      if (activeVideo) {
        autoPausedByVisibilityRef.current = true;
        activeVideo.pause();
        expectedMutedRef.current = true;
        activeVideo.muted = true;
      }
    };
  }, [hasStream, allowMotion, startPlaybackWithAudioPreference, setElementMuted]);

  const handleToggleSound = () => {
    const el = videoRef.current;
    const nextMuted = !isMuted;
    userManuallyMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    setNeedsGestureForAudio(false);
    if (el) {
      el.volume = 1;
      setElementMuted(el, nextMuted);
      if (!nextMuted && el.paused) {
        userPausedRef.current = false;
        void el.play().catch(() => {});
      }
    }
  };

  const handleJumpTo3D = () => {
    document.getElementById('concept-sequence-stage')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="concept-film-stage"
      aria-label={video.title}
      data-video-active={hasStream ? 'true' : 'false'}
      data-video-ready={hasStream && videoReady ? 'true' : 'false'}
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-navy pt-20 pb-6 text-white sm:pt-24 sm:pb-8"
    >
      {/* Top Cinema Header & Controls */}
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-heading text-xs font-medium tracking-wide text-pod-accent">
              {video.eyebrow}
            </span>
            <span className="h-3 w-px bg-white/20" aria-hidden="true" />
            <span className="font-mono text-[11px] tabular-nums text-muted-dark">
              {video.durationLabel}
            </span>
          </div>
          <h2 className="mt-1 font-heading text-lg font-medium text-white sm:text-2xl">
            {video.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {hasStream && (
            <button
              type="button"
              data-sound-toggle="true"
              onClick={handleToggleSound}
              aria-pressed={!isMuted}
              aria-label={isMuted ? 'Unmute showcase video' : 'Mute showcase video'}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 bg-navy-elevated/85 px-3.5 py-2 font-heading text-xs font-medium text-white transition-colors duration-150 hover:border-pod-accent hover:bg-navy-elevated"
            >
              {isMuted ? (
                <VolumeX strokeWidth={1.6} className="h-4 w-4 text-pod-accent" />
              ) : (
                <Volume2 strokeWidth={1.6} className="h-4 w-4 text-pod-accent" />
              )}
              <span>
                {isMuted
                  ? needsGestureForAudio
                    ? 'Tap anywhere for sound'
                    : 'Sound muted'
                  : 'Sound on'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={handleJumpTo3D}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-offwhite px-3.5 py-2 font-heading text-xs font-medium text-navy transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.98]"
          >
            <span>Explore 3D models</span>
            <ArrowDown strokeWidth={1.6} className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Borderless exact-16:9 video container with zero sidebars */}
      <div className="mx-auto my-6 flex w-full max-w-7xl items-center justify-center px-4 sm:my-auto sm:flex-1 sm:px-6 lg:px-8">
        <div className="relative aspect-video w-full max-w-[min(100%,calc((100dvh-13.5rem)*16/9))] overflow-hidden">
          {hasStream && (
            <video
              ref={videoRef}
              src={trimmedSrc}
              poster={video.posterSrc}
              loop
              playsInline
              controls
              preload="metadata"
              onLoadedData={() => {
                setVideoReady(true);
                if (allowMotion) {
                  void startPlaybackWithAudioPreference();
                }
              }}
              onPlaying={() => {
                setVideoReady(true);
                userPausedRef.current = false;
                autoPausedByVisibilityRef.current = false;
              }}
              onPause={(e) => {
                if (
                  !document.hidden &&
                  onConceptRouteRef.current &&
                  !autoPausedByVisibilityRef.current &&
                  !e.currentTarget.ended
                ) {
                  userPausedRef.current = true;
                }
              }}
              onVolumeChange={(e) => {
                const nowMuted = e.currentTarget.muted || e.currentTarget.volume === 0;
                setIsMuted(nowMuted);
                if (expectedMutedRef.current !== null && expectedMutedRef.current === nowMuted) {
                  expectedMutedRef.current = null;
                  return;
                }
                expectedMutedRef.current = null;
                userManuallyMutedRef.current = nowMuted;
                setNeedsGestureForAudio(false);
              }}
              onError={() => setVideoError(true)}
              className="relative z-10 block h-full w-full object-cover"
            />
          )}

          {/* Eager poster fallback on SSR, before first frame, or prior to stream activation */}
          <div
            className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-500 ease-out ${
              hasStream && videoReady ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <Image
              src={video.posterSrc}
              alt={video.posterAlt}
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover"
            />
          </div>
        </div>
      </div>

      {/* Minimal Bottom Status Strip */}
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-muted-dark sm:px-6 lg:px-8">
        <p className="max-w-3xl text-xs leading-relaxed text-muted-dark">{video.caption}</p>
        <span className="font-heading text-[11px] font-medium text-pod-accent">
          Scroll down for 3D scroll showcase
        </span>
      </div>
    </section>
  );
}
