'use client';

import Script from 'next/script';
import { useCookieConsent } from '@/lib/consent-store';

/**
 * Loads GA4 only when both NEXT_PUBLIC_GA_MEASUREMENT_ID is configured
 * and the visitor has explicitly accepted optional analytics cookies.
 */
export function GoogleAnalytics() {
  const consent = useCookieConsent();
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();

  if (!measurementId || consent !== 'accepted') {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`}
        strategy="afterInteractive"
      />
      <Script id="thynx-ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', ${JSON.stringify(measurementId)}, { anonymize_ip: true });`}
      </Script>
    </>
  );
}
