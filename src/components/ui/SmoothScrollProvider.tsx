'use client';

import { useEffect } from 'react';
import { resolveCapabilityTier } from '@/components/3d/capability-tier';

/**
 * Initializes Lenis smooth scrolling after first paint unless reduced motion or static tier is active.
 * Dynamically imports Lenis so initial SSR / above-the-fold static JS stays well under budget.
 */
export function SmoothScrollProvider() {
  useEffect(() => {
    if (resolveCapabilityTier() === 'static') return;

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

      const syncScrollLock = () => {
        if (document.documentElement.dataset.scrollLocked === 'true') {
          lenis.stop();
        } else {
          lenis.start();
        }
      };

      syncScrollLock();
      const observer = new MutationObserver(syncScrollLock);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-scroll-locked'],
      });

      const raf = (time: number) => {
        if (destroyed) return;
        lenis.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };

      rafId = window.requestAnimationFrame(raf);
      cleanupLenis = () => {
        observer.disconnect();
        lenis.destroy();
      };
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
