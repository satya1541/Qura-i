import type { ReactNode } from 'react';

interface PlaceholderBadgeProps {
  label?: string;
  variant?: 'dark' | 'light';
  children?: ReactNode;
}

/**
 * Quiet inline mono marker for missing owner-supplied facts (Spec Ground Rule #2).
 * Follows unslop rules: hairline border at ~8% ink opacity, no glowing pills.
 */
export function PlaceholderBadge({
  label = '[OWNER TO SUPPLY]',
  variant = 'light',
  children,
}: PlaceholderBadgeProps) {
  const surfaceClasses =
    variant === 'dark'
      ? 'border-white/10 bg-navy-elevated/60 text-muted-dark'
      : 'border-charcoal/10 bg-offwhite text-muted-light';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px] font-normal tracking-normal ${surfaceClasses}`}
    >
      <span>{label}</span>
      {children}
    </span>
  );
}
