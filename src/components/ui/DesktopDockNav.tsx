'use client';

import Link from 'next/link';
import type { SiteContent } from '@/lib/content';
import { Dock, DockIcon, DockItem, DockLabel } from './dock';
import { renderNavIcon } from './nav-icons';

export interface DesktopDockNavProps {
  navigation: SiteContent['navigation'];
  pathname: string;
  productsOpen: boolean;
  onHoverProducts: () => void;
  onToggleProducts: () => void;
  onCloseProducts: () => void;
}

function isRouteActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function DesktopDockNav({
  navigation,
  pathname,
  productsOpen,
  onHoverProducts,
  onToggleProducts,
  onCloseProducts,
}: DesktopDockNavProps) {
  return (
    <Dock
      panelHeight={44}
      baseSize={34}
      magnification={46}
      distance={115}
      tooltipPlacement="bottom"
      fixedContainerHeight
      ariaLabel="Primary navigation dock"
    >
      {navigation.map((item) => {
        const active = isRouteActive(pathname, item.href);

        if (item.children && item.children.length > 0) {
          const childActive = item.children.some((c) => isRouteActive(pathname, c.href));
          const highlightClass = childActive
            ? 'bg-offwhite text-navy'
            : productsOpen
              ? 'bg-navy-elevated text-white ring-1 ring-white/20'
              : 'bg-navy text-muted-dark hover:text-white';

          return (
            <div
              key={item.label}
              className="relative flex items-center"
              onMouseEnter={onHoverProducts}
            >
              <DockItem className={highlightClass}>
                {!productsOpen && <DockLabel>{item.label}</DockLabel>}
                <button
                  type="button"
                  aria-expanded={productsOpen}
                  aria-haspopup="menu"
                  aria-label={item.label}
                  onClick={onToggleProducts}
                  className="flex h-full w-full items-center justify-center rounded-lg focus-visible:outline-none"
                >
                  <DockIcon>{renderNavIcon(item.href)}</DockIcon>
                  <span className="sr-only">{item.label}</span>
                </button>
                {(childActive || productsOpen) && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-1 h-1 w-1 rounded-full bg-pod-accent"
                  />
                )}
              </DockItem>
            </div>
          );
        }

        return (
          <div
            key={item.href}
            className="flex items-center"
            onMouseEnter={onCloseProducts}
          >
            <DockItem
              className={active ? 'bg-offwhite text-navy' : 'bg-navy text-muted-dark hover:text-white'}
            >
              <DockLabel>{item.label}</DockLabel>
              <Link
                href={item.href}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className="flex h-full w-full items-center justify-center rounded-lg focus-visible:outline-none"
              >
                <DockIcon>{renderNavIcon(item.href)}</DockIcon>
                <span className="sr-only">{item.label}</span>
              </Link>
              {active && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1 h-1 w-1 rounded-full bg-pod-accent"
                />
              )}
            </DockItem>
          </div>
        );
      })}
    </Dock>
  );
}
