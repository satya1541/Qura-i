'use client';

import Image from 'next/image';
import Link from 'next/link';

interface BadgeSpec {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  href: string;
}

const BADGE_ITEMS: BadgeSpec[] = [
  {
    id: 'iso-42001',
    src: '/certifications/iso-42001.webp',
    title: 'ISO/IEC 42001:2023',
    subtitle: 'AI Management System · AIMS/E97E/1226',
    href: '/recognition#certifications',
  },
  {
    id: 'iso-27001',
    src: '/certifications/iso-27001.webp',
    title: 'ISO/IEC 27001:2022',
    subtitle: 'Information Security · ISMS/EE84/1226',
    href: '/recognition#certifications',
  },
  {
    id: 'iso-9001',
    src: '/certifications/iso-9001.webp',
    title: 'ISO 9001:2015',
    subtitle: 'Quality Management · QMS/FA2B/1226',
    href: '/recognition#certifications',
  },
  {
    id: 'iso-56001',
    src: '/certifications/iso-56001.webp',
    title: 'ISO 56001:2024',
    subtitle: 'Innovation Management · IMS/F1FD/1226',
    href: '/recognition#certifications',
  },
  {
    id: 'cmmi-3',
    src: '/certifications/cmmi-level-3.webp',
    title: 'CMMI Maturity Level 3',
    subtitle: 'Process Maturity · CMMI/FD77/1226',
    href: '/recognition#certifications',
  },
  {
    id: 'hipaa-compliant',
    src: '/certifications/hipaa-compliant.webp',
    title: 'HIPAA Compliant',
    subtitle: 'Independent Audit · EU/HIPAA/01988',
    href: '/recognition#certifications',
  },
  {
    id: 'eu-cert',
    src: '/certifications/eu-cert.webp',
    title: 'EU CERT Accredited',
    subtitle: 'EU Certification Limited',
    href: '/recognition#certifications',
  },
  {
    id: 'quality-control',
    src: '/certifications/quality-control.webp',
    title: 'Quality Control Assurance',
    subtitle: 'Verified Quality Governance',
    href: '/recognition#certifications',
  },
  {
    id: 'quality-certified',
    src: '/certifications/quality-certified.webp',
    title: 'Quality Control Assessed',
    subtitle: 'Management System Compliance',
    href: '/recognition#certifications',
  },
  {
    id: 'qcc-globe',
    src: '/certifications/qcc-globe.webp',
    title: 'Quality Control Certification',
    subtitle: 'ISO Issuing Authority',
    href: '/recognition#certifications',
  },
  {
    id: 'uasl-crest',
    src: '/certifications/uasl-crest.webp',
    title: 'UASL UK Accreditation',
    subtitle: 'United Ackreditering Services Ltd',
    href: '/recognition#certifications',
  },
];

interface CertificationMarqueeProps {
  variant: 'hero' | 'footer';
}

/**
 * Infinite horizontal trust & certification marquee linking to /recognition#certifications.
 * Renders the owner's transparent badge emblems smoothly across Hero bottom & Footer bands.
 */
export function CertificationMarquee({ variant }: CertificationMarqueeProps) {
  const isHero = variant === 'hero';

  return (
    <div
      data-testid={`cert-marquee-${variant}`}
      className={
        isHero
          ? 'cert-marquee-wrap relative w-full overflow-hidden bg-transparent py-1'
          : 'cert-marquee-wrap relative w-full overflow-hidden border-t border-white/[0.08] py-8'
      }
    >
      {!isHero && (
        <p className="mb-6 text-center font-heading text-xs font-medium uppercase tracking-[0.2em] text-muted-dark">
          Accreditations &amp; Certifications
        </p>
      )}

      <div
        className={
          isHero
            ? 'cert-marquee-mask w-full overflow-hidden'
            : 'cert-marquee-mask mx-auto max-w-7xl overflow-hidden px-4 sm:px-6 lg:px-8'
        }
      >
        <div
          className={
            isHero
              ? 'cert-marquee-track items-center gap-7 sm:gap-9'
              : 'cert-marquee-track items-center gap-8 sm:gap-10'
          }
        >
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              aria-hidden={dupIndex === 1}
              className={
                isHero
                  ? 'flex shrink-0 items-center gap-7 sm:gap-9'
                  : 'flex shrink-0 items-center gap-8 sm:gap-10'
              }
            >
              {BADGE_ITEMS.map((item) => (
                <Link
                  key={`${dupIndex}-${item.id}`}
                  href={item.href}
                  tabIndex={dupIndex === 1 ? -1 : undefined}
                  title={`${item.title} — ${item.subtitle}`}
                  className="group flex shrink-0 items-center justify-center rounded-xl p-1 transition-transform duration-200 hover:scale-[1.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pod-accent"
                >
                  <Image
                    src={item.src}
                    alt={`${item.title} (${item.subtitle})`}
                    width={200}
                    height={200}
                    loading="eager"
                    sizes="180px"
                    className={
                      isHero
                        ? 'h-16 w-auto max-w-[136px] object-contain sm:h-[80px] sm:max-w-[156px] lg:h-[92px] lg:max-w-[168px]'
                        : 'h-16 w-auto max-w-[116px] object-contain sm:h-[72px] sm:max-w-[132px]'
                    }
                  />
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
