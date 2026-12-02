import { getHomeContent } from '@/lib/content';
import { MilestoneStubPage } from '@/components/ui/MilestoneStubPage';

export default function ContactPage() {
  const { closingSection } = getHomeContent();
  return (
    <MilestoneStubPage
      eyebrow="Contact · Thynx AI Private Limited"
      title={closingSection.heading}
      description={closingSection.description}
      milestone="Milestone 3"
    />
  );
}
