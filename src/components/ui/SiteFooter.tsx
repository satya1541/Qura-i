import type { SiteContent } from '@/lib/content';
import { CinematicFooter } from './motion-footer';

interface SiteFooterProps {
  site: SiteContent;
}

/**
 * Corporate footer wrapper delegating to the curtain-reveal CinematicFooter.
 */
export function SiteFooter({ site }: SiteFooterProps) {
  return <CinematicFooter site={site} />;
}
