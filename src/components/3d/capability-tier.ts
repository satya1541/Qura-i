import { useSyncExternalStore } from 'react';
import { POD_CONFIG } from '@content/pod.config';

export type CapabilityTier = 'high' | 'mid' | 'static';

declare global {
  interface Window {
    __QURA_FORCE_TIER__?: CapabilityTier;
    __QURA_3D_STATS__?: {
      triangles: number;
      calls: number;
      tier: CapabilityTier;
      hasCustomGlb: boolean;
    };
  }
}

interface NavigatorConnection {
  saveData?: boolean;
}

interface NavigatorWithCapabilities extends Navigator {
  connection?: NavigatorConnection;
  deviceMemory?: number;
}

let cachedGpuSupport: { supported: boolean; isIntegrated: boolean } | null = null;

function probeGpuSupport(): { supported: boolean; isIntegrated: boolean } {
  if (cachedGpuSupport) return cachedGpuSupport;
  let gl: WebGL2RenderingContext | null = null;
  const probeCanvas = document.createElement('canvas');
  try {
    gl = probeCanvas.getContext('webgl2', {
      failIfMajorPerformanceCaveat: false,
    });
  } catch {
    gl = null;
  }

  if (!gl) {
    cachedGpuSupport = { supported: false, isIntegrated: false };
    return cachedGpuSupport;
  }

  let rendererName = '';
  try {
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      rendererName = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? '').toLowerCase();
    }
  } catch {
    rendererName = '';
  }

  const loseContext = gl.getExtension('WEBGL_lose_context');
  loseContext?.loseContext();

  cachedGpuSupport = {
    supported: true,
    isIntegrated: /intel|uhd|iris|mali|adreno|apple gpu/i.test(rendererName),
  };
  return cachedGpuSupport;
}

/**
 * Detects WebGL2 support, reduced-motion preference, saveData, and GPU tier
 * before mounting any 3D canvas (Spec § Capability tiers).
 */
export function resolveCapabilityTier(): CapabilityTier {
  if (typeof window === 'undefined') return 'static';

  const params = new URLSearchParams(window.location.search);
  const queryTier = params.get('tier');
  if (queryTier === 'static' || queryTier === 'mid' || queryTier === 'high') {
    return queryTier;
  }

  if (window.__QURA_FORCE_TIER__) {
    return window.__QURA_FORCE_TIER__;
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'static';
  }

  const nav = navigator as NavigatorWithCapabilities;
  if (nav.connection?.saveData) {
    return 'static';
  }

  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) {
    return 'static';
  }

  const gpu = probeGpuSupport();
  if (!gpu.supported) {
    return 'static';
  }

  const isMobileViewport = window.innerWidth < 768;
  const isMobileUA = /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
  const isLowCoreCount = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency < 4;
  const isLowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;

  if (isMobileViewport || isMobileUA || isLowCoreCount || isLowMemory || (gpu.isIntegrated && isMobileViewport)) {
    return 'mid';
  }

  return 'high';
}

const subscribeNoop = () => () => {};

/**
 * Synchronous React 19 hydration-safe capability hook (no rAF race on static/reduced tiers).
 */
export function useCapabilityTier(): CapabilityTier | null {
  return useSyncExternalStore(
    subscribeNoop,
    () => resolveCapabilityTier(),
    () => null,
  );
}

export function getHeroSceneAccessibleDescription(): string {
  const modulesList = POD_CONFIG.modules.map((m) => m.label).join(', ');
  return `Interactive 3D concept visualisation of the modular QurA-Pod healthcare container assembling from: ${modulesList}.`;
}
