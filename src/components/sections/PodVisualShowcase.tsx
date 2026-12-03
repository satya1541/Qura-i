'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { HomeContent } from '@/lib/content';

type PodViewMode = 'exterior' | 'exploded' | 'interior';

interface PodVisualShowcaseProps {
  visuals: HomeContent['productsSection']['podVisuals'];
}

/**
 * Interactive architectural showcase switcher for QurA-Pod inside Section 3.
 * Uses CSS ease fade transitions matching TOKENS.motion.easeCss with zero bundle overhead.
 */
export function PodVisualShowcase({ visuals }: PodVisualShowcaseProps) {
  const [mode, setMode] = useState<PodViewMode>('exterior');

  const views: Record<PodViewMode, { src: string; alt: string; label: string; isLight: boolean }> = {
    exterior: {
      src: visuals.exteriorSrc,
      alt: visuals.exteriorAlt,
      label: 'Exterior',
      isLight: false,
    },
    exploded: {
      src: visuals.explodedSrc,
      alt: visuals.explodedAlt,
      label: 'Exploded',
      isLight: true,
    },
    interior: {
      src: visuals.interiorSrc,
      alt: visuals.interiorAlt,
      label: 'Interior',
      isLight: true,
    },
  };

  const active = views[mode];

  return (
    <div className="relative">
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden rounded-xl transition-colors duration-300 ${
          active.isLight ? 'bg-offwhite' : 'bg-navy'
        }`}
      >
        <div key={mode} className="thynx-media-fade absolute inset-0">
          <Image
            src={active.src}
            alt={active.alt}
            fill
            sizes="(max-width: 1023px) 100vw, 58vw"
            className="object-cover object-center"
          />
        </div>

        {!active.isLight && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy via-transparent to-navy/50"
          />
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="QurA-Pod visual perspective"
          className="inline-flex rounded-lg border border-white/10 bg-navy-elevated p-1"
        >
          {(Object.keys(views) as PodViewMode[]).map((key) => {
            const selected = mode === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setMode(key)}
                className={`min-h-10 rounded-md px-3.5 py-2 font-heading text-xs font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.98] ${
                  selected ? 'bg-offwhite text-navy' : 'text-muted-dark hover:text-white'
                }`}
              >
                {views[key].label}
              </button>
            );
          })}
        </div>
        <span className="font-mono text-xs text-muted-dark">Concept visualisation</span>
      </div>

      {/* SSR-accessible perspective summary across all 3 views */}
      <dl className="sr-only">
        {(Object.keys(views) as PodViewMode[]).map((key) => (
          <div key={key}>
            <dt>QurA-Pod {views[key].label} View</dt>
            <dd>{views[key].alt}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
