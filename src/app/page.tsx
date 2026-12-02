import type { Metadata } from 'next';
import {
  getHomeContent,
  getInsightPosts,
  getProductsContent,
  getRecognitionsContent,
  getServicesContent,
  getSiteContent,
  getVerifiedRecognitions,
} from '@/lib/content';
import { buildPageMetadata, getSiteBaseUrl } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { HeroSection } from '@/components/sections/HeroSection';
import { RecognitionSection } from '@/components/sections/RecognitionSection';
import { ProductsSection } from '@/components/sections/ProductsSection';
import { LabsSection } from '@/components/sections/LabsSection';
import { TechnologySection } from '@/components/sections/TechnologySection';
import { ImpactSection } from '@/components/sections/ImpactSection';
import { InsightsSection } from '@/components/sections/InsightsSection';
import { ClosingCtaSection } from '@/components/sections/ClosingCtaSection';

export const metadata: Metadata = buildPageMetadata({
  title: 'ThynxAI — Building Intelligence. Engineering the Future.',
  description:
    'Thynx AI Private Limited builds QurA-I healthcare infrastructure and clinical SaaS alongside Thynx Labs IoT, AIoT, PCB, and embedded product engineering.',
  path: '/',
});

export default function HomePage() {
  const site = getSiteContent();
  const home = getHomeContent();
  const products = getProductsContent();
  const services = getServicesContent();
  const allRecognitions = getRecognitionsContent();
  const verifiedRecognitions = getVerifiedRecognitions();
  const posts = getInsightPosts();
  const baseUrl = getSiteBaseUrl();

  return (
    <>
      <JsonLd
        id="jsonld-organization"
        data={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: site.company.legalName,
          alternateName: site.company.name,
          url: baseUrl,
          logo: `${baseUrl}${site.company.logoDarkSrc}`,
          slogan: site.company.tagline,
          subOrganization: {
            '@type': 'Organization',
            name: 'Thynx Labs',
            url: `${baseUrl}/labs`,
          },
        }}
      />
      <HeroSection hero={home.hero} />
      <RecognitionSection
        section={home.recognitionSection}
        verifiedItems={verifiedRecognitions}
        allItems={allRecognitions}
      />
      <ProductsSection section={home.productsSection} products={products} />
      <LabsSection section={home.labsSection} services={services} />
      <TechnologySection section={home.technologySection} />
      <ImpactSection section={home.impactSection} />
      <InsightsSection section={home.insightsSection} posts={posts} />
      <ClosingCtaSection section={home.closingSection} />
    </>
  );
}
