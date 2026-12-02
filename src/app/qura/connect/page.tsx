import { getProductsContent } from '@/lib/content';
import { MilestoneStubPage } from '@/components/ui/MilestoneStubPage';

export default function QuraConnectPage() {
  const product = getProductsContent().find((p) => p.slug === 'qura-connect');
  return (
    <MilestoneStubPage
      eyebrow="QurA-Connect · Healthcare SaaS Ecosystem"
      title={product?.heroHeadline ?? 'QurA-Connect'}
      description={product?.summary ?? 'Product-led 2D integration architecture scheduled for Milestone 3.'}
      milestone="Milestone 3"
    />
  );
}
