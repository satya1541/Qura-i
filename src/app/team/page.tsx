import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Linkedin } from 'lucide-react';
import { getPagesContent, getSiteContent } from '@/lib/content';
import {
  buildBreadcrumbListJsonLd,
  buildPageMetadata,
  getOrganizationId,
  getSiteBaseUrl,
  getWebsiteId,
} from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { TeamSection } from '@/components/ui/team-section-1';
import { LedgerItem, MaskedReveal, RevealRule, StaggerGroup } from '@/components/motion/scroll-reveal';

export async function generateMetadata(): Promise<Metadata> {
  const { team } = getPagesContent();
  return buildPageMetadata({
    title: team.seo.title,
    description: team.seo.description,
    path: '/team',
    siteName: 'ThynxAI',
  });
}

export default function TeamPage() {
  const { team, about } = getPagesContent();
  const site = getSiteContent();
  const baseUrl = getSiteBaseUrl();

  const members = team.members.map((member) => ({
    name: member.name,
    designation: member.designation,
    group: member.group,
    imageSrc: member.imageSrc,
    socialLinks: member.linkedinUrl
      ? [
          {
            icon: Linkedin,
            href: member.linkedinUrl,
            label: 'LinkedIn',
          },
        ]
      : [],
  }));

  return (
    <article className="bg-offwhite text-charcoal">
      <JsonLd
        id="jsonld-team"
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBreadcrumbListJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Our Teams', path: '/team' },
            ]),
            {
              '@type': 'AboutPage',
              '@id': `${baseUrl}/team#webpage`,
              url: `${baseUrl}/team`,
              name: team.seo.title,
              description: team.seo.description,
              isPartOf: { '@id': getWebsiteId() },
              mainEntity: team.members.map((m, idx) => ({
                '@type': 'Person',
                '@id': idx === 0 ? `${baseUrl}/#person-subham` : `${baseUrl}/team#member-${idx + 1}`,
                name: m.name,
                jobTitle: m.designation,
                image: `${baseUrl}${m.imageSrc}`,
                ...(m.linkedinUrl ? { sameAs: [m.linkedinUrl] } : {}),
                worksFor: { '@id': getOrganizationId() },
              })),
            },
          ],
        }}
      />

      <TeamSection
        title={team.title}
        description={team.description}
        members={members}
        registerLink={team.ctaHref}
        ctaLabel={team.ctaLabel}
        logo={
          <Image
            src="/images/logos/qura-blue.webp"
            alt="QurA-I — Engineering Intelligent Solutions"
            width={140}
            height={41}
            className="h-8 w-auto object-contain"
          />
        }
      />

      {/* Verified organizational context & engineering focus areas */}
      <section className="border-t border-charcoal/[0.08] bg-surface-light py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <MaskedReveal>
                <p className="font-mono text-xs text-electric">{site.company.legalName}</p>
              </MaskedReveal>
              <MaskedReveal delay={0.07}>
                <h2 className="mt-2 font-heading text-2xl font-medium text-charcoal">
                  Unified engineering across healthcare infrastructure and embedded hardware
                </h2>
              </MaskedReveal>
              <MaskedReveal delay={0.14} variant="intro">
                <p className="mt-3 text-base leading-relaxed text-muted-light">
                  {about.description} Our engineering and leadership structure coordinates physical
                  sub-centre design, edge-to-cloud telemetry, and clinical SaaS interoperability inside
                  a single organization.
                </p>
              </MaskedReveal>
            </div>
            <StaggerGroup>
              {about.pillars.map((pillar, idx) => (
                <LedgerItem key={pillar.title} index={idx} className="py-4">
                  <h3 className="font-heading text-base font-medium text-charcoal">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-light">{pillar.detail}</p>
                </LedgerItem>
              ))}
            </StaggerGroup>
          </div>

          <div className="mt-10">
            <RevealRule />
            <div className="flex flex-wrap gap-6 pt-6 text-sm">
              <Link href="/about" className="font-heading font-medium text-electric hover:text-charcoal">
                Company overview &amp; structure →
              </Link>
              <Link href="/qura" className="font-heading font-medium text-electric hover:text-charcoal">
                QurA-I Healthcare Platform →
              </Link>
              <Link href="/labs" className="font-heading font-medium text-electric hover:text-charcoal">
                Thynx Labs Engineering Services →
              </Link>
              <Link href="/recognition" className="font-heading font-medium text-electric hover:text-charcoal">
                Recognition &amp; governance →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
