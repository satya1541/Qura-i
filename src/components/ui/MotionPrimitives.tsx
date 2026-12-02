'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Lightweight reduced-motion pass-through provider (zero JS overhead).
 */
export function AppMotionProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

/**
 * Subtle route entrance transition powered by pure CSS keyframes (transform + opacity only,
 * single easing curve from src/styles/tokens.ts, respects prefers-reduced-motion).
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="thynx-page-enter">
      {children}
    </div>
  );
}

/**
 * Lightweight IntersectionObserver architectural settle:
 * Starts visually crisp so SSR/LCP/AXE never stall, and settles 10px into place on enter.
 */
export function RevealBlock({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      const id = window.requestAnimationFrame(() => setRevealed(true));
      return () => window.cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`thynx-reveal ${revealed ? 'thynx-reveal-in' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
