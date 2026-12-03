import type { Metadata } from 'next';
import Link from 'next/link';
import { getPagesContent } from '@/lib/content';
import { buildBreadcrumbListJsonLd, buildPageMetadata, getSiteBaseUrl, getWebsiteId } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  const isDraft =
    pages.terms.heading.includes('[Draft') || pages.terms.heading.includes('OWNER TO SUPPLY');
  return buildPageMetadata({
    title: pages.terms.seo.title,
    description: pages.terms.seo.description,
    path: '/terms',
    siteName: 'ThynxAI',
    noIndex: isDraft,
  });
}

export default function TermsPage() {
  const { terms } = getPagesContent();
  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-offwhite pb-16 pt-24 text-charcoal sm:pb-24 sm:pt-28">
      <JsonLd
        id="jsonld-terms"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Terms & Conditions', path: '/terms' },
            ]),
            {
              '@type': 'WebPage',
              '@id': `${baseUrl}/terms#webpage`,
              url: `${baseUrl}/terms`,
              name: terms.seo.title,
              description: terms.seo.description,
              isPartOf: { '@id': getWebsiteId() },
            },
          ],
        }}
      />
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
        <div className="mt-10 flex flex-wrap gap-6 border-t border-charcoal/[0.08] pt-6 text-sm">
          <Link href="/privacy" className="font-heading font-medium text-electric hover:text-charcoal">
            Privacy Policy →
          </Link>
          <Link href="/contact" className="font-heading font-medium text-electric hover:text-charcoal">
            Contact Thynx AI Private Limited →
          </Link>
        </div>
      </div>
    </article>
  );
}
