import Link from 'next/link';
import Image from 'next/image';
import type { SiteContent } from '@/lib/content';
import { PlaceholderBadge } from './PlaceholderBadge';

interface SiteFooterProps {
  site: SiteContent;
}

/**
 * Corporate footer matching PRD §6.2 Section 9:
 * Company information, Product links, Thynx Labs, Contact details,
 * Social media, Privacy policy, Terms and conditions, Copyright.
 */
export function SiteFooter({ site }: SiteFooterProps) {
  return (
    <footer className="border-t border-graphite-border bg-navy text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Company information */}
          <div className="lg:col-span-4">
            <div className="inline-flex rounded-lg border border-graphite-border/40 bg-surface-light px-3.5 py-2 shadow-sm">
              <Image
                src={site.company.logoDarkSrc}
                alt={site.company.logoDarkAlt}
                width={152}
                height={34}
                className="h-7 w-auto object-contain"
              />
            </div>
            <p className="mt-4 font-heading text-sm font-semibold text-white">
              {site.company.legalName}
            </p>
            <p className="mt-1 text-sm text-muted-dark">{site.company.tagline}</p>
            <div className="mt-4 space-y-2 text-xs text-muted-dark">
              <div>
                <span className="font-mono uppercase tracking-wider text-pod-accent">
                  Registered Office
                </span>
                <div className="mt-1">
                  <PlaceholderBadge variant="dark" label={site.company.address} />
                </div>
              </div>
            </div>
          </div>

          {/* Product links */}
          <div className="lg:col-span-2">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-dark">
              Products
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {site.footer.productLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-dark transition-colors duration-200 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Thynx Labs & Company */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-dark">
              Thynx Labs &amp; Company
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {site.footer.labsLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-dark transition-colors duration-200 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social Media */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-dark">
              Contact &amp; Social
            </h2>
            <div className="mt-4 space-y-2.5 text-xs">
              <div>
                <PlaceholderBadge variant="dark" label={site.company.email} />
              </div>
              <div>
                <PlaceholderBadge variant="dark" label={site.company.phone} />
              </div>
              <div className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center font-heading text-sm font-semibold text-electric hover:text-electric-hover"
                >
                  Open Enquiry Page →
                </Link>
              </div>
            </div>

            <ul className="mt-4 flex flex-wrap gap-2">
              {site.footer.socialLinks.map((social) => (
                <li key={social.label}>
                  <Link
                    href={social.href}
                    className="inline-block rounded border border-graphite-border px-2.5 py-1 font-mono text-[11px] text-muted-dark hover:border-electric hover:text-white"
                  >
                    {social.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar: Privacy Policy, Terms & Conditions, Copyright */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-graphite-border pt-6 text-xs text-muted-dark sm:flex-row sm:items-center">
          <p>{site.company.copyright}</p>
          <div className="flex flex-wrap items-center gap-6">
            {site.footer.legalLinks.map((legal) => (
              <Link
                key={legal.href}
                href={legal.href}
                className="transition-colors duration-200 hover:text-white"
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
