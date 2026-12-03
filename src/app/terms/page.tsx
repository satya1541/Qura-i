import type { Metadata } from 'next';
import { getPagesContent } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  return buildPageMetadata({
    title: pages.terms.seo.title,
    description: pages.terms.seo.description,
    path: '/terms',
  });
}

export default function TermsPage() {
  const { terms } = getPagesContent();

  return (
    <article className="bg-offwhite pb-16 pt-24 text-charcoal sm:pb-24 sm:pt-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <PlaceholderBadge label={terms.eyebrow} />
        <h1 className="mt-4 font-heading text-3xl font-medium text-charcoal sm:text-4xl">
          {terms.heading}
        </h1>
        <div className="mt-10 space-y-8 border-t border-charcoal/[0.08] pt-8">
          {terms.sections.map((sec) => (
            <section key={sec.title}>
              <h2 className="font-heading text-lg font-medium text-charcoal">{sec.title}</h2>
              <p className="mt-2 text-base leading-relaxed text-muted-light">{sec.body}</p>
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
