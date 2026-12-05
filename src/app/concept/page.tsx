import type { Metadata } from 'next';
import { getConceptContent } from '@/lib/content';
import {
  buildBreadcrumbListJsonLd,
  buildPageMetadata,
  getOrganizationId,
  getSiteBaseUrl,
  getWebsiteId,
} from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { ConceptSequenceStage } from '@/components/3d/ConceptSequenceStage';

export async function generateMetadata(): Promise<Metadata> {
  const concept = getConceptContent();
  return buildPageMetadata({
    title: concept.seo.title,
    description: concept.seo.description,
    path: '/concept',
    ogImage: '/images/generated/pod-hero-twilight.jpg',
    siteName: 'QurA-I',
  });
}

/**
 * Full-page 3D Use-Case Concept Showcase (/concept):
 * Continuous scroll-driven Three.js architecture paired synchronously with floating stage copy.
 */
export default function ConceptPage() {
  const concept = getConceptContent();
  const baseUrl = getSiteBaseUrl();

  return (
    <article className="bg-navy text-white">
      <JsonLd
        id="jsonld-concept"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Concept', path: '/concept' },
            ]),
            {
              '@type': 'WebPage',
              '@id': `${baseUrl}/concept#webpage`,
              url: `${baseUrl}/concept`,
              name: concept.seo.title,
              description: concept.seo.description,
              isPartOf: { '@id': getWebsiteId() },
              about: { '@id': getOrganizationId() },
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: concept.scrollStages.length,
                itemListElement: concept.scrollStages.map((stage, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: stage.title,
                  description: stage.summary,
                  url: `${baseUrl}${stage.productHref}`,
                })),
              },
            },
          ],
        }}
      />

      <h1 className="sr-only">
        {concept.heading} — {concept.eyebrow}
      </h1>

      <ConceptSequenceStage
        stages={concept.scrollStages}
        conceptCaption={concept.conceptCaption}
      />
    </article>
  );
}
