'use client';

import Link from 'next/link';
import type { SiteContent } from '@/lib/content';
import { Dock, DockIcon, DockItem, DockLabel } from './dock';
import { renderNavIcon } from './nav-icons';

export interface DesktopDockNavProps {
  navigation: SiteContent['navigation'];
  pathname: string;
  productsOpen: boolean;
  setProductsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  dropdownRef: React.RefObject<HTMLDivElement | null>;
}

function isRouteActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function DesktopDockNav({
  navigation,
  pathname,
  productsOpen,
  setProductsOpen,
  dropdownRef,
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
          return (
            <div
              key={item.label}
              ref={dropdownRef}
              className="relative flex items-center"
              onMouseEnter={() => setProductsOpen(true)}
              onMouseLeave={() => setProductsOpen(false)}
            >
              <DockItem
                className={
                  childActive ? 'bg-offwhite text-navy' : 'bg-navy text-muted-dark hover:text-white'
                }
              >
                {!productsOpen && <DockLabel>{item.label}</DockLabel>}
                <button
                  type="button"
                  aria-expanded={productsOpen}
                  aria-haspopup="menu"
                  aria-label={item.label}
                  onClick={() => setProductsOpen((prev) => !prev)}
                  className="flex h-full w-full items-center justify-center rounded-lg focus-visible:outline-none"
                >
                  <DockIcon>{renderNavIcon(item.href)}</DockIcon>
                </button>
                {childActive && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-1 h-1 w-1 rounded-full bg-pod-accent"
                  />
                )}
              </DockItem>

              {productsOpen && (
                <div
                  role="menu"
                  className="thynx-drop-enter absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 pt-3"
                >
                  <div className="rounded-xl border border-white/10 bg-navy-elevated p-2 shadow-2xl">
                    {item.children.map((child) => {
                      const subActive = pathname === child.href;
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          role="menuitem"
                          aria-current={subActive ? 'page' : undefined}
                          onClick={() => setProductsOpen(false)}
                          className={`block rounded-lg px-3 py-2.5 transition-colors duration-150 ${
                            subActive ? 'bg-white/[0.08]' : 'hover:bg-white/[0.05]'
                          }`}
                        >
                          <div className="flex items-center justify-between font-heading text-sm font-medium text-white">
                            <span>{child.label}</span>
                            {subActive && (
                              <span className="font-mono text-[11px] text-pod-accent">Active</span>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs text-muted-dark">{child.summary}</div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        }

        return (
          <DockItem
            key={item.href}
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
            </Link>
            {active && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1 h-1 w-1 rounded-full bg-pod-accent"
              />
            )}
          </DockItem>
        );
      })}
    </Dock>
  );
}
