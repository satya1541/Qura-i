import Image from 'next/image';
import type { SiteContent } from '@/lib/content';
import { TOKENS } from '@/styles/tokens';
import { CookieSettingsTrigger } from './CookieSettingsTrigger';
import { CertificationMarquee } from './CertificationMarquee';
import SignaturePenFooter from './signature-pen-footer';

interface SiteFooterProps {
  site: SiteContent;
}

/**
 * Corporate footer wrapper pairing the animated SignaturePenFooter canvas with an
 * unslopped 3-column Platform, Company, and Contact & Offices ledger.
 */
export function SiteFooter({ site }: SiteFooterProps) {
  const companyLinks = [
    ...site.footer.labsLinks.filter((link) => link.href !== '/concept'),
    ...site.footer.socialLinks,
  ];

  const offices = [
    site.company.address,
    ...(site.company.corporateAddress ? [site.company.corporateAddress] : []),
  ];

  return (
    <SignaturePenFooter
      word="ThynxAI"
      title="Engineering What Comes Next"
      description={`${site.company.legalName} — ${site.company.tagline} Uniting QurA-I modular healthcare infrastructure with Thynx Labs embedded, IoT, and hardware engineering.`}
      brandSlot={
        <div className="flex flex-wrap items-center gap-4">
          <Image
            src="/images/logos/thynxai-white.webp"
            alt={site.company.logoDarkAlt}
            width={150}
            height={31}
            className="h-7 w-auto object-contain opacity-95"
          />
          <span aria-hidden="true" className="h-6 w-px bg-white/15" />
          <Image
            src="/images/logos/qura-white.webp"
            alt="QurA-I — Engineering Intelligent Solutions"
            width={160}
            height={47}
            className="h-11 w-auto translate-y-0.5 object-contain opacity-95"
          />
        </div>
      }
      actions={[
        { label: 'Open enquiry form', href: '/contact', variant: 'primary' },
        { label: 'Explore QurA-I', href: '/qura', variant: 'secondary' },
      ]}
      columns={[
        {
          heading: 'Platform',
          items: site.footer.productLinks,
        },
        {
          heading: 'Company',
          items: companyLinks,
        },
      ]}
      contact={{
        email: site.company.email,
        phone: site.company.phone,
        offices,
      }}
      legalLinks={site.footer.legalLinks}
      brand={site.company.legalName}
      legal={site.company.copyright}
      extraMeta={<CookieSettingsTrigger />}
      extraBand={<CertificationMarquee variant="footer" />}
      theme="dark"
      inkFrom={TOKENS.colors.podLedCyan}
      inkTo={TOKENS.colors.electric}
      background={TOKENS.colors.navyDeep}
      foreground={TOKENS.colors.offwhite}
      fontSans={TOKENS.fonts.body}
    />
  );
}
