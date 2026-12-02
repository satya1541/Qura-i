import { getHomeContent } from '@/lib/content';
import { MilestoneStubPage } from '@/components/ui/MilestoneStubPage';

export default function TechnologyPage() {
  const { technologySection } = getHomeContent();
  return (
    <MilestoneStubPage
      eyebrow="Technology · ThynxAI"
      title={technologySection.heading}
      description={technologySection.description}
      milestone="Milestone 3"
    />
  );
}
