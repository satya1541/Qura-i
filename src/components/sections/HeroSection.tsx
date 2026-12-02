import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomeContent } from '@/lib/content';
import { HeroVideoStage } from './HeroVideoStage';

interface HeroSectionProps {
  hero: HomeContent['hero'];
}

/**
 * Homepage Section 1: Full-bleed edge-to-edge Deep Navy hero with the QurA-Pod
 * modular assembly film positioned unobstructed across the right visual stage.
 */
export function HeroSection({ hero }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-navy pt-20 text-white lg:min-h-[90vh] lg:pt-0">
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
      <div className="relative aspect-[16/10] w-full sm:aspect-video lg:absolute lg:inset-y-0 lg:left-[22%] lg:right-0 lg:aspect-auto lg:w-auto">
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

      {/* Left editorial text block sitting cleanly over calm deep navy space */}
      <div className="pointer-events-none relative z-30 mx-auto flex max-w-7xl flex-col justify-between px-4 pb-10 pt-6 sm:px-6 lg:min-h-[90vh] lg:px-8 lg:pb-10 lg:pt-32">
        <div className="pointer-events-auto max-w-md">
          <p className="font-mono text-xs text-pod-accent">{hero.tagline}</p>

          <h1 className="mt-4 font-heading text-4xl font-medium leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[3.75rem]">
            {hero.heading}
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-dark sm:text-lg">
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

        {/* Quiet bottom metadata strip */}
        <div className="pointer-events-auto mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-4 text-xs text-muted-dark lg:mt-16">
          <span className="font-mono">{hero.conceptCaption}</span>
          <a
            href="#recognition"
            className="font-mono text-muted-dark transition-colors duration-150 hover:text-white"
          >
            Scroll to explore ↓
          </a>
        </div>
      </div>
    </section>
  );
}
