'use client';

import { useEffect, useRef, useState, type ComponentType } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import type { SiteContent } from '@/lib/content';
import { useCapabilityTier } from '@/components/3d/capability-tier';
import { renderNavIcon } from './nav-icons';
import type { DesktopDockNavProps } from './DesktopDockNav';

interface SiteHeaderProps {
  site: SiteContent;
}

/**
 * Quiet architectural top navigation featuring Framer Motion magnetic Dock on interactive tiers
 * and zero-spring accessible icon bar on static/reduced-motion tiers (preserving <=200 KB pre-3D budget).
 */
export function SiteHeader({ site }: SiteHeaderProps) {
  const pathname = usePathname();
  const tier = useCapabilityTier();
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [LoadedDock, setLoadedDock] = useState<ComponentType<DesktopDockNavProps> | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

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
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  return (
    <header
      className={`sticky top-0 z-50 border-b border-white/[0.08] bg-navy transition-shadow duration-200 ${
        scrolled ? 'shadow-[0_6px_24px_rgba(7,16,36,0.35)]' : ''
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 font-heading text-base font-medium tracking-wide text-white focus-visible:rounded"
          aria-label={`${site.company.name} — Home`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5 text-pod-accent transition-transform duration-200 group-hover:scale-95"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
          >
            <rect x="3" y="3" width="18" height="18" rx="4" />
            <path d="M8 12h8M12 8v8" />
          </svg>
          <span>
            THYNX<span className="text-pod-accent">AI</span>
          </span>
        </Link>

        {/* Desktop navigation: magnetic Framer Motion Dock once loaded, accessible static bar prior without flicker */}
        <nav aria-label="Primary navigation" className="hidden items-center lg:flex">
          {useInteractiveDock && LoadedDock ? (
            <LoadedDock
              navigation={site.navigation}
              pathname={pathname}
              productsOpen={productsOpen}
              setProductsOpen={setProductsOpen}
              dropdownRef={dropdownRef}
            />
          ) : (
            <div
              role="toolbar"
              aria-label="Primary navigation dock"
              className="mx-auto flex h-[44px] w-fit items-center gap-1.5 rounded-xl border border-white/10 bg-navy-elevated/90 px-2"
            >
              {site.navigation.map((item) => {
                const active = isRouteActive(item.href);
                if (item.children && item.children.length > 0) {
                  const childActive = item.children.some((c) => isRouteActive(c.href));
                  return (
                    <div key={item.label} ref={dropdownRef} className="relative flex items-center">
                      <button
                        type="button"
                        aria-expanded={productsOpen}
                        aria-haspopup="menu"
                        aria-label={item.label}
                        onClick={() => setProductsOpen((prev) => !prev)}
                        className={`flex h-[34px] w-[34px] items-center justify-center rounded-lg transition-colors duration-150 ${
                          childActive
                            ? 'bg-offwhite text-navy'
                            : 'bg-navy text-muted-dark hover:text-white'
                        }`}
                      >
                        {renderNavIcon(item.href, 'h-4 w-4')}
                      </button>
                      {productsOpen && (
                        <div
                          role="menu"
                          className="thynx-drop-enter absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 pt-3"
                        >
                          <div className="rounded-xl border border-white/10 bg-navy-elevated p-2 shadow-2xl">
                            {item.children.map((child) => (
                              <Link
                                key={child.href}
                                href={child.href}
                                role="menuitem"
                                onClick={() => setProductsOpen(false)}
                                className="block rounded-lg px-3 py-2.5 transition-colors duration-150 hover:bg-white/[0.05]"
                              >
                                <div className="font-heading text-sm font-medium text-white">
                                  {child.label}
                                </div>
                                <div className="mt-0.5 text-xs text-muted-dark">{child.summary}</div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-label={item.label}
                    aria-current={active ? 'page' : undefined}
                    className={`flex h-[34px] w-[34px] items-center justify-center rounded-lg transition-colors duration-150 ${
                      active
                        ? 'bg-offwhite text-navy'
                        : 'bg-navy text-muted-dark hover:text-white'
                    }`}
                  >
                    {renderNavIcon(item.href, 'h-4 w-4')}
                  </Link>
                );
              })}
            </div>
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/contact"
            className="hidden h-9 items-center whitespace-nowrap rounded-lg bg-offwhite px-4 text-sm font-medium text-navy transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.98] sm:inline-flex"
          >
            Work with us
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white transition-colors duration-150 hover:border-white/25 lg:hidden"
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
                    className={`block rounded-lg px-3 py-2.5 font-heading text-base font-medium transition-colors duration-150 ${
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
