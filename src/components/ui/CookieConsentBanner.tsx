'use client';

import Link from 'next/link';
import { updateCookieConsent, useCookieConsent } from '@/lib/consent-store';

/**
 * Accessible GDPR/DPDP-aligned cookie consent banner controlling optional GA4 telemetry.
 */
export function CookieConsentBanner() {
  const consent = useCookieConsent();

  if (consent !== 'unset') {
    return null;
  }

  return (
    <aside
      role="region"
      aria-label="Cookie consent"
      data-testid="cookie-consent-banner"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl rounded-xl border border-charcoal/15 bg-surface-light p-4 text-charcoal shadow-lg sm:left-auto sm:p-5"
    >
      <div className="space-y-3">
        <div>
          <p className="font-heading text-sm font-medium text-charcoal">
            Analytics &amp; privacy preferences
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-light">
            Thynx AI Private Limited uses essential storage for enquiry routing and optional GA4
            analytics only if you consent. Read our{' '}
            <Link href="/privacy" className="underline hover:text-electric">
              Privacy Policy
            </Link>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            data-testid="cookie-decline-btn"
            onClick={() => updateCookieConsent('declined')}
            className="inline-flex h-11 items-center rounded-lg border border-charcoal/20 bg-offwhite px-4 font-heading text-xs font-medium text-charcoal transition-colors duration-150 hover:border-charcoal"
          >
            Decline optional
          </button>
          <button
            type="button"
            data-testid="cookie-accept-btn"
            onClick={() => updateCookieConsent('accepted')}
            className="inline-flex h-11 items-center rounded-lg bg-navy px-4 font-heading text-xs font-medium text-white transition-colors duration-150 hover:bg-electric"
          >
            Accept analytics
          </button>
        </div>
      </div>
    </aside>
  );
}
