import { getHomeContent } from '@/lib/content';
import { MilestoneStubPage } from '@/components/ui/MilestoneStubPage';

export default function LabsPage() {
  const { labsSection } = getHomeContent();
  return (
    <MilestoneStubPage
      eyebrow={labsSection.divisionBadge}
      title={labsSection.heading}
      description={labsSection.description}
      milestone="Milestone 3"
    />
  );
}
