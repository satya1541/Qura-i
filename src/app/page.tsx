import {
  getHomeContent,
  getInsightPosts,
  getProductsContent,
  getRecognitionsContent,
  getServicesContent,
  getVerifiedRecognitions,
} from '@/lib/content';
import { hasSuppliedPodGlb } from '@/lib/pod-asset';
import { HeroSection } from '@/components/sections/HeroSection';
import { RecognitionSection } from '@/components/sections/RecognitionSection';
import { ProductsSection } from '@/components/sections/ProductsSection';
import { LabsSection } from '@/components/sections/LabsSection';
import { TechnologySection } from '@/components/sections/TechnologySection';
import { ImpactSection } from '@/components/sections/ImpactSection';
import { InsightsSection } from '@/components/sections/InsightsSection';
import { ClosingCtaSection } from '@/components/sections/ClosingCtaSection';

export default function HomePage() {
  const home = getHomeContent();
  const products = getProductsContent();
  const services = getServicesContent();
  const allRecognitions = getRecognitionsContent();
  const verifiedRecognitions = getVerifiedRecognitions();
  const posts = getInsightPosts();
  const hasCustomGlb = hasSuppliedPodGlb();

  return (
    <>
      <HeroSection hero={home.hero} hasCustomGlb={hasCustomGlb} />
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
