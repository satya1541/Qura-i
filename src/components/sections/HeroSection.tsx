import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomeContent } from '@/lib/content';
import { HeroVideoStage } from './HeroVideoStage';
import { CertificationMarquee } from '@/components/ui/CertificationMarquee';

interface HeroSectionProps {
  hero: HomeContent['hero'];
}

/**
 * Homepage Section 1: Full-viewport Deep Navy hero with the QurA-Pod
 * modular assembly film extending edge-to-edge across 100dvh with zero bottom chrome.
 */
export function HeroSection({ hero }: HeroSectionProps) {
  return (
    <section className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-navy pt-16 text-white lg:block lg:pt-0">
      {/* Subtle architectural backdrop wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-12 z-0 flex justify-center overflow-hidden select-none"
      >
        <span className="whitespace-nowrap font-heading text-[18vw] font-medium leading-none tracking-tight text-white/[0.03]">
          {hero.backdropWordmark}
        </span>
      </div>

      {/* Desktop full-bleed film canvas anchored to right 78%; uncropped top media band on mobile */}
      <div className="relative aspect-[16/10] w-full shrink-0 sm:aspect-video lg:absolute lg:inset-y-0 lg:left-[22%] lg:right-0 lg:aspect-auto lg:w-auto">
        <HeroVideoStage
          videoSrc={hero.videoSrc}
          posterSrc={hero.posterSrc}
          posterAlt={hero.posterAlt}
          conceptCaption={hero.conceptCaption}
        />
      </div>

      {/* Single seamless left editorial feather scrim so daylight footage dissolves naturally into Deep Navy */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:absolute lg:inset-y-0 lg:left-0 lg:z-20 lg:block lg:w-[58%] lg:bg-gradient-to-r lg:from-navy lg:from-[34%] lg:via-navy/80 lg:via-[58%] lg:to-transparent"
      />

      {/* Left editorial text block centered cleanly within full viewport */}
      <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pb-8 pt-10 sm:px-6 lg:min-h-[100dvh] lg:px-8 lg:pb-8 lg:pt-20">
        <div className="pointer-events-auto max-w-md">
          <p className="thynx-curtain-rise font-heading text-xs font-medium uppercase tracking-[0.14em] text-pod-accent">
            {hero.tagline}
          </p>

          <h1 className="thynx-curtain-rise thynx-curtain-d1 mt-4 font-heading text-4xl font-medium leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[3.75rem]">
            {hero.heading}
          </h1>

          <p className="thynx-curtain-rise thynx-curtain-d2 mt-5 max-w-lg text-base leading-relaxed text-muted-dark sm:text-lg">
            {hero.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={hero.primaryCta.href}
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-offwhite px-5 font-heading text-sm font-medium text-navy transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.98]"
            >
              <span>{hero.primaryCta.label}</span>
              <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
            </Link>
            <Link
              href={hero.secondaryCta.href}
              className="inline-flex h-12 items-center rounded-lg border border-white/15 bg-navy-elevated/80 px-5 font-heading text-sm font-medium text-white transition-colors duration-150 hover:border-white/30 hover:bg-navy-elevated"
            >
              {hero.secondaryCta.label}
            </Link>
          </div>
        </div>

        {/* Transparent 50%-width badge marquee aligned beneath left CTAs */}
        <div className="pointer-events-auto mt-7 w-full max-w-[600px] lg:mt-8 lg:w-1/2 lg:max-w-[620px]">
          <CertificationMarquee variant="hero" />
        </div>
      </div>
    </section>
  );
}
