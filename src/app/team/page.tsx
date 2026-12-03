import type { Metadata } from 'next';
import Image from 'next/image';
import { Linkedin } from 'lucide-react';
import { getPagesContent } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import { TeamSection } from '@/components/ui/team-section-1';

export async function generateMetadata(): Promise<Metadata> {
  const { team } = getPagesContent();
  return buildPageMetadata({
    title: team.seo.title,
    description: team.seo.description,
    path: '/team',
  });
}

export default function TeamPage() {
  const { team } = getPagesContent();

  const members = team.members.map((member) => ({
    name: member.name,
    designation: member.designation,
    imageSrc: member.imageSrc,
    socialLinks: [
      {
        icon: Linkedin,
        href: member.linkedinUrl,
        label: 'LinkedIn',
      },
    ],
  }));

  return (
    <article className="bg-offwhite text-charcoal">
      <TeamSection
        title={team.title}
        description={team.description}
        members={members}
        registerLink={team.ctaHref}
        ctaLabel={team.ctaLabel}
        logo={
          <Image
            src="/images/logos/qura-blue.png"
            alt="QurA-I — Engineering Intelligent Solutions"
            width={140}
            height={41}
            className="h-8 w-auto object-contain"
          />
        }
      />
    </article>
  );
}
