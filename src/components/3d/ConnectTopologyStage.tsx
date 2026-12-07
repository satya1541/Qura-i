'use client';

import { Component, type ReactNode, useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowLeft, ArrowRight, Layers, RotateCcw } from 'lucide-react';
import type { QuraConnectContent } from '@/lib/content';
import { ConnectArchitectureSvg } from '@/components/ui/ConnectArchitectureSvg';
import { useCapabilityTier } from './capability-tier';

const LazyConnectTopologyCanvas = dynamic(() => import('./ConnectTopologyCanvas'), {
  ssr: false,
  loading: () => null,
});

interface ConnectTopologyStageProps {
  nodes: QuraConnectContent['apiArchitecture']['nodes'];
}

interface BoundaryState {
  hasError: boolean;
}

class TopologyErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Interactive 3D Three.js integration topology for QurA-Connect Section 4.
 * Falls back cleanly to ConnectArchitectureSvg on static/reduced-motion tiers or WebGL failures.
 */
export function ConnectTopologyStage({ nodes }: ConnectTopologyStageProps) {
  const tier = useCapabilityTier();
  const [canvasReady, setCanvasReady] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  // Start in full 4-node Overview (null) so visitors grasp end-to-end architecture immediately.
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [focusTrigger, setFocusTrigger] = useState(0);

  const handleFirstFrame = useCallback(() => setCanvasReady(true), []);

  const selectAndFocus = useCallback((idx: number) => {
    setActiveIndex(idx);
    setFocusedIndex(idx);
    setFocusTrigger((n) => n + 1);
  }, []);

  const handleCanvasSelect = useCallback((idx: number | null) => {
    if (idx === null) {
      setFocusedIndex(null);
      setFocusTrigger((n) => n + 1);
      return;
    }
    setActiveIndex(idx);
    setFocusedIndex(idx);
    setFocusTrigger((n) => n + 1);
  }, []);

  const showCanvas = tier === 'high' || tier === 'mid';
  const safeNodes = nodes.slice(0, 4);
  const activeNode = safeNodes[activeIndex] ?? safeNodes[0];

  if (tier === 'static') {
    return <ConnectArchitectureSvg nodes={safeNodes} />;
  }

  const upstreamLabel = activeIndex === 0 ? 'External Host Systems' : safeNodes[activeIndex - 1]?.label;
  const downstreamLabel =
    activeIndex === safeNodes.length - 1
      ? 'Care Delivery & Reporting'
      : safeNodes[activeIndex + 1]?.label;

  return (
    <TopologyErrorBoundary fallback={<ConnectArchitectureSvg nodes={safeNodes} />}>
      <div className="space-y-6 rounded-2xl border border-charcoal/10 bg-surface-light p-4 shadow-sm sm:p-6">
        {/* Interactive Three.js 3D Architecture Viewport */}
        <div
          id="connect-topology-viewport"
          data-tier={tier ?? 'pending'}
          data-canvas-ready={canvasReady ? 'true' : 'false'}
          className="relative h-[340px] w-full overflow-hidden rounded-xl border border-charcoal/15 bg-navy-deep sm:h-[420px] lg:h-[480px]"
          role="region"
          aria-label="Interactive 3D QurA-Connect API and Hybrid AI integration topology"
        >
          {showCanvas && (
            <div
              className={`absolute inset-0 z-10 transition-opacity duration-300 ${
                canvasReady ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ touchAction: 'pan-y' }}
            >
              <LazyConnectTopologyCanvas
                tier={tier}
                selectedIndex={focusedIndex}
                focusTrigger={focusTrigger}
                onSelectNode={handleCanvasSelect}
                onFirstFrame={handleFirstFrame}
              />
            </div>
          )}

          {/* Subtle clean loading placeholder prior to WebGL first frame */}
          {!canvasReady && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-15 flex flex-col items-center justify-center gap-2 bg-navy-deep text-center"
            >
              <Layers strokeWidth={1.5} className="h-6 w-6 text-pod-led-cyan/80" />
              <p className="font-mono text-xs text-muted-dark">
                Loading interactive 3D architecture topology...
              </p>
            </div>
          )}

          {/* Top interactive stage bar overlay */}
          <div className="pointer-events-none absolute inset-x-3 top-3 z-30 flex flex-wrap items-center justify-between gap-2 sm:inset-x-4 sm:top-4">
            <div className="pointer-events-auto inline-flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.12] bg-navy/85 p-1 backdrop-blur-sm">
              <button
                type="button"
                aria-pressed={focusedIndex === null}
                onClick={() => handleCanvasSelect(null)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-heading text-xs font-medium transition-colors duration-150 ${
                  focusedIndex === null
                    ? 'bg-connect-accent text-white'
                    : 'text-muted-dark hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <RotateCcw strokeWidth={1.6} className="h-3.5 w-3.5" />
                <span>Overview</span>
              </button>
              {safeNodes.map((n, idx) => {
                const isFocused = focusedIndex === idx;
                return (
                  <button
                    key={n.id}
                    type="button"
                    aria-pressed={isFocused}
                    aria-label={`Inspect stage 0${idx + 1}: ${n.label}`}
                    onClick={() => selectAndFocus(idx)}
                    className={`rounded-md px-2.5 py-1.5 font-mono text-xs font-medium transition-colors duration-150 ${
                      isFocused
                        ? 'bg-connect-accent text-white'
                        : 'text-muted-dark hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    {`0${idx + 1}`}
                  </button>
                );
              })}
            </div>

            <div className="pointer-events-auto hidden items-center gap-1.5 sm:inline-flex">
              <button
                type="button"
                aria-label="Previous integration stage"
                onClick={() => selectAndFocus((activeIndex - 1 + safeNodes.length) % safeNodes.length)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] bg-navy/85 text-muted-dark backdrop-blur-sm transition-colors duration-150 hover:border-white/25 hover:text-white"
              >
                <ArrowLeft strokeWidth={1.6} className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Next integration stage"
                onClick={() =>
                  selectAndFocus(focusedIndex === null ? 0 : (activeIndex + 1) % safeNodes.length)
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] bg-navy/85 text-muted-dark backdrop-blur-sm transition-colors duration-150 hover:border-white/25 hover:text-white"
              >
                <ArrowRight strokeWidth={1.6} className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Bottom live camera & orbit legend */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-navy/85 px-4 py-2 text-xs text-muted-dark backdrop-blur-sm">
            <span className="font-mono text-white">
              {focusedIndex === null
                ? 'Overview · End-to-end 4-layer data pipeline'
                : `Layer 0${focusedIndex + 1} · ${safeNodes[focusedIndex]?.label}`}
            </span>
            <span className="hidden font-mono text-muted-dark sm:inline">
              {showCanvas
                ? 'Click any 3D module to zoom · Drag horizontally to orbit'
                : 'Interactive 2D diagram'}
            </span>
          </div>
        </div>

        {/* Active Node Explanation Banner */}
        {activeNode && (
          <div
            data-testid="connect-active-node-panel"
            className="grid gap-4 rounded-xl border border-connect-accent/20 bg-connect-accent-soft/45 p-5 lg:grid-cols-12 lg:items-center"
          >
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-connect-accent px-2 py-0.5 font-mono text-[11px] font-medium text-white">
                  {`STAGE 0${activeIndex + 1}`}
                </span>
                <span className="font-heading text-xs font-medium tracking-wide text-connect-accent">
                  {activeNode.role}
                </span>
              </div>
              <h3 className="mt-2 font-heading text-xl font-medium text-charcoal">
                {activeNode.label}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-light">
                {activeNode.detail}
              </p>
            </div>

            <div className="space-y-2 border-t border-connect-accent/15 pt-4 font-mono text-xs lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
              <div className="flex items-center justify-between gap-3 text-muted-light">
                <span className="shrink-0">Upstream input</span>
                <span className="text-right font-medium text-charcoal">{upstreamLabel}</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-muted-light">
                <span className="shrink-0">Downstream feed</span>
                <span className="text-right font-medium text-charcoal">{downstreamLabel}</span>
              </div>
            </div>
          </div>
        )}

        {/* Interactive 4-Stage Node Cards (Synchronized with 3D Camera) */}
        <div
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          role="group"
          aria-label="QurA-Connect API architecture stages"
        >
          {safeNodes.map((n, idx) => {
            const selected = idx === activeIndex;
            const cameraLocked = focusedIndex === idx;
            return (
              <button
                key={n.id}
                type="button"
                data-topology-node={n.id}
                aria-pressed={selected}
                onClick={() => selectAndFocus(idx)}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all duration-150 ${
                  selected
                    ? 'border-connect-accent bg-surface-light shadow-xs ring-1 ring-connect-accent/20'
                    : 'border-charcoal/10 bg-offwhite hover:border-connect-accent/50'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-heading text-xs font-medium tracking-wide text-connect-accent">
                    {`0${idx + 1} · ${n.label}`}
                  </span>
                  {cameraLocked && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-connect-accent" aria-hidden="true" />
                  )}
                </div>
                <span className="mt-1.5 font-heading text-sm font-medium text-charcoal">
                  {n.role}
                </span>
                <span className="mt-1.5 text-xs leading-relaxed text-muted-light">
                  {n.detail}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </TopologyErrorBoundary>
  );
}
