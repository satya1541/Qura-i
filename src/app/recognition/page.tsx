import { getHomeContent } from '@/lib/content';
import { MilestoneStubPage } from '@/components/ui/MilestoneStubPage';

export default function RecognitionPage() {
  const { recognitionSection } = getHomeContent();
  return (
    <MilestoneStubPage
      eyebrow="Verification Registry · ThynxAI"
      title={recognitionSection.heading}
      description={recognitionSection.description}
      milestone="Milestone 3"
    />
  );
}
