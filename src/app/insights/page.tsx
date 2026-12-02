import { getHomeContent } from '@/lib/content';
import { MilestoneStubPage } from '@/components/ui/MilestoneStubPage';

export default function InsightsPage() {
  const { insightsSection } = getHomeContent();
  return (
    <MilestoneStubPage
      eyebrow="Insights · ThynxAI"
      title={insightsSection.heading}
      description={insightsSection.description}
      milestone="Milestone 3"
    />
  );
}
