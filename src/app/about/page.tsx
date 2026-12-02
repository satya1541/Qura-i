import { getSiteContent } from '@/lib/content';
import { MilestoneStubPage } from '@/components/ui/MilestoneStubPage';

export default function AboutPage() {
  const { company } = getSiteContent();
  return (
    <MilestoneStubPage
      eyebrow={company.legalName}
      title={company.tagline}
      description="Corporate leadership, vision, and engineering divisions overview scheduled for Milestone 3."
      milestone="Milestone 3"
    />
  );
}
