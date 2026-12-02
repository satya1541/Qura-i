'use client';

import { useSyncExternalStore } from 'react';

export const CONSENT_STORAGE_KEY = 'thynx-cookie-consent';
const CONSENT_EVENT = 'thynx-consent-updated';

export type ConsentValue = 'accepted' | 'declined' | 'unset' | 'server';

function subscribe(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener('storage', handler);
  window.addEventListener(CONSENT_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(CONSENT_EVENT, handler);
  };
}

function getSnapshot(): ConsentValue {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (raw === 'accepted' || raw === 'declined') {
      return raw;
    }
    return 'unset';
  } catch {
    return 'unset';
  }
}

function getServerSnapshot(): ConsentValue {
  return 'server';
}

export function useCookieConsent(): ConsentValue {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function updateCookieConsent(value: 'accepted' | 'declined' | 'unset') {
  try {
    if (value === 'unset') {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
    } else {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, value);
    }
  } catch {
    // Ignore storage access restrictions in locked-down browser contexts
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}
