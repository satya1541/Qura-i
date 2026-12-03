'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useCapabilityTier } from '@/components/3d/capability-tier';

interface HeroVideoStageProps {
  videoSrc: string;
  posterSrc: string;
  posterAlt: string;
  conceptCaption: string;
}

/**
 * Full-bleed responsive silent hero film viewport.
 * - Renders an eager high-priority still poster on SSR, Static tier, and prefers-reduced-motion
 *   so LCP is never blocked by video buffering and zero motion occurs when disallowed.
 * - Crossfades smoothly into a silent, looping fast-start MP4 stream once frames begin playing.
 */
export function HeroVideoStage({
  videoSrc,
  posterSrc,
  posterAlt,
  conceptCaption,
}: HeroVideoStageProps) {
  const tier = useCapabilityTier();
  const allowMotion = tier === 'high' || tier === 'mid';

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!allowMotion || !video) return;

    video.muted = true;
    video.defaultMuted = true;
    if (video.paused) {
      void video.play().catch(() => {
        // Autoplay may be blocked by browser policy; crisp poster fallback remains visible.
      });
    }
  }, [allowMotion]);

  return (
    <div
      id="hero-stage"
      data-tier={tier ?? 'pending'}
      data-video-ready={allowMotion && videoReady ? 'true' : 'false'}
      role="region"
      aria-label={conceptCaption}
      className="relative h-full w-full overflow-hidden bg-navy"
    >
      {allowMotion && (
        <video
          ref={videoRef}
          src={videoSrc}
          poster={posterSrc}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
          onPlaying={() => setVideoReady(true)}
          onLoadedData={() => setVideoReady(true)}
          className="absolute inset-0 z-10 h-full w-full object-cover object-center"
        />
      )}

      {/* Eager LCP & reduced-motion still frame */}
      <div
        className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-700 ease-out ${
          allowMotion && videoReady ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <Image
          src={posterSrc}
          alt={posterAlt}
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>

      {/* Top and bottom hairline navy feathering */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-25 h-24 bg-gradient-to-b from-navy/80 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-25 h-24 bg-gradient-to-t from-navy via-navy/60 to-transparent"
      />

      <span className="sr-only">{conceptCaption}</span>
    </div>
  );
}
