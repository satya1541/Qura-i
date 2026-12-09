import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MaskedReveal, StaggerCard, StaggerGroup } from '@/components/motion/scroll-reveal';
import { cn } from '@/lib/utils';

export interface TeamSocialLink {
  icon: React.ElementType;
  href: string;
  label?: string;
}

export interface TeamMember {
  name: string;
  designation: string;
  group?: 'leadership' | 'engineering';
  imageSrc: string;
  socialLinks?: TeamSocialLink[];
}

export interface TeamSectionProps extends React.HTMLAttributes<HTMLElement> {
  title: string;
  description: string;
  members: TeamMember[];
  registerLink?: string;
  ctaLabel?: string;
  logo?: React.ReactNode;
  socialLinksMain?: TeamSocialLink[];
  websiteDomain?: string;
}

const CARD_TINTS = [
  'bg-gradient-to-b from-pod-accent-soft/75 via-surface-light to-surface-light',
  'bg-gradient-to-b from-electric-soft/70 via-surface-light to-surface-light',
  'bg-gradient-to-b from-connect-accent-soft/75 via-surface-light to-surface-light',
] as const;

function gridColumnsForCount(count: number): string {
  if (count <= 1) return 'max-w-sm grid-cols-1';
  if (count === 2) return 'max-w-3xl grid-cols-1 md:grid-cols-2';
  return 'max-w-5xl grid-cols-1 md:grid-cols-3';
}

function TeamMemberGrid({
  heading,
  items,
  offset = 0,
}: {
  heading?: string;
  items: TeamMember[];
  offset?: number;
}) {
  return (
    <div className="mt-12 first:mt-14">
      {heading && (
        <MaskedReveal>
          <h2 className="mb-8 text-center font-heading text-xs font-medium uppercase tracking-[0.16em] text-electric">
            {heading}
          </h2>
        </MaskedReveal>
      )}
      <StaggerGroup className={cn('mx-auto grid w-full gap-8 lg:gap-10', gridColumnsForCount(items.length))}>
        {items.map((member, idx) => {
          const index = offset + idx;
          const tintClass = CARD_TINTS[index % CARD_TINTS.length];
          return (
            <StaggerCard key={member.name} index={idx} className="flex">
              <div
                className={cn(
                  'group relative flex w-full flex-col items-center justify-between overflow-hidden rounded-2xl border border-charcoal/[0.08] p-8 text-center shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl',
                  tintClass,
                )}
              >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 origin-bottom scale-y-0 rounded-t-full bg-gradient-to-t from-electric/15 to-transparent transition-transform duration-500 ease-out group-hover:scale-y-100"
                style={{ transitionDelay: `${index * 50}ms` }}
              />

              <div className="relative z-10 flex flex-col items-center">
                <div
                  className="relative h-40 w-40 overflow-hidden rounded-full border-4 border-white bg-surface-light shadow-md transition-all duration-500 ease-out group-hover:scale-105 group-hover:border-electric"
                  style={{ transitionDelay: `${index * 80}ms` }}
                >
                  <Image
                    src={member.imageSrc}
                    alt={member.name}
                    fill
                    sizes="160px"
                    className="scale-[1.08] object-cover object-[50%_20%] transition-transform duration-500 ease-out group-hover:scale-[1.15]"
                  />
                </div>

                <h3 className="mt-6 font-heading text-xl font-medium tracking-tight text-charcoal">
                  {member.name}
                </h3>
                <p className="mt-1 font-heading text-xs font-medium uppercase tracking-[0.12em] text-pod-accent-text">
                  {member.designation}
                </p>
              </div>

              {member.socialLinks && member.socialLinks.length > 0 && (
                <div className="relative z-10 mt-6 flex flex-wrap justify-center gap-2.5">
                  {member.socialLinks.map((link, linkIndex) => {
                    const IconComp = link.icon;
                    return (
                      <a
                        key={linkIndex}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={link.label ?? `${member.name} social profile`}
                        className="inline-flex h-9 items-center gap-2 rounded-full border border-charcoal/10 bg-white px-4 text-xs font-medium text-charcoal shadow-xs transition-colors duration-150 hover:border-electric hover:text-electric"
                      >
                        <IconComp strokeWidth={1.6} className="h-3.5 w-3.5" aria-hidden="true" />
                        {link.label && <span>{link.label}</span>}
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
            </StaggerCard>
          );
        })}
      </StaggerGroup>
    </div>
  );
}

/**
 * ThynxAI / QurA-I adapted TeamSection showcasing Founders & Leadership followed by
 * Technology & Engineering / Core Team with responsive column balance.
 */
export const TeamSection = React.forwardRef<HTMLElement, TeamSectionProps>(
  (
    {
      title,
      description,
      members,
      registerLink,
      ctaLabel = 'Work with us',
      logo,
      socialLinksMain,
      websiteDomain,
      className,
      ...props
    },
    ref,
  ) => {
    const leadership = members.filter((m) => m.group !== 'engineering');
    const engineering = members.filter((m) => m.group === 'engineering');
    const hasGroups = leadership.length > 0 && engineering.length > 0;

    return (
      <section
        ref={ref}
        className={cn(
          'relative w-full overflow-hidden bg-offwhite pb-20 pt-28 text-charcoal lg:pb-28 lg:pt-32',
          className,
        )}
        {...props}
      >
        {/* Subtle architectural blueprint grid background */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 opacity-[0.04]">
          <svg className="h-full w-full" fill="none">
            <defs>
              <pattern id="team-grid" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                <path
                  d="M24 0L0 0 0 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.75"
                  className="text-charcoal"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#team-grid)" />
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header Section */}
          <div className="flex flex-col items-center justify-between gap-6 border-b border-charcoal/[0.08] pb-10 text-center md:flex-row md:items-end md:text-left lg:gap-8">
            <div className="max-w-2xl">
              <p className="thynx-curtain-rise font-heading text-xs font-medium uppercase tracking-[0.16em] text-electric sm:text-sm">
                OUR LEADERSHIP &amp; BUILDERS
              </p>
              <h1 className="thynx-curtain-rise thynx-curtain-d1 mt-2 font-heading text-3xl font-medium tracking-tight text-charcoal sm:text-5xl">
                {title}
              </h1>
              <p className="thynx-curtain-rise thynx-curtain-d2 mt-4 text-base leading-relaxed text-muted-light sm:text-lg">
                {description}
              </p>
            </div>

            {(logo || registerLink) && (
              <div className="flex shrink-0 flex-col items-center gap-4 md:items-end">
                {logo && <div>{logo}</div>}
                {registerLink && (
                  <Link
                    href={registerLink}
                    className="inline-flex h-11 items-center justify-center rounded-lg bg-navy px-6 font-heading text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-navy-elevated active:scale-[0.98]"
                  >
                    {ctaLabel}
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Optional Organization Social Strip */}
          {socialLinksMain && socialLinksMain.length > 0 && (
            <div className="mt-8 flex w-full flex-wrap items-center justify-center gap-4">
              {socialLinksMain.map((link, index) => {
                const IconComp = link.icon;
                return (
                  <a
                    key={index}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label ?? 'Organization social profile'}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-charcoal/10 bg-surface-light text-muted-light transition-colors hover:border-electric hover:text-electric"
                  >
                    <IconComp strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
                  </a>
                );
              })}
              {websiteDomain && <span className="font-mono text-xs text-muted-light">{websiteDomain}</span>}
            </div>
          )}

          {/* Grouped or single Team Members Grid */}
          {hasGroups ? (
            <>
              <TeamMemberGrid heading="Founders & Leadership" items={leadership} offset={0} />
              <TeamMemberGrid
                heading="Technology & Engineering / Core Team"
                items={engineering}
                offset={leadership.length}
              />
            </>
          ) : (
            <TeamMemberGrid items={members} />
          )}
        </div>
      </section>
    );
  },
);

TeamSection.displayName = 'TeamSection';
