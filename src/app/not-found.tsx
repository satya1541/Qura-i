import type { Metadata } from 'next';
import NotFound from '@/components/ui/not-found';

export const metadata: Metadata = {
  title: 'Page Not Found | ThynxAI',
  description: 'The requested page could not be found on ThynxAI — QurA-I and Thynx Labs.',
  robots: {
    index: false,
    follow: true,
  },
};

/**
 * Branded animated 404 recovery page preventing dead-end crawl traps and guiding visitors back.
 */
export default function NotFoundPage() {
  return (
    <section className="flex min-h-[85vh] w-full items-center justify-center bg-offwhite pb-16 pt-24 text-charcoal">
      <NotFound
        variant="glitch"
        title="Page not found"
        description="The page you are looking for moved, vanished, or is no longer available. Continue exploring QurA-I or Thynx Labs."
        homeHref="/"
        homeLabel="Back home"
        browseHref="/qura"
        browseLabel="Explore QurA-I"
      />
    </section>
  );
}
