'use client';

import { useEffect } from 'react';

/**
 * Initializes Lenis smooth scrolling after first paint unless reduced motion is preferred.
 * Dynamically imports Lenis so initial SSR / above-the-fold JS stays lightweight.
 */
export function SmoothScrollProvider() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let destroyed = false;
    let cleanupLenis: (() => void) | undefined;

    const timer = window.setTimeout(async () => {
      if (destroyed) return;
      const { default: Lenis } = await import('lenis');
      if (destroyed) return;

      const lenis = new Lenis({
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      const raf = (time: number) => {
        if (destroyed) return;
        lenis.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };

      rafId = window.requestAnimationFrame(raf);
      cleanupLenis = () => lenis.destroy();
    }, 120);

    return () => {
      destroyed = true;
      window.clearTimeout(timer);
      if (rafId) window.cancelAnimationFrame(rafId);
      cleanupLenis?.();
    };
  }, []);

  return null;
}
