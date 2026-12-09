/**
 * Single source of truth for ThynxAI visual, typography, motion, and 3D tokens.
 * No hard-coded colour hex values may appear in components or stylesheets outside this file.
 */
export const TOKENS = {
  colors: {
    // Core brand palette (Agent Build Spec & PRD §5.1)
    navy: '#0B1630',
    navyDeep: '#071024',
    navyElevated: '#122144',
    graphite: '#2A2F3A',
    graphiteBorder: '#3C4454',
    electric: '#1D4ED8',
    electricHover: '#1E40AF',
    electricSoft: '#EAF0FF',
    offwhite: '#F6F7F9',
    surfaceLight: '#FFFFFF',
    surfaceBorderLight: '#DCE2EC',
    charcoal: '#14171C',
    white: '#FFFFFF',
    mutedDark: '#B3C0D6',
    mutedLight: '#4A5464',

    // Sub-product accents (distinct from each other, complementary to QurA-I blue/cyan)
    podAccent: '#00B4D8',
    podAccentText: '#0E7490',
    podAccentSoft: '#E0F7FA',
    connectAccent: '#4F46E5',
    connectAccentSoft: '#EEF2FF',
    danger: '#B91C1C',
    dangerSoft: '#FEF2F2',

    // 3D architectural container pod & studio lighting tokens
    podShellWhite: '#ECF1F8',
    podFrameBlue: '#1D4ED8',
    podSolarFrame: '#94A3B8',
    podSolarSilicon: '#0E224A',
    podGlass: '#7DD3FC',
    podRackMetal: '#1F2737',
    podBedLinen: '#E2E8F0',
    podBlueprintGrid: '#1D4682',
    podLedCyan: '#38BDF8',
    podLedAmber: '#F59E0B',

    // Accreditation medallion seal palette
    certGold: '#D4AF37',
    certGoldLight: '#F3D678',
    certEmerald: '#10B981',
    certOrange: '#EA580C',
  },
  fonts: {
    heading: 'var(--font-sora), system-ui, sans-serif',
    body: 'var(--font-inter), system-ui, sans-serif',
    mono: 'var(--font-jetbrains-mono), ui-monospace, monospace',
  },
  motion: {
    easeCubic: [0.22, 1, 0.36, 1] as const,
    easeCss: 'cubic-bezier(0.22, 1, 0.36, 1)',
    uiMs: 300,
    revealMs: 750,
  },
} as const;

export type TokenColorKey = keyof typeof TOKENS.colors;

const CSS_VAR_MAP: Array<[string, string]> = [
  ['--token-navy', TOKENS.colors.navy],
  ['--token-navy-deep', TOKENS.colors.navyDeep],
  ['--token-navy-elevated', TOKENS.colors.navyElevated],
  ['--token-graphite', TOKENS.colors.graphite],
  ['--token-graphite-border', TOKENS.colors.graphiteBorder],
  ['--token-electric', TOKENS.colors.electric],
  ['--token-electric-hover', TOKENS.colors.electricHover],
  ['--token-electric-soft', TOKENS.colors.electricSoft],
  ['--token-offwhite', TOKENS.colors.offwhite],
  ['--token-surface-light', TOKENS.colors.surfaceLight],
  ['--token-surface-border-light', TOKENS.colors.surfaceBorderLight],
  ['--token-charcoal', TOKENS.colors.charcoal],
  ['--token-white', TOKENS.colors.white],
  ['--token-muted-dark', TOKENS.colors.mutedDark],
  ['--token-muted-light', TOKENS.colors.mutedLight],
  ['--token-pod-accent', TOKENS.colors.podAccent],
  ['--token-pod-accent-text', TOKENS.colors.podAccentText],
  ['--token-pod-accent-soft', TOKENS.colors.podAccentSoft],
  ['--token-connect-accent', TOKENS.colors.connectAccent],
  ['--token-connect-accent-soft', TOKENS.colors.connectAccentSoft],
  ['--token-danger', TOKENS.colors.danger],
  ['--token-danger-soft', TOKENS.colors.dangerSoft],
  ['--token-cert-gold', TOKENS.colors.certGold],
  ['--token-cert-gold-light', TOKENS.colors.certGoldLight],
  ['--token-cert-emerald', TOKENS.colors.certEmerald],
  ['--token-cert-orange', TOKENS.colors.certOrange],
  ['--token-ease', TOKENS.motion.easeCss],
  ['--token-ui-ms', `${TOKENS.motion.uiMs}ms`],
  ['--token-reveal-ms', `${TOKENS.motion.revealMs}ms`],
];

/** Serializes token values to CSS custom properties for :root injection. */
export function tokensToCssString(): string {
  const declarations = CSS_VAR_MAP.map(([name, val]) => `${name}:${val};`).join('');
  return `:root{${declarations}}`;
}
