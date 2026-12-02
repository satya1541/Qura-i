import type { ReactNode } from 'react';

interface PlaceholderBadgeProps {
  label?: string;
  variant?: 'dark' | 'light';
  children?: ReactNode;
}

/**
 * Visible placeholder pill for missing owner-supplied facts (Spec Ground Rule #2).
 */
export function PlaceholderBadge({
  label = '[OWNER TO SUPPLY]',
  variant = 'light',
  children,
}: PlaceholderBadgeProps) {
  const surfaceClasses =
    variant === 'dark'
      ? 'border-graphite-border bg-navy-elevated text-muted-dark'
      : 'border-surface-border-light bg-offwhite text-muted-light';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-xs font-medium tracking-tight ${surfaceClasses}`}
    >
      <span>{label}</span>
      {children}
    </span>
  );
}
