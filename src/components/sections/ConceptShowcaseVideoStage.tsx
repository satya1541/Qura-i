'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Volume2, VolumeX } from 'lucide-react';
import type { ConceptContent } from '@/lib/content';
import { useCapabilityTier } from '@/components/3d/capability-tier';

interface ConceptShowcaseVideoStageProps {
  video: ConceptContent['showcaseVideo'];
}

/**
 * Full-viewport cinema stage on /concept for the 90s QurA-I & QurA-Pod showcase film.
 * - Starts muted for compliant autoplay when a stream URL is configured, with native playback
 *   controls and a dedicated sound toggle button.
 * - Keeps the entire 16:9 frame uncropped (object-contain) so software UI telemetry stays readable.
 * - Renders an eager still poster fallback on SSR, reduced-motion, or before an S3 stream URL is wired.
 */
export function ConceptShowcaseVideoStage({ video }: ConceptShowcaseVideoStageProps) {
  const tier = useCapabilityTier();
  const allowMotion = tier === 'high' || tier === 'mid';

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const trimmedSrc = video.videoSrc.trim();
  const hasStream = trimmedSrc.length > 0 && !videoError;

  useEffect(() => {
    const el = videoRef.current;
    if (!hasStream || !allowMotion || !el) return;

    el.muted = true;
    el.defaultMuted = true;
    if (el.paused) {
      void el.play().catch(() => {
        // Browser autoplay blocked; native controls and crisp poster remain interactive.
      });
    }
  }, [hasStream, allowMotion]);

  const handleToggleSound = () => {
    const el = videoRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (el) {
      el.muted = nextMuted;
      if (!nextMuted && el.paused) {
        void el.play().catch(() => {
          // User gesture handles unmute; fallback gracefully if browser rejects play.
        });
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
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden border-b border-white/10 bg-navy pt-20 pb-6 text-white sm:pt-24 sm:pb-8"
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
              <span>{isMuted ? 'Unmute audio' : 'Sound on'}</span>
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

      {/* Main 16:9 Video Viewport (uncropped clinical HUD telemetry) */}
      <div className="mx-auto my-6 flex w-full max-w-7xl items-center justify-center px-4 sm:my-auto sm:flex-1 sm:px-6 lg:px-8">
        <div className="relative aspect-video w-full max-h-[calc(100dvh-13.5rem)] overflow-hidden rounded-2xl border border-white/15 bg-navy-elevated shadow-2xl">
          {hasStream && (
            <video
              ref={videoRef}
              src={trimmedSrc}
              poster={video.posterSrc}
              autoPlay={allowMotion}
              loop
              muted={isMuted}
              playsInline
              controls
              preload="metadata"
              onLoadedData={() => setVideoReady(true)}
              onPlaying={() => setVideoReady(true)}
              onVolumeChange={(e) => setIsMuted(e.currentTarget.muted || e.currentTarget.volume === 0)}
              onError={() => setVideoError(true)}
              className="relative z-10 h-full w-full object-contain"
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
              className="object-contain"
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
