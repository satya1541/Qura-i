import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomeContent } from '@/lib/content';
import { PodHeroStage } from '@/components/3d/PodHeroStage';

interface HeroSectionProps {
  hero: HomeContent['hero'];
  hasCustomGlb: boolean;
}

/**
 * Homepage Section 1: Full-bleed edge-to-edge Deep Navy 3D hero stage.
 * - Giant low-opacity architectural backdrop wordmark behind the 3D scene.
 * - Calm empty left zone for typography (weight 500, no pill badge, no glow).
 * - Immediate LCP typography + static poster fallback.
 */
export function HeroSection({ hero, hasCustomGlb }: HeroSectionProps) {
  return (
    <section className="relative min-h-[88vh] overflow-hidden bg-navy text-white">
      {/* Subtle architectural backdrop wordmark (sanctum-gate / pinned-product style) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-12 z-0 flex justify-center overflow-hidden select-none"
      >
        <span className="whitespace-nowrap font-heading text-[18vw] font-medium leading-none tracking-tight text-white/[0.03]">
          {hero.backdropWordmark}
        </span>
      </div>

      {/* Desktop full-bleed 3D canvas layered seamlessly behind left text */}
      <div className="relative h-[360px] w-full sm:h-[440px] lg:absolute lg:inset-0 lg:h-full">
        <PodHeroStage
          posterSrc={hero.posterSrc}
          posterAlt={hero.posterAlt}
          conceptCaption={hero.conceptCaption}
          hasCustomGlb={hasCustomGlb}
        />
      </div>

      {/* Left editorial text block sitting over calm deep navy space */}
      <div className="pointer-events-none relative z-30 mx-auto flex max-w-7xl flex-col justify-between px-4 pb-12 pt-8 sm:px-6 lg:min-h-[88vh] lg:px-8 lg:pb-12 lg:pt-28">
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
              className="inline-flex h-12 items-center rounded-lg border border-white/15 bg-navy-elevated/50 px-5 font-heading text-sm font-medium text-white transition-colors duration-150 hover:border-white/30 hover:bg-navy-elevated"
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
