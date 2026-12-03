import type { Metadata } from 'next';
import Link from 'next/link';
import { getPagesContent } from '@/lib/content';
import { buildBreadcrumbListJsonLd, buildPageMetadata, getSiteBaseUrl, getWebsiteId } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { PlaceholderBadge } from '@/components/ui/PlaceholderBadge';

export async function generateMetadata(): Promise<Metadata> {
  const pages = getPagesContent();
  const isDraft =
    pages.privacy.heading.includes('[Draft') || pages.privacy.heading.includes('OWNER TO SUPPLY');
  return buildPageMetadata({
    title: pages.privacy.seo.title,
    description: pages.privacy.seo.description,
    path: '/privacy',
    siteName: 'ThynxAI',
    noIndex: isDraft,
  });
}

export default function PrivacyPage() {
  const { privacy } = getPagesContent();
  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-offwhite pb-16 pt-24 text-charcoal sm:pb-24 sm:pt-28">
      <JsonLd
        id="jsonld-privacy"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Privacy Policy', path: '/privacy' },
            ]),
            {
              '@type': 'WebPage',
              '@id': `${baseUrl}/privacy#webpage`,
              url: `${baseUrl}/privacy`,
              name: privacy.seo.title,
              description: privacy.seo.description,
              isPartOf: { '@id': getWebsiteId() },
            },
          ],
        }}
      />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <PlaceholderBadge label={privacy.eyebrow} />
        <h1 className="mt-4 font-heading text-3xl font-medium text-charcoal sm:text-4xl">
          {privacy.heading}
        </h1>
        <div className="mt-10 space-y-8 border-t border-charcoal/[0.08] pt-8">
          {privacy.sections.map((sec) => (
            <section key={sec.title}>
              <h2 className="font-heading text-lg font-medium text-charcoal">{sec.title}</h2>
              <p className="mt-2 text-base leading-relaxed text-muted-light">{sec.body}</p>
            </section>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-6 border-t border-charcoal/[0.08] pt-6 text-sm">
          <Link href="/contact" className="font-heading font-medium text-electric hover:text-charcoal">
            Contact Thynx AI Private Limited →
          </Link>
          <Link href="/terms" className="font-heading font-medium text-electric hover:text-charcoal">
            Terms &amp; Conditions →
          </Link>
        </div>
      </div>
    </article>
  );
}
