'use client';

import { useEffect, useRef, useState, type ComponentType } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import type { SiteContent } from '@/lib/content';
import { useCapabilityTier } from '@/components/3d/capability-tier';
import { ProductsSubDock } from './ProductsSubDock';
import { renderNavIcon } from './nav-icons';
import type { DesktopDockNavProps } from './DesktopDockNav';

interface SiteHeaderProps {
  site: SiteContent;
}

const LIGHT_TOP_PREFIXES = [
  '/qura/connect',
  '/team',
  '/recognition',
  '/contact',
  '/privacy',
  '/terms',
  '/insights',
];

function isLightTopRoute(pathname: string): boolean {
  return LIGHT_TOP_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function detectLightSurfaceUnderHeader(headerEl: HTMLElement | null): boolean | null {
  if (typeof document === 'undefined' || !headerEl) return null;
  const elements = document.elementsFromPoint(48, 32);
  for (const el of elements) {
    if (headerEl.contains(el)) continue;
    const bg = window.getComputedStyle(el).backgroundColor;
    const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!match) continue;
    const alpha = match[4] !== undefined ? Number(match[4]) : 1;
    if (alpha < 0.45) continue;
    const luminance = (Number(match[1]) * 299 + Number(match[2]) * 587 + Number(match[3]) * 114) / 1000;
    return luminance > 145;
  }
  return null;
}

/**
 * Fully clear-transparent floating top navigation featuring Framer Motion magnetic Dock on
 * interactive tiers and dynamic light/dark surface ink adaptation across scroll sections.
 */
export function SiteHeader({ site }: SiteHeaderProps) {
  const pathname = usePathname();
  const tier = useCapabilityTier();
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [surfaceLight, setSurfaceLight] = useState<boolean>(() => isLightTopRoute(pathname));
  const [LoadedDock, setLoadedDock] = useState<ComponentType<DesktopDockNavProps> | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const hoverOpenedAtRef = useRef(0);

  const openProductsByHover = () => {
    setProductsOpen((prev) => {
      if (!prev) hoverOpenedAtRef.current = Date.now();
      return true;
    });
  };

  const toggleProductsByClick = () => {
    setProductsOpen((prev) => {
      if (prev && Date.now() - hoverOpenedAtRef.current < 450) {
        return true;
      }
      return !prev;
    });
  };

  const useInteractiveDock = tier === 'high' || tier === 'mid';

  useEffect(() => {
    if (!useInteractiveDock) return;
    let active = true;
    import('./DesktopDockNav').then((mod) => {
      if (active) setLoadedDock(() => mod.default);
    });
    return () => {
      active = false;
    };
  }, [useInteractiveDock]);

  useEffect(() => {
    let rafId = 0;
    const updateSurface = () => {
      rafId = 0;
      const detected = detectLightSurfaceUnderHeader(headerRef.current);
      setSurfaceLight(detected ?? isLightTopRoute(pathname));
    };

    const scheduleCheck = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateSurface);
      }
    };

    // Initial check + deferred settle check after route transitions
    const initialId = window.setTimeout(updateSurface, 80);
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });
    return () => {
      window.clearTimeout(initialId);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
    };
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProductsOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setProductsOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  function isRouteActive(href: string): boolean {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const useLightChrome = !mobileOpen && surfaceLight;
  const productsItem = site.navigation.find((item) => item.children && item.children.length > 0);

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        mobileOpen ? 'pointer-events-auto bg-navy/95 backdrop-blur-xl' : 'pointer-events-none bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group pointer-events-auto flex shrink-0 items-center transition-opacity duration-200 hover:opacity-90 focus-visible:rounded"
          aria-label="QurA-I — Home"
        >
          <Image
            src={useLightChrome ? '/images/logos/qura-blue.webp' : '/images/logos/qura-white.webp'}
            alt="QurA-I — Engineering Intelligent Solutions"
            width={160}
            height={47}
            priority
            sizes="160px"
            className="h-8 w-auto object-contain sm:h-9"
          />
        </Link>

        {/* SSR-crawlable complete site navigation directory for desktop & mobile-first crawlers */}
        <nav aria-label="Full site directory" className="sr-only">
          <ul>
            {site.navigation.map((item) => (
              <li key={item.label}>
                <Link href={item.href}>{item.label}</Link>
                {item.children && item.children.length > 0 && (
                  <ul>
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link href={child.href}>{child.label}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Desktop navigation: magnetic Framer Motion Dock + centered translucent Products sub-dock */}
        <nav
          ref={dropdownRef}
          aria-label="Primary navigation"
          onMouseLeave={() => setProductsOpen(false)}
          className="pointer-events-auto relative hidden items-center lg:flex"
        >
          {useInteractiveDock && LoadedDock ? (
            <LoadedDock
              navigation={site.navigation}
              pathname={pathname}
              productsOpen={productsOpen}
              onHoverProducts={openProductsByHover}
              onToggleProducts={toggleProductsByClick}
              onCloseProducts={() => setProductsOpen(false)}
            />
          ) : (
            <div
              role="toolbar"
              aria-label="Primary navigation dock"
              className="mx-auto flex h-[44px] w-fit items-center gap-1.5 rounded-xl border border-white/15 bg-navy/75 px-2 backdrop-blur-md"
            >
              {site.navigation.map((item) => {
                const active = isRouteActive(item.href);
                if (item.children && item.children.length > 0) {
                  const childActive = item.children.some((c) => isRouteActive(c.href));
                  return (
                    <button
                      key={item.label}
                      type="button"
                      aria-expanded={productsOpen}
                      aria-haspopup="menu"
                      aria-label={item.label}
                      onMouseEnter={openProductsByHover}
                      onClick={toggleProductsByClick}
                      className={`flex h-[34px] w-[34px] items-center justify-center rounded-lg transition-colors duration-150 ${
                        childActive
                          ? 'bg-offwhite text-navy'
                          : productsOpen
                            ? 'bg-navy-elevated text-white ring-1 ring-white/20'
                            : 'bg-navy text-muted-dark hover:text-white'
                      }`}
                    >
                      {renderNavIcon(item.href, 'h-4 w-4')}
                      <span className="sr-only">{item.label}</span>
                    </button>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-label={item.label}
                    aria-current={active ? 'page' : undefined}
                    onMouseEnter={() => setProductsOpen(false)}
                    className={`flex h-[34px] w-[34px] items-center justify-center rounded-lg transition-colors duration-150 ${
                      active
                        ? 'bg-offwhite text-navy'
                        : 'bg-navy text-muted-dark hover:text-white'
                    }`}
                  >
                    {renderNavIcon(item.href, 'h-4 w-4')}
                    <span className="sr-only">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          )}

          {productsOpen && productsItem?.children && (
            <ProductsSubDock
              items={productsItem.children}
              pathname={pathname}
              onClose={() => setProductsOpen(false)}
            />
          )}
        </nav>

        <div className="pointer-events-auto flex shrink-0 items-center gap-3">
          <Link
            href="/contact"
            className={`hidden h-9 items-center whitespace-nowrap rounded-lg px-4 text-sm font-medium shadow-sm transition-[background-color,color,transform] duration-150 active:scale-[0.98] sm:inline-flex ${
              useLightChrome
                ? 'bg-navy text-white hover:bg-navy-elevated'
                : 'bg-offwhite text-navy hover:bg-white'
            }`}
          >
            Work with us
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-12 w-12 items-center justify-center rounded-lg border backdrop-blur-md transition-colors duration-150 lg:hidden ${
              useLightChrome
                ? 'border-charcoal/15 bg-surface-light/85 text-navy hover:border-charcoal/30'
                : 'border-white/15 bg-navy/45 text-white hover:border-white/30'
            }`}
          >
            {mobileOpen ? (
              <X strokeWidth={1.5} className="h-5 w-5" />
            ) : (
              <Menu strokeWidth={1.5} className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="thynx-drop-enter border-t border-white/[0.08] bg-navy px-4 py-4 lg:hidden"
        >
          <ul className="space-y-1">
            {site.navigation.map((item) => {
              const active = isRouteActive(item.href);
              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-lg px-3 py-3 font-heading text-base font-medium transition-colors duration-150 ${
                      active
                        ? 'bg-white/[0.08] text-white'
                        : 'text-muted-dark hover:bg-white/[0.05] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                  {item.children && (
                    <ul className="ml-3 mt-1 space-y-1 border-l border-white/10 pl-4">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            onClick={() => setMobileOpen(false)}
                            className="block rounded-lg px-3 py-2 text-sm text-muted-dark transition-colors duration-150 hover:text-white"
                          >
                            <span className="font-medium text-white">{child.label}</span>
                            <span className="block text-xs text-muted-dark">{child.summary}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="mt-4 border-t border-white/[0.08] pt-4">
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="flex h-10 w-full items-center justify-center rounded-lg bg-offwhite px-4 text-sm font-medium text-navy transition-colors duration-150 hover:bg-white"
            >
              Work with us
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
