import { getProductsContent } from '@/lib/content';
import { MilestoneStubPage } from '@/components/ui/MilestoneStubPage';

export default function QuraPodPage() {
  const product = getProductsContent().find((p) => p.slug === 'qura-pod');
  return (
    <MilestoneStubPage
      eyebrow="QurA-Pod · Modular Healthcare Infrastructure"
      title={product?.heroHeadline ?? 'QurA-Pod'}
      description={product?.summary ?? '4-stage 3D scroll showcase and orbit viewer scheduled for Milestone 2.'}
      milestone="Milestone 2"
    />
  );
}
