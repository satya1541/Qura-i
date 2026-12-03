'use client';

import Image from 'next/image';
import { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { POD_CONFIG } from '@content/pod.config';
import { useCapabilityTier } from './capability-tier';

const LazyPodOrbitCanvas = dynamic(() => import('./PodOrbitCanvas'), {
  ssr: false,
  loading: () => null,
});

interface PodOrbitViewerProps {
  posterSrc: string;
  posterAlt: string;
  conceptCaption: string;
  hasCustomGlb: boolean;
}

const HOTSPOTS = POD_CONFIG.modules.filter((m) =>
  ['solar-array', 'sat-connectivity', 'power-ups-bay', 'edge-compute-station', 'diagnostics-bay'].includes(
    m.id,
  ),
);

/**
 * Interactive 3D Orbit Viewer with 5 keyboard-focusable hotspots.
 * - Drag-to-orbit enabled with zoom disabled & touch-action: pan-y so vertical page scroll never traps.
 */
export function PodOrbitViewer({
  posterSrc,
  posterAlt,
  conceptCaption,
  hasCustomGlb,
}: PodOrbitViewerProps) {
  const tier = useCapabilityTier();
  const [canvasReady, setCanvasReady] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [orbitExploded, setOrbitExploded] = useState(false);

  const handleFirstFrame = useCallback(() => setCanvasReady(true), []);

  const showCanvas = tier === 'high' || tier === 'mid';
  const activeHotspot = HOTSPOTS[selectedIndex] ?? HOTSPOTS[0];

  return (
    <div id="pod-orbit-viewer" className="grid gap-6 lg:grid-cols-12">
      {/* Interactive 3D viewport */}
      <div className="lg:col-span-8">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-navy-deep">
          {showCanvas && (
            <div className="absolute inset-0 z-10" style={{ touchAction: 'pan-y' }}>
              <LazyPodOrbitCanvas
                tier={tier}
                hasCustomGlb={hasCustomGlb}
                targetPoint={activeHotspot.hotspotTarget}
                orbitExploded={orbitExploded}
                onFirstFrame={handleFirstFrame}
              />
            </div>
          )}

          <div
            className={`poster-fade pointer-events-none absolute inset-0 z-20 ${
              canvasReady && showCanvas ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <Image
              src={posterSrc}
              alt={posterAlt}
              fill
              sizes="(max-width: 1023px) 100vw, 66vw"
              className="object-cover"
            />
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-navy/85 px-4 py-2 text-xs text-muted-dark backdrop-blur-sm">
            <span className="font-mono">{conceptCaption}</span>
            <span className="font-mono text-white">
              {showCanvas ? 'Drag horizontally to orbit · Page scroll unaffected' : 'Static poster view'}
            </span>
          </div>
        </div>
      </div>

      {/* Keyboard-focusable hotspot selector & subsystem detail panel */}
      <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-navy-elevated p-6 text-white lg:col-span-4">
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="font-heading text-xs font-medium tracking-wide text-pod-accent">Subsystems ({HOTSPOTS.length})</span>
            {showCanvas && (
              <button
                type="button"
                aria-pressed={orbitExploded}
                onClick={() => setOrbitExploded((prev) => !prev)}
                className="rounded border border-white/15 px-2.5 py-1 font-mono text-xs text-white transition-colors duration-150 hover:border-pod-accent"
              >
                {orbitExploded ? 'Assemble' : 'Separate layers'}
              </button>
            )}
          </div>

          <div className="mt-4 space-y-1.5" role="group" aria-label="QurA-Pod 3D hotspots">
            {HOTSPOTS.map((spot, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={spot.id}
                  type="button"
                  data-hotspot-id={spot.id}
                  aria-pressed={active}
                  onClick={() => setSelectedIndex(idx)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors duration-150 ${
                    active
                      ? 'border-pod-accent bg-navy text-white'
                      : 'border-white/[0.08] bg-transparent text-muted-dark hover:border-white/20 hover:text-white'
                  }`}
                >
                  <span className="font-heading font-medium">{spot.label}</span>
                  <span className="font-mono text-[11px] uppercase text-pod-accent">
                    {spot.category}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 border-t border-white/10 pt-4">
          <p className="font-mono text-[11px] uppercase text-pod-accent">
            Selected subsystem
          </p>
          <h3 className="mt-1 font-heading text-base font-medium text-white">
            {activeHotspot.label}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-dark">
            {activeHotspot.summary}
          </p>
        </div>

        {/* All modular subsystem descriptions exposed for SSR and assistive technology */}
        <dl className="sr-only">
          {POD_CONFIG.modules.map((mod) => (
            <div key={mod.id}>
              <dt>
                {mod.label} ({mod.category})
              </dt>
              <dd>{mod.summary}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
