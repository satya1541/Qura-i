import { getProductsContent } from '@/lib/content';
import { MilestoneStubPage } from '@/components/ui/MilestoneStubPage';

export default function QuraParentPage() {
  const product = getProductsContent().find((p) => p.slug === 'qura');
  return (
    <MilestoneStubPage
      eyebrow="QurA-I · Healthcare Intelligence Platform"
      title={product?.heroHeadline ?? 'QurA-I'}
      description={product?.summary ?? 'Parent healthcare platform page scheduled for Milestone 3.'}
      milestone="Milestone 3"
    />
  );
}
