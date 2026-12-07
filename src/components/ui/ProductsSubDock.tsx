'use client';

import Link from 'next/link';
import { Activity, Cpu, Layers, Truck } from 'lucide-react';

interface ProductSubItem {
  label: string;
  href: string;
  summary: string;
}

interface ProductsSubDockProps {
  items: ProductSubItem[];
  pathname: string;
  onClose: () => void;
}

function renderProductIcon(href: string, active: boolean) {
  const iconClass = `h-4 w-4 ${active ? 'text-pod-accent-text' : 'text-pod-accent'}`;
  if (href === '/qura/pod') return <Cpu strokeWidth={1.6} className={iconClass} aria-hidden="true" />;
  if (href === '/qura/move') return <Truck strokeWidth={1.6} className={iconClass} aria-hidden="true" />;
  if (href === '/qura/connect') {
    return <Activity strokeWidth={1.6} className={iconClass} aria-hidden="true" />;
  }
  return <Layers strokeWidth={1.6} className={iconClass} aria-hidden="true" />;
}

/**
 * Centered translucent sub-dock tray matching the primary Dock bar's exact
 * frosted glass geometry, inner tile radii, and active/inactive contrast tokens.
 */
export function ProductsSubDock({ items, pathname, onClose }: ProductsSubDockProps) {
  return (
    <div
      role="menu"
      aria-label="QurA-I product suite"
      className="thynx-drop-enter absolute left-1/2 top-full z-50 w-[min(700px,calc(100vw-2rem))] -translate-x-1/2 pt-2"
    >
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/15 bg-navy/75 p-1.5 shadow-[0_14px_34px_rgba(7,16,36,0.45)] backdrop-blur-md sm:grid-cols-4">
        {items.map((child) => {
          const active = pathname === child.href;
          return (
            <Link
              key={child.href}
              href={child.href}
              role="menuitem"
              aria-current={active ? 'page' : undefined}
              onClick={onClose}
              className={`group relative flex flex-col justify-between rounded-lg p-3 transition-colors duration-150 focus-visible:outline-none ${
                active
                  ? 'bg-offwhite text-navy'
                  : 'bg-navy/90 text-white hover:bg-navy-elevated'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-heading text-sm font-medium">
                    {renderProductIcon(child.href, active)}
                    <span>{child.label}</span>
                  </div>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-pod-accent-text"
                    />
                  )}
                </div>
                <p
                  className={`mt-1.5 text-xs leading-snug ${
                    active ? 'text-muted-light' : 'text-muted-dark'
                  }`}
                >
                  {child.summary}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
