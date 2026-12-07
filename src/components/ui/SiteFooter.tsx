import type { SiteContent } from '@/lib/content';
import { TOKENS } from '@/styles/tokens';
import { CookieSettingsTrigger } from './CookieSettingsTrigger';
import SignaturePenFooter from './signature-pen-footer';

interface SiteFooterProps {
  site: SiteContent;
}

/**
 * Corporate footer wrapper delegating to the interactive SignaturePenFooter.
 */
export function SiteFooter({ site }: SiteFooterProps) {
  const seenHrefs = new Set<string>();
  const footerLinks = [
    ...site.footer.productLinks,
    ...site.footer.labsLinks,
    ...site.footer.legalLinks,
    ...site.footer.socialLinks,
  ].filter((link) => {
    if (seenHrefs.has(link.href)) return false;
    seenHrefs.add(link.href);
    return true;
  });

  return (
    <SignaturePenFooter
      word="ThynxAI"
      title="Engineering What Comes Next"
      description={`${site.company.legalName} — ${site.company.tagline} Uniting QurA-I modular healthcare infrastructure with Thynx Labs embedded, IoT, and hardware engineering.`}
      contactLine={
        <>
          <a href={`mailto:${site.company.email}`} className="hover:text-white">
            {site.company.email}
          </a>
          <a href={`tel:${site.company.phone.replace(/\s+/g, '')}`} className="hover:text-white">
            {site.company.phone}
          </a>
          <span>{site.company.address}</span>
          {site.company.corporateAddress && <span>{site.company.corporateAddress}</span>}
        </>
      }
      actions={[
        { label: 'Explore QurA-I', href: '/qura', variant: 'secondary' },
        { label: 'Open enquiry form', href: '/contact', variant: 'primary' },
      ]}
      brand={site.company.legalName}
      links={footerLinks}
      legal={site.company.copyright}
      extraMeta={<CookieSettingsTrigger />}
      theme="dark"
      inkFrom={TOKENS.colors.podLedCyan}
      inkTo={TOKENS.colors.electric}
      accent={TOKENS.colors.electric}
      background={TOKENS.colors.navyDeep}
      foreground={TOKENS.colors.offwhite}
      fontSans={TOKENS.fonts.body}
      height="clamp(560px, 84svh, 760px)"
    />
  );
}
