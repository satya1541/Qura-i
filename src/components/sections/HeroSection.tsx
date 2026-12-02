import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomeContent } from '@/lib/content';
import { PodHeroStage } from '@/components/3d/PodHeroStage';

interface HeroSectionProps {
  hero: HomeContent['hero'];
  hasCustomGlb: boolean;
}

/**
 * Homepage Section 1: Deep Navy 3D Hero with immediate LCP typography + poster fallback.
 */
export function HeroSection({ hero, hasCustomGlb }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,var(--token-navy-elevated),transparent_62%)]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
        <div className="lg:col-span-5">
          <p className="inline-flex items-center gap-2 rounded-full border border-graphite-border bg-navy-elevated/90 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-pod-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-pod-accent" />
            {hero.tagline}
          </p>

          <h1 className="mt-5 font-heading text-3xl font-bold leading-[1.12] text-white sm:text-4xl lg:text-[2.75rem]">
            {hero.heading}
          </h1>

          <p className="mt-5 text-base leading-relaxed text-muted-dark sm:text-lg">
            {hero.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href={hero.primaryCta.href}
              className="inline-flex items-center gap-2 rounded-lg bg-electric px-5 py-3 font-heading text-sm font-semibold text-white transition-colors duration-200 hover:bg-electric-hover"
            >
              <span>{hero.primaryCta.label}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={hero.secondaryCta.href}
              className="inline-flex items-center gap-2 rounded-lg border border-graphite-border bg-navy-elevated/60 px-5 py-3 font-heading text-sm font-semibold text-white transition-colors duration-200 hover:border-electric hover:bg-navy-elevated"
            >
              {hero.secondaryCta.label}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <PodHeroStage
            posterSrc={hero.posterSrc}
            posterAlt={hero.posterAlt}
            conceptCaption={hero.conceptCaption}
            hasCustomGlb={hasCustomGlb}
          />
        </div>
      </div>

      {/* Smooth architectural transition edge from Deep Navy 3D stage to Off-White sections */}
      <div aria-hidden="true" className="h-8 bg-gradient-to-b from-navy to-offwhite" />
    </section>
  );
}
