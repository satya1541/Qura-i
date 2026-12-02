'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown, Menu, X } from 'lucide-react';
import type { SiteContent } from '@/lib/content';

interface SiteHeaderProps {
  site: SiteContent;
}

/**
 * Quiet architectural top navigation (PRD §6.1 + unslop chrome restraint).
 */
export function SiteHeader({ site }: SiteHeaderProps) {
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-navy/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center font-heading text-base font-medium tracking-wide text-white focus-visible:rounded"
          aria-label={`${site.company.name} — Home`}
        >
          THYNX<span className="text-electric">AI</span>
        </Link>

        {/* Desktop navigation (PRD §6.1) */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {site.navigation.map((item) => {
            if (item.children && item.children.length > 0) {
              return (
                <div
                  key={item.label}
                  ref={dropdownRef}
                  className="relative"
                  onMouseEnter={() => setProductsOpen(true)}
                  onMouseLeave={() => setProductsOpen(false)}
                >
                  <button
                    type="button"
                    aria-expanded={productsOpen}
                    aria-haspopup="menu"
                    onClick={() => setProductsOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-normal text-muted-dark transition-colors duration-150 hover:text-white"
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      strokeWidth={1.5}
                      className={`h-4 w-4 transition-transform duration-150 ${
                        productsOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {productsOpen && (
                    <div role="menu" className="absolute left-0 top-full w-72 pt-2">
                      <div className="rounded-xl border border-white/10 bg-navy-elevated p-2 shadow-2xl">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            role="menuitem"
                            onClick={() => setProductsOpen(false)}
                            className="block rounded-lg px-3 py-2.5 transition-colors duration-150 hover:bg-white/[0.06]"
                          >
                            <div className="font-heading text-sm font-medium text-white">
                              {child.label}
                            </div>
                            <div className="mt-0.5 text-xs text-muted-dark">
                              {child.summary}
                            </div>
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
                className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-normal text-muted-dark transition-colors duration-150 hover:text-white"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/contact"
            className="hidden h-9 items-center whitespace-nowrap rounded-lg bg-offwhite px-4 text-sm font-medium text-navy transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.98] sm:inline-flex"
          >
            Work With Us
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white lg:hidden"
          >
            {mobileOpen ? <X strokeWidth={1.5} className="h-5 w-5" /> : <Menu strokeWidth={1.5} className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/[0.08] bg-navy px-4 py-4 lg:hidden"
        >
          <ul className="space-y-1">
            {site.navigation.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-3 py-2.5 font-heading text-base font-medium text-white hover:bg-white/[0.06]"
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
                          className="block rounded-lg px-3 py-2 text-sm text-muted-dark hover:text-white"
                        >
                          <span className="font-medium text-white">{child.label}</span>
                          <span className="block text-xs text-muted-dark">{child.summary}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-white/[0.08] pt-4">
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="flex h-10 w-full items-center justify-center rounded-lg bg-offwhite px-4 text-sm font-medium text-navy"
            >
              Work With Us
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
