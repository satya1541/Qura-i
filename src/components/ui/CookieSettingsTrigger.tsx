'use client';

import { updateCookieConsent } from '@/lib/consent-store';

export function CookieSettingsTrigger() {
  return (
    <button
      type="button"
      data-testid="cookie-preferences-trigger"
      onClick={() => updateCookieConsent('unset')}
      className="text-left text-xs text-muted-dark transition-colors duration-150 hover:text-white"
    >
      Cookie preferences
    </button>
  );
}
