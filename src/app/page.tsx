import type { Metadata } from 'next';
import {
  getHomeContent,
  getInsightPosts,
  getPagesContent,
  getProductsContent,
  getRecognitionsContent,
  getServicesContent,
  getSiteContent,
  getVerifiedRecognitions,
} from '@/lib/content';
import { buildPageMetadata, getOrganizationId, getSiteBaseUrl, getWebsiteId } from '@/lib/seo';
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
  title: 'QURA-I Engineering Intelligent Solutions',
  description:
    'Thynx AI Private Limited builds QurA-I healthcare infrastructure and clinical SaaS alongside Thynx Labs IoT, AIoT, PCB, and embedded product engineering.',
  path: '/',
});

export default function HomePage() {
  const site = getSiteContent();
  const home = getHomeContent();
  const pages = getPagesContent();
  const products = getProductsContent();
  const services = getServicesContent();
  const allRecognitions = getRecognitionsContent();
  const verifiedRecognitions = getVerifiedRecognitions();
  const posts = getInsightPosts();
  const baseUrl = getSiteBaseUrl();
  const founder = pages.team.members[0];

  return (
    <>
      <JsonLd
        id="jsonld-organization"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Organization',
              '@id': getOrganizationId(),
              name: site.company.legalName,
              alternateName: [site.company.name, 'QurA-I'],
              url: baseUrl,
              foundingDate: site.company.foundingYear ?? '2024',
              email: site.company.email,
              telephone: site.company.phone,
              description: pages.about.description,
              slogan: site.company.tagline,
              address: {
                '@type': 'PostalAddress',
                streetAddress: 'Plot No. 9429, Elegance Society, Sr Valley, Puri-Cuttack Bypass Road',
                addressLocality: 'Bhubaneswar',
                addressRegion: 'Odisha',
                addressCountry: 'IN',
              },
              sameAs: site.footer.socialLinks
                .filter((link) => link.href.startsWith('http'))
                .map((link) => link.href),
              logo: {
                '@type': 'ImageObject',
                url: `${baseUrl}${site.company.logoDarkSrc}`,
                width: 1200,
                height: 248,
                caption: site.company.logoDarkAlt,
              },
              ...(founder
                ? {
                    founder: {
                      '@type': 'Person',
                      '@id': `${baseUrl}/#person-subham`,
                      name: founder.name,
                      jobTitle: founder.designation,
                      image: `${baseUrl}${founder.imageSrc}`,
                      ...(founder.linkedinUrl ? { sameAs: [founder.linkedinUrl] } : {}),
                    },
                  }
                : {}),
              knowsAbout: home.technologySection.capabilities.map((c) => c.title),
              subOrganization: {
                '@type': 'Organization',
                '@id': `${baseUrl}/labs#thynx-labs`,
                name: 'Thynx Labs',
                url: `${baseUrl}/labs`,
                description: home.labsSection.description,
              },
              contactPoint: {
                '@type': 'ContactPoint',
                contactType: 'sales',
                email: site.company.email,
                telephone: site.company.phone,
                areaServed: 'IN',
                url: `${baseUrl}/contact`,
              },
            },
            {
              '@type': 'WebPage',
              '@id': `${baseUrl}/#webpage`,
              url: baseUrl,
              name: 'QURA-I Engineering Intelligent Solutions',
              description:
                'Thynx AI Private Limited builds QurA-I healthcare infrastructure and clinical SaaS alongside Thynx Labs IoT, AIoT, PCB, and embedded product engineering.',
              isPartOf: { '@id': getWebsiteId() },
              about: { '@id': getOrganizationId() },
              primaryImageOfPage: {
                '@type': 'ImageObject',
                url: `${baseUrl}/images/generated/pod-hero-twilight.webp`,
                width: 1376,
                height: 768,
              },
            },
          ],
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
