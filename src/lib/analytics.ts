declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
    __THYNX_EVENTS__?: Array<Record<string, unknown>>;
  }
}

/**
 * Fires a conversion event only when cookie analytics consent is granted (or records locally in test memory).
 */
export function trackConversionEvent(eventName: string, params: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  const payload = { event: eventName, ...params, timestamp: Date.now() };
  window.__THYNX_EVENTS__ = window.__THYNX_EVENTS__ ?? [];
  window.__THYNX_EVENTS__.push(payload);

  const consent = window.localStorage.getItem('thynx-cookie-consent');
  if (consent === 'accepted') {
    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push(payload);
    window.gtag?.('event', eventName, params);
  }
}
