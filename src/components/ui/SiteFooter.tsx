import Link from 'next/link';
import Image from 'next/image';
import type { SiteContent } from '@/lib/content';
import { PlaceholderBadge } from './PlaceholderBadge';

interface SiteFooterProps {
  site: SiteContent;
}

/**
 * Corporate footer matching PRD §6.2 Section 9 with quiet hairline structure.
 */
export function SiteFooter({ site }: SiteFooterProps) {
  return (
    <footer className="border-t border-white/[0.08] bg-navy text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Company information */}
          <div className="lg:col-span-4">
            <div className="inline-flex rounded-lg bg-surface-light px-3.5 py-2">
              <Image
                src={site.company.logoDarkSrc}
                alt={site.company.logoDarkAlt}
                width={152}
                height={34}
                className="h-6 w-auto object-contain"
              />
            </div>
            <p className="mt-4 font-heading text-sm font-medium text-white">
              {site.company.legalName}
            </p>
            <p className="mt-1 text-sm text-muted-dark">{site.company.tagline}</p>
            <div className="mt-4">
              <PlaceholderBadge variant="dark" label={site.company.address} />
            </div>
          </div>

          {/* Product links */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-medium text-muted-dark">Products</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {site.footer.productLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-dark transition-colors duration-150 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Thynx Labs & Company */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-medium text-muted-dark">
              Thynx Labs &amp; Company
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {site.footer.labsLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-dark transition-colors duration-150 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social Media */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-medium text-muted-dark">Contact &amp; Social</h2>
            <div className="mt-4 space-y-2 text-xs">
              <div>
                <PlaceholderBadge variant="dark" label={site.company.email} />
              </div>
              <div>
                <PlaceholderBadge variant="dark" label={site.company.phone} />
              </div>
              <div className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center font-heading text-sm font-medium text-white transition-colors duration-150 hover:text-pod-accent"
                >
                  Open enquiry form →
                </Link>
              </div>
            </div>

            <ul className="mt-4 flex flex-wrap gap-2">
              {site.footer.socialLinks.map((social) => (
                <li key={social.label}>
                  <Link
                    href={social.href}
                    className="inline-block rounded border border-white/10 px-2.5 py-1 font-mono text-[11px] text-muted-dark transition-colors duration-150 hover:border-white/25 hover:text-white"
                  >
                    {social.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-muted-dark sm:flex-row sm:items-center">
          <p>{site.company.copyright}</p>
          <div className="flex flex-wrap items-center gap-6">
            {site.footer.legalLinks.map((legal) => (
              <Link
                key={legal.href}
                href={legal.href}
                className="transition-colors duration-150 hover:text-white"
              >
                {legal.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
