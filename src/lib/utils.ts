/**
 * Merges conditional Tailwind class strings cleanly with zero runtime overhead.
 */
export function cn(...inputs: Array<string | undefined | null | false>): string {
  return inputs.filter(Boolean).join(' ');
}
