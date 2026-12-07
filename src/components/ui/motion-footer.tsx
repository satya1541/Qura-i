'use client';

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUp, Box, Cpu, Layers, Mail, Microchip } from 'lucide-react';
import type { SiteContent } from '@/lib/content';
import { cn } from '@/lib/utils';
import { CookieSettingsTrigger } from './CookieSettingsTrigger';

const FOOTER_STYLES = `
.cinematic-footer-wrapper {
  font-family: var(--font-inter), system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  --pill-bg-1: color-mix(in oklch, var(--token-white) 7%, transparent);
  --pill-bg-2: color-mix(in oklch, var(--token-white) 2%, transparent);
  --pill-shadow: color-mix(in oklch, var(--token-navy-deep) 65%, transparent);
  --pill-highlight: color-mix(in oklch, var(--token-white) 14%, transparent);
  --pill-inset-shadow: color-mix(in oklch, var(--token-navy-deep) 80%, transparent);
  --pill-border: color-mix(in oklch, var(--token-white) 14%, transparent);
  --pill-bg-1-hover: color-mix(in oklch, var(--token-pod-accent) 18%, transparent);
  --pill-bg-2-hover: color-mix(in oklch, var(--token-electric) 12%, transparent);
  --pill-border-hover: color-mix(in oklch, var(--token-pod-accent) 55%, transparent);
  --pill-shadow-hover: color-mix(in oklch, var(--token-navy-deep) 80%, transparent);
  --pill-highlight-hover: color-mix(in oklch, var(--token-white) 24%, transparent);
}

.animate-footer-scroll-marquee {
  animation: footer-scroll-marquee 42s linear infinite;
}

.footer-bg-grid {
  background-size: 64px 64px;
  background-image:
    linear-gradient(to right, color-mix(in oklch, var(--token-white) 5%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in oklch, var(--token-white) 5%, transparent) 1px, transparent 1px);
  mask-image: linear-gradient(to bottom, transparent, black 25%, black 75%, transparent);
  -webkit-mask-image: linear-gradient(to bottom, transparent, black 25%, black 75%, transparent);
}

.footer-aurora {
  background: radial-gradient(
    circle at 50% 50%,
    color-mix(in oklch, var(--token-electric) 20%, transparent) 0%,
    color-mix(in oklch, var(--token-pod-accent) 14%, transparent) 42%,
    transparent 70%
  );
}

.footer-glass-pill {
  background: linear-gradient(145deg, var(--pill-bg-1) 0%, var(--pill-bg-2) 100%);
  box-shadow:
    0 10px 28px -10px var(--pill-shadow),
    inset 0 1px 1px var(--pill-highlight),
    inset 0 -1px 2px var(--pill-inset-shadow);
  border: 1px solid var(--pill-border);
  transition:
    background 0.25s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.25s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.25s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.footer-glass-pill:hover {
  background: linear-gradient(145deg, var(--pill-bg-1-hover) 0%, var(--pill-bg-2-hover) 100%);
  border-color: var(--pill-border-hover);
  box-shadow:
    0 18px 36px -12px var(--pill-shadow-hover),
    inset 0 1px 1px var(--pill-highlight-hover);
}

.footer-giant-bg-text {
  font-family: var(--font-sora), system-ui, sans-serif;
  font-size: 21vw;
  line-height: 0.78;
  font-weight: 600;
  letter-spacing: -0.04em;
  color: color-mix(in oklch, var(--token-white) 5%, transparent);
  -webkit-text-stroke: 1px color-mix(in oklch, var(--token-pod-accent) 10%, transparent);
}

@media (prefers-reduced-motion: reduce) {
  .animate-footer-scroll-marquee {
    animation: none;
  }
}
`;

export type MagneticButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href?: string;
    activeMotion?: boolean;
  };

const MagneticButton = React.forwardRef<HTMLElement, MagneticButtonProps>(
  ({ className, children, href, activeMotion = true, ...props }, forwardedRef) => {
    const localRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
      if (!activeMotion || typeof window === 'undefined') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const element = localRef.current;
      if (!element) return;

      let cleanup = false;
      let revertCtx: (() => void) | undefined;

      import('gsap').then(({ gsap }) => {
        if (cleanup || !localRef.current) return;
        const ctx = gsap.context(() => {
          const handleMouseMove = (e: MouseEvent) => {
            const rect = element.getBoundingClientRect();
            const halfW = rect.width / 2;
            const halfH = rect.height / 2;
            const x = e.clientX - rect.left - halfW;
            const y = e.clientY - rect.top - halfH;

            gsap.to(element, {
              x: x * 0.25,
              y: y * 0.25,
              rotationX: -y * 0.08,
              rotationY: x * 0.08,
              scale: 1.03,
              ease: 'power2.out',
              duration: 0.3,
            });
          };

          const handleMouseLeave = () => {
            gsap.to(element, {
              x: 0,
              y: 0,
              rotationX: 0,
              rotationY: 0,
              scale: 1,
              ease: 'elastic.out(1, 0.4)',
              duration: 0.9,
            });
          };

          element.addEventListener('mousemove', handleMouseMove);
          element.addEventListener('mouseleave', handleMouseLeave);

          return () => {
            element.removeEventListener('mousemove', handleMouseMove);
            element.removeEventListener('mouseleave', handleMouseLeave);
          };
        }, element);

        revertCtx = () => ctx.revert();
      });

      return () => {
        cleanup = true;
        revertCtx?.();
      };
    }, [activeMotion]);

    const setRef = (node: HTMLElement | null) => {
      localRef.current = node;
      if (typeof forwardedRef === 'function') forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    };

    if (href) {
      return (
        <Link href={href} ref={setRef as React.Ref<HTMLAnchorElement>} className={cn('cursor-pointer', className)}>
          {children}
        </Link>
      );
    }

    return (
      <button
        type="button"
        ref={setRef as React.Ref<HTMLButtonElement>}
        className={cn('cursor-pointer', className)}
        {...props}
      >
        {children}
      </button>
    );
  },
);
MagneticButton.displayName = 'MagneticButton';

function MarqueeTrack() {
  const items = [
    'Thynx AI Private Limited',
    'QurA-I Healthcare Platform',
    'QurA-Pod Infrastructure',
    'QurA-Connect SaaS',
    'Thynx Labs Engineering',
  ];

  return (
    <div className="flex items-center space-x-10 px-6">
      {items.map((item) => (
        <React.Fragment key={item}>
          <span>{item}</span>
          <span aria-hidden="true" className="text-pod-accent">
            +
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}

interface CinematicFooterProps {
  site: SiteContent;
}

/**
 * ThynxAI Curtain-Reveal Cinematic Footer integrating GSAP ScrollTrigger parallax,
 * diagonal corporate marquee, magnetic action pills, and all verified corporate links.
 * GSAP is deferred via IntersectionObserver so initial pre-3D JS budget remains intact.
 */
export function CinematicFooter({ site }: CinematicFooterProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const footerStageRef = useRef<HTMLElement>(null);
  const giantTextRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const [footerInRange, setFooterInRange] = useState(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setFooterInRange(true);
          obs.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!footerInRange || typeof window === 'undefined' || !wrapperRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cancelled = false;
    let revertCtx: (() => void) | undefined;

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled || !wrapperRef.current) return;
        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          if (footerStageRef.current) {
            gsap.fromTo(
              footerStageRef.current,
              { y: -44 },
              {
                y: 0,
                ease: 'none',
                scrollTrigger: {
                  trigger: wrapperRef.current,
                  start: 'top bottom',
                  end: 'bottom bottom',
                  scrub: 0.6,
                },
              },
            );
          }

          if (giantTextRef.current) {
            gsap.fromTo(
              giantTextRef.current,
              { y: '6vh', scale: 0.92, opacity: 0.3 },
              {
                y: '0vh',
                scale: 1,
                opacity: 1,
                ease: 'power1.out',
                scrollTrigger: {
                  trigger: wrapperRef.current,
                  start: 'top 85%',
                  end: 'bottom bottom',
                  scrub: 1,
                },
              },
            );
          }

          if (headingRef.current && linksRef.current) {
            gsap.fromTo(
              [headingRef.current, linksRef.current],
              { y: 24, opacity: 0.75 },
              {
                y: 0,
                opacity: 1,
                stagger: 0.1,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: wrapperRef.current,
                  start: 'top 75%',
                  end: 'bottom bottom',
                  scrub: 1,
                },
              },
            );
          }
        }, wrapperRef);

        revertCtx = () => ctx.revert();
      },
    );

    return () => {
      cancelled = true;
      revertCtx?.();
    };
  }, [footerInRange]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: FOOTER_STYLES }} />

      {/* Parallax Curtain Reveal wrapper in normal document flow (SC 2.4.11 focus-safe) */}
      <div
        ref={wrapperRef}
        className="relative w-full overflow-hidden border-t border-white/10 bg-navy-deep lg:min-h-[760px]"
      >
        <footer
          ref={footerStageRef}
          className="cinematic-footer-wrapper relative flex w-full flex-col justify-between overflow-hidden bg-navy-deep text-white lg:min-h-[760px]"
        >
          {/* Ambient radial glow & precision grid (CSS gradient feathering, zero GPU blur cost) */}
          <div className="footer-aurora pointer-events-none absolute left-1/2 top-1/2 z-0 h-[62vh] w-[82vw] -translate-x-1/2 -translate-y-1/2 rounded-[50%]" />
          <div className="footer-bg-grid pointer-events-none absolute inset-0 z-0" />

          {/* Giant background wordmark */}
          <div
            ref={giantTextRef}
            aria-hidden="true"
            className="footer-giant-bg-text pointer-events-none absolute -bottom-6 left-1/2 z-0 -translate-x-1/2 select-none whitespace-nowrap"
          >
            THYNXAI
          </div>

          {/* 1. Diagonal Corporate Marquee */}
          <div
            aria-hidden="true"
            className="relative z-10 mt-6 w-full overflow-hidden border-y border-white/10 bg-navy/85 py-3 shadow-xl -rotate-1 scale-105 lg:absolute lg:top-8 lg:mt-0"
          >
            <div className="flex w-max animate-footer-scroll-marquee font-mono text-xs tracking-wider text-muted-dark">
              <MarqueeTrack />
              <MarqueeTrack />
            </div>
          </div>

          {/* 2. Center Conversion Headline & Magnetic Navigation Pills */}
          <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 pb-8 pt-12 sm:px-6 lg:px-8 lg:pt-24">
            <div ref={headingRef} className="text-center">
              <p className="font-heading text-xs font-medium tracking-wide text-pod-accent">
                {site.company.legalName} · {site.company.tagline}
              </p>
              <p className="mt-3 font-heading text-4xl font-medium tracking-tight text-white sm:text-6xl">
                Engineering What Comes Next
              </p>
            </div>

            <div ref={linksRef} className="mt-8 flex w-full flex-col items-center gap-5">
              {/* Primary Product & Engineering Track Magnetic Pills */}
              <nav aria-label="Product and division navigation" className="flex w-full flex-wrap justify-center gap-3">
                <MagneticButton
                  href="/qura"
                  activeMotion={footerInRange}
                  className="footer-glass-pill group flex items-center gap-2.5 rounded-full px-6 py-3 font-heading text-sm font-medium text-white"
                >
                  <Layers strokeWidth={1.5} className="h-4 w-4 text-pod-accent" />
                  <span>QurA-I Platform</span>
                </MagneticButton>

                <MagneticButton
                  href="/qura/pod"
                  activeMotion={footerInRange}
                  className="footer-glass-pill group flex items-center gap-2.5 rounded-full px-6 py-3 font-heading text-sm font-medium text-white"
                >
                  <Cpu strokeWidth={1.5} className="h-4 w-4 text-pod-accent" />
                  <span>QurA-Pod Infrastructure</span>
                </MagneticButton>

                <MagneticButton
                  href="/qura/connect"
                  activeMotion={footerInRange}
                  className="footer-glass-pill group flex items-center gap-2.5 rounded-full px-6 py-3 font-heading text-sm font-medium text-white"
                >
                  <Layers strokeWidth={1.5} className="h-4 w-4 text-pod-accent" />
                  <span>QurA-Connect SaaS</span>
                </MagneticButton>

                <MagneticButton
                  href="/concept"
                  activeMotion={footerInRange}
                  className="footer-glass-pill group flex items-center gap-2.5 rounded-full px-6 py-3 font-heading text-sm font-medium text-white"
                >
                  <Box strokeWidth={1.5} className="h-4 w-4 text-pod-accent" />
                  <span>3D Use Cases</span>
                </MagneticButton>

                <MagneticButton
                  href="/labs"
                  activeMotion={footerInRange}
                  className="footer-glass-pill group flex items-center gap-2.5 rounded-full px-6 py-3 font-heading text-sm font-medium text-white"
                >
                  <Microchip strokeWidth={1.5} className="h-4 w-4 text-pod-accent" />
                  <span>Thynx Labs</span>
                </MagneticButton>

                <MagneticButton
                  href="/contact"
                  activeMotion={footerInRange}
                  className="inline-flex items-center gap-2 rounded-full bg-offwhite px-6 py-3 font-heading text-sm font-medium text-navy transition-colors duration-150 hover:bg-white"
                >
                  <Mail strokeWidth={1.5} className="h-4 w-4" />
                  <span>Open enquiry form</span>
                  <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
                </MagneticButton>
              </nav>

              {/* Secondary Company, Registry & Legal Pills */}
              <nav aria-label="Company and legal navigation" className="flex w-full flex-wrap justify-center gap-2.5">
                {site.footer.labsLinks.slice(1).map((link) => (
                  <MagneticButton
                    key={link.href}
                    href={link.href}
                    activeMotion={footerInRange}
                    className="footer-glass-pill rounded-full px-4 py-2.5 text-xs font-medium text-muted-dark hover:text-white"
                  >
                    {link.label}
                  </MagneticButton>
                ))}
                {site.footer.legalLinks.map((legal) => (
                  <MagneticButton
                    key={legal.href}
                    href={legal.href}
                    activeMotion={footerInRange}
                    className="footer-glass-pill rounded-full px-4 py-2.5 text-xs font-medium text-muted-dark hover:text-white"
                  >
                    {legal.label}
                  </MagneticButton>
                ))}
              </nav>

              {/* Official corporate contact details */}
              <div className="mt-1 flex flex-col items-center justify-center gap-1.5 text-center font-mono text-xs text-muted-dark">
                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
                  <a
                    href={`mailto:${site.company.email}`}
                    className="transition-colors duration-150 hover:text-white"
                  >
                    {site.company.email}
                  </a>
                  <a
                    href={`tel:${site.company.phone.replace(/\s+/g, '')}`}
                    className="transition-colors duration-150 hover:text-white"
                  >
                    {site.company.phone}
                  </a>
                </div>
                <div className="flex flex-col items-center gap-0.5 text-[11px] text-muted-dark/85">
                  <span>{site.company.address}</span>
                  {site.company.corporateAddress && <span>{site.company.corporateAddress}</span>}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Bottom Bar */}
          <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 border-t border-white/10 px-4 py-6 sm:px-6 md:flex-row lg:px-8">
            <div className="order-2 text-center text-xs text-muted-dark md:order-1 md:text-left">
              {site.company.copyright}
            </div>

            <div className="footer-glass-pill order-1 flex flex-wrap items-center justify-center gap-4 rounded-full px-5 py-2.5 text-xs text-muted-dark md:order-2">
              {site.footer.socialLinks.map((social) =>
                social.href.startsWith('http') ? (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] transition-colors duration-150 hover:text-white"
                  >
                    {social.label}
                  </a>
                ) : (
                  <span key={social.label} className="font-mono text-[11px] text-muted-dark/75">
                    {social.label}
                  </span>
                ),
              )}
              <span aria-hidden="true" className="text-white/20">
                |
              </span>
              <CookieSettingsTrigger />
            </div>

            <MagneticButton
              onClick={scrollToTop}
              activeMotion={footerInRange}
              aria-label="Scroll back to top"
              className="footer-glass-pill group order-3 flex h-11 w-11 items-center justify-center rounded-full text-muted-dark hover:text-white"
            >
              <ArrowUp
                strokeWidth={1.5}
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5"
              />
            </MagneticButton>
          </div>
        </footer>
      </div>
    </>
  );
}
