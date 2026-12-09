import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { z } from 'zod';

const CONTENT_DIR = path.join(process.cwd(), 'content');

const LinkSchema = z.object({
  label: z.string(),
  href: z.string(),
});

const NavItemSchema = z.object({
  label: z.string(),
  href: z.string(),
  children: z
    .array(
      z.object({
        label: z.string(),
        href: z.string(),
        summary: z.string(),
      }),
    )
    .optional(),
});

export const SiteContentSchema = z.object({
  company: z.object({
    name: z.string(),
    legalName: z.string(),
    tagline: z.string(),
    domain: z.string(),
    logoDarkSrc: z.string(),
    logoDarkAlt: z.string(),
    foundingYear: z.string().optional(),
    copyright: z.string(),
    address: z.string(),
    corporateAddress: z.string().optional(),
    email: z.string(),
    phone: z.string(),
  }),
  navigation: z.array(NavItemSchema),
  footer: z.object({
    productLinks: z.array(LinkSchema),
    labsLinks: z.array(LinkSchema),
    socialLinks: z.array(LinkSchema),
    legalLinks: z.array(LinkSchema),
  }),
});

export const HomeContentSchema = z.object({
  hero: z.object({
    tagline: z.string(),
    heading: z.string(),
    description: z.string(),
    primaryCta: LinkSchema,
    secondaryCta: LinkSchema,
    conceptCaption: z.string(),
    videoSrc: z.string(),
    posterSrc: z.string(),
    posterAlt: z.string(),
    backdropWordmark: z.string(),
  }),
  recognitionSection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    placeholderNotice: z.string(),
    cta: LinkSchema,
  }),
  productsSection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    quraLogoLightSrc: z.string(),
    quraLogoDarkSrc: z.string(),
    quraLogoAlt: z.string(),
    exploreParentLabel: z.string(),
    podVisuals: z.object({
      exteriorSrc: z.string(),
      exteriorAlt: z.string(),
      interiorSrc: z.string(),
      interiorAlt: z.string(),
      explodedSrc: z.string(),
      explodedAlt: z.string(),
    }),
    connectVisuals: z.object({
      primaryUiSrc: z.string(),
      primaryUiAlt: z.string(),
      secondaryUiSrc: z.string(),
      secondaryUiAlt: z.string(),
    }),
    moveVisuals: z
      .object({
        exteriorSrc: z.string(),
        exteriorAlt: z.string(),
        interiorSrc: z.string(),
        interiorAlt: z.string(),
      })
      .optional(),
  }),
  labsSection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    divisionBadge: z.string(),
    visualSrc: z.string(),
    visualAlt: z.string(),
    cta: LinkSchema,
  }),
  technologySection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    capabilities: z.array(
      z.object({
        title: z.string(),
        summary: z.string(),
      }),
    ),
  }),
  impactSection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    cards: z.array(
      z.object({
        category: z.string(),
        title: z.string(),
        metric: z.string(),
        detail: z.string(),
      }),
    ),
  }),
  insightsSection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    cta: LinkSchema,
  }),
  closingSection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    cta: LinkSchema,
  }),
});

export const ProductSchema = z.object({
  name: z.string(),
  slug: z.enum(['qura', 'qura-pod', 'qura-move', 'qura-connect']),
  href: z.string(),
  parentAssociation: z.string(),
  tagline: z.string(),
  heroHeadline: z.string(),
  summary: z.string(),
  features: z.array(z.string()),
  specifications: z.array(
    z.object({
      label: z.string(),
      value: z.string(),
    }),
  ),
  applications: z.array(z.string()),
  documents: z.array(
    z.object({
      label: z.string(),
      href: z.string(),
    }),
  ),
  seo: z.object({
    title: z.string(),
    description: z.string(),
  }),
  status: z.enum(['published', 'draft']),
});

export const ServiceSchema = z.object({
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  overview: z.string().optional(),
  engineeringFocus: z.array(z.string()).optional(),
  faqs: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
      }),
    )
    .optional(),
  capabilities: z.array(z.string()),
  deliverables: z.array(z.string()),
  stages: z.array(z.string()),
  cta: LinkSchema,
  seo: z.object({
    title: z.string(),
    description: z.string(),
  }),
  relatedCaseStudies: z.array(z.string()),
});

export const RecognitionSchema = z.object({
  name: z.string(),
  category: z.string(),
  issuer: z.string(),
  certificateNumber: z.string(),
  issueDate: z.string(),
  expiryDate: z.string().nullable(),
  verificationStatus: z.enum(['Pending', 'Verified', 'Expired', 'Under Renewal', 'Not Approved']),
  publicDisplay: z.boolean(),
  notes: z.string().optional(),
  scope: z.string().optional(),
  imageSrc: z.string().optional(),
  imageAlt: z.string().optional(),
});

export const PostFrontmatterSchema = z.object({
  title: z.string(),
  author: z.string(),
  category: z.string(),
  tags: z.array(z.string()),
  date: z.string(),
  summary: z.string(),
  draft: z.boolean().default(false),
  seoTitle: z.string(),
  seoDescription: z.string(),
});

export const QuraPodPageSchema = z.object({
  seo: z.object({ title: z.string(), description: z.string() }),
  parentAssociation: z.string(),
  conceptCaption: z.string(),
  hero: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    primaryCta: LinkSchema,
    secondaryCta: LinkSchema,
  }),
  scrollStages: z.array(
    z.object({
      id: z.string(),
      step: z.string(),
      title: z.string(),
      summary: z.string(),
      posterSrc: z.string(),
      posterAlt: z.string(),
      theme: z.enum(['dark', 'light']),
    }),
  ),
  overview: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    body: z.string(),
    highlights: z.array(z.object({ label: z.string(), value: z.string() })),
  }),
  containerInfra: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    visualSrc: z.string(),
    visualAlt: z.string(),
    points: z.array(z.string()),
  }),
  visualizationGallery: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    items: z.array(
      z.object({
        title: z.string(),
        caption: z.string(),
        src: z.string(),
        alt: z.string(),
      }),
    ),
  }),
  orbitSection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    posterSrc: z.string(),
    posterAlt: z.string(),
  }),
  equipmentSection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    hardwarePhotos: z.array(
      z.object({ title: z.string(), caption: z.string(), src: z.string(), alt: z.string() }),
    ),
    items: z.array(
      z.object({ zone: z.string(), equipment: z.string(), status: z.string() }),
    ),
  }),
  workflowSection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    steps: z.array(z.object({ step: z.string(), title: z.string(), detail: z.string() })),
    screens: z.array(z.object({ src: z.string(), alt: z.string(), label: z.string() })),
  }),
  edgeAiSection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    visualSrc: z.string(),
    visualAlt: z.string(),
  }),
  connectivitySection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    layers: z.array(z.object({ layer: z.string(), detail: z.string() })),
  }),
  deploymentScenarios: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    scenarios: z.array(z.object({ title: z.string(), detail: z.string() })),
  }),
  specificationsSection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    rows: z.array(z.object({ parameter: z.string(), value: z.string() })),
    brochure: z.object({
      label: z.string(),
      available: z.boolean(),
      href: z.string(),
      unavailableNote: z.string(),
    }),
  }),
  institutionalSection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    points: z.array(z.string()),
  }),
  enquirySection: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    privacyNote: z.string(),
  }),
});

export const QuraMovePageSchema = z.object({
  seo: z.object({ title: z.string(), description: z.string() }),
  parentAssociation: z.string(),
  hero: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    primaryCta: LinkSchema,
    secondaryCta: LinkSchema,
  }),
  scrollExperience: z.object({
    videoSrc: z.string(),
    posterSrc: z.string(),
    posterAlt: z.string(),
    caption: z.string(),
    chapters: z.array(
      z.object({
        id: z.string(),
        step: z.string(),
        eyebrow: z.string(),
        title: z.string(),
        summary: z.string(),
        startProgress: z.number(),
        endProgress: z.number(),
        posterSrc: z.string(),
        posterAlt: z.string(),
      }),
    ),
  }),
  clinicalZones: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    zones: z.array(z.object({ zone: z.string(), title: z.string(), detail: z.string() })),
  }),
  deploymentScenarios: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    items: z.array(z.object({ title: z.string(), detail: z.string() })),
  }),
  specifications: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    rows: z.array(z.object({ parameter: z.string(), value: z.string() })),
  }),
  enquiry: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
  }),
});

export const QuraParentPageSchema = z.object({
  seo: z.object({ title: z.string(), description: z.string() }),
  hero: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    primaryCta: LinkSchema,
    secondaryCta: LinkSchema,
  }),
  challenges: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    items: z.array(z.object({ title: z.string(), detail: z.string() })),
  }),
  architecture: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    layers: z.array(z.object({ layer: z.string(), role: z.string() })),
  }),
  podIntro: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    summary: z.string(),
    visualSrc: z.string(),
    visualAlt: z.string(),
    cta: LinkSchema,
  }),
  connectIntro: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    summary: z.string(),
    visualSrc: z.string(),
    visualAlt: z.string(),
    cta: LinkSchema,
  }),
  hybridAi: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    note: z.string(),
  }),
  edgeIntelligence: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    visualSrc: z.string(),
    visualAlt: z.string(),
  }),
  workflows: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    steps: z.array(z.string()),
  }),
  deploymentModels: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    models: z.array(z.object({ title: z.string(), detail: z.string() })),
  }),
  partnerships: z.object({ eyebrow: z.string(), heading: z.string(), status: z.string() }),
  caseStudies: z.object({ eyebrow: z.string(), heading: z.string(), status: z.string() }),
  enquiry: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    cta: LinkSchema,
  }),
});

export const QuraConnectPageSchema = z.object({
  seo: z.object({ title: z.string(), description: z.string() }),
  parentAssociation: z.string(),
  hero: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    primaryCta: LinkSchema,
    secondaryCta: LinkSchema,
  }),
  overview: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    screens: z.array(z.object({ src: z.string(), alt: z.string(), caption: z.string() })),
  }),
  providerIntegration: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    points: z.array(z.object({ title: z.string(), detail: z.string() })),
  }),
  apiArchitecture: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    nodes: z.array(
      z.object({ id: z.string(), label: z.string(), role: z.string(), detail: z.string() }),
    ),
  }),
  interoperability: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    warningNote: z.string(),
    verifiedPlatforms: z.string(),
  }),
  workflowIntegration: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    steps: z.array(z.object({ step: z.string(), title: z.string(), detail: z.string() })),
  }),
  hybridAi: z.object({ eyebrow: z.string(), heading: z.string(), description: z.string() }),
  subscriptionModels: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    tiers: z.array(z.object({ name: z.string(), detail: z.string() })),
  }),
  partnerEcosystem: z.object({ eyebrow: z.string(), heading: z.string(), status: z.string() }),
  useCases: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    items: z.array(z.object({ title: z.string(), detail: z.string() })),
  }),
  documentation: z.object({ eyebrow: z.string(), heading: z.string(), status: z.string() }),
  enquiry: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    cta: LinkSchema,
  }),
});

export const PromoSchema = z.object({
  active: z.boolean(),
  heading: z.string(),
  supportingText: z.string(),
  ctaLabel: z.string(),
  ctaUrl: z.string(),
  startDate: z.string(),
  endDate: z.string(),
});

export const PagesContentSchema = z.object({
  technology: z.object({
    seo: z.object({ title: z.string(), description: z.string() }),
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
  }),
  about: z.object({
    seo: z.object({ title: z.string(), description: z.string() }),
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    foundingStory: z.array(z.string()).optional(),
    pillars: z.array(z.object({ title: z.string(), detail: z.string() })),
    leadershipNote: z.string(),
  }),
  team: z.object({
    seo: z.object({ title: z.string(), description: z.string() }),
    title: z.string(),
    description: z.string(),
    ctaLabel: z.string(),
    ctaHref: z.string(),
    members: z.array(
      z.object({
        name: z.string(),
        designation: z.string(),
        group: z.enum(['leadership', 'engineering']).optional(),
        imageSrc: z.string(),
        linkedinUrl: z.string().url().optional(),
      }),
    ),
  }),
  recognition: z.object({
    seo: z.object({ title: z.string(), description: z.string() }),
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
    supportedBy: z.object({
      eyebrow: z.string(),
      heading: z.string(),
      description: z.string(),
      items: z.array(
        z.object({
          name: z.string(),
          subtitle: z.string(),
          logoSrc: z.string(),
          logoAlt: z.string(),
          width: z.number(),
          height: z.number(),
        }),
      ),
    }),
    emptyStateTitle: z.string(),
    emptyStateBody: z.string(),
    complianceNote: z.string(),
  }),
  insights: z.object({
    seo: z.object({ title: z.string(), description: z.string() }),
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
  }),
  blog: z.object({
    seo: z.object({ title: z.string(), description: z.string() }),
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
  }),
  contact: z.object({
    seo: z.object({ title: z.string(), description: z.string() }),
    eyebrow: z.string(),
    heading: z.string(),
    description: z.string(),
  }),
  privacy: z.object({
    seo: z.object({ title: z.string(), description: z.string() }),
    eyebrow: z.string(),
    heading: z.string(),
    sections: z.array(z.object({ title: z.string(), body: z.string() })),
  }),
  terms: z.object({
    seo: z.object({ title: z.string(), description: z.string() }),
    eyebrow: z.string(),
    heading: z.string(),
    sections: z.array(z.object({ title: z.string(), body: z.string() })),
  }),
});

export const FormsContentSchema = z.object({
  upload: z.object({
    maxFileSizeMb: z.number(),
    allowedExtensions: z.array(z.string()),
    allowedMimeTypes: z.array(z.string()),
    zipEnabled: z.boolean(),
    zipNotice: z.string(),
  }),
  privacyNotice: z.string(),
  labs: z.object({
    steps: z.array(z.object({ step: z.number(), title: z.string() })),
    projectStages: z.array(z.string()),
    budgetOptions: z.array(z.string()),
    timelineOptions: z.array(z.string()),
    communicationMethods: z.array(z.string()),
  }),
  qura: z.object({
    tracks: z.array(z.string()),
    facilityTypes: z.array(z.string()),
  }),
  pod: z.object({
    deploymentEnvironments: z.array(z.string()),
    powerConditions: z.array(z.string()),
    unitRanges: z.array(z.string()),
  }),
  connect: z.object({
    organizationTypes: z.array(z.string()),
    integrationGoals: z.array(z.string()),
  }),
  move: z.object({
    deploymentScopes: z.array(z.string()),
    powerConfigurations: z.array(z.string()),
    fleetSizes: z.array(z.string()),
  }),
});

export const ConceptPageSchema = z.object({
  seo: z.object({ title: z.string(), description: z.string() }),
  eyebrow: z.string(),
  heading: z.string(),
  conceptCaption: z.string(),
  showcaseVideo: z.object({
    eyebrow: z.string(),
    title: z.string(),
    durationLabel: z.string(),
    videoSrc: z.string(),
    posterSrc: z.string(),
    posterAlt: z.string(),
    caption: z.string(),
  }),
  scrollStages: z.array(
    z.object({
      id: z.string(),
      step: z.string(),
      badge: z.string(),
      title: z.string(),
      summary: z.string(),
      productLabel: z.string(),
      productHref: z.string(),
      theme: z.enum(['dark', 'light']),
      highlights: z.array(z.string()),
    }),
  ),
});

export type ConceptContent = z.infer<typeof ConceptPageSchema>;
export type FormsContent = z.infer<typeof FormsContentSchema>;
export type QuraParentContent = z.infer<typeof QuraParentPageSchema>;
export type QuraConnectContent = z.infer<typeof QuraConnectPageSchema>;
export type PromoContent = z.infer<typeof PromoSchema>;
export type PagesContent = z.infer<typeof PagesContentSchema>;
export type SiteContent = z.infer<typeof SiteContentSchema>;
export type HomeContent = z.infer<typeof HomeContentSchema>;
export type ProductContent = z.infer<typeof ProductSchema>;
export type ServiceContent = z.infer<typeof ServiceSchema>;
export type RecognitionContent = z.infer<typeof RecognitionSchema>;
export type QuraPodContent = z.infer<typeof QuraPodPageSchema>;
export type QuraMoveContent = z.infer<typeof QuraMovePageSchema>;
export type InsightPost = z.infer<typeof PostFrontmatterSchema> & {
  slug: string;
  body: string;
};

function readJsonFile<T>(relativePath: string, schema: z.ZodType<T>): T {
  const fullPath = path.join(CONTENT_DIR, relativePath);
  const raw = fs.readFileSync(fullPath, 'utf8');
  return schema.parse(JSON.parse(raw));
}

export function getSiteContent(): SiteContent {
  return readJsonFile('site.json', SiteContentSchema);
}

export function getHomeContent(): HomeContent {
  return readJsonFile('home.json', HomeContentSchema);
}

export function getProductsContent(): ProductContent[] {
  return readJsonFile('products.json', z.array(ProductSchema));
}

export function getQuraPodContent(): QuraPodContent {
  return readJsonFile('qura-pod.json', QuraPodPageSchema);
}

export function getQuraMoveContent(): QuraMoveContent {
  return readJsonFile('qura-move.json', QuraMovePageSchema);
}

export function getQuraParentContent(): QuraParentContent {
  return readJsonFile('qura-parent.json', QuraParentPageSchema);
}

export function getQuraConnectContent(): QuraConnectContent {
  return readJsonFile('qura-connect.json', QuraConnectPageSchema);
}

export function getConceptContent(): ConceptContent {
  return readJsonFile('concept.json', ConceptPageSchema);
}

export function getPromoContent(): PromoContent | null {
  const promo = readJsonFile('promo.json', PromoSchema);
  if (!promo.active) return null;
  const today = new Date().toISOString().slice(0, 10);
  if (today < promo.startDate || today > promo.endDate) return null;
  return promo;
}

export function getPagesContent(): PagesContent {
  return readJsonFile('pages.json', PagesContentSchema);
}

export function getFormsContent(): FormsContent {
  return readJsonFile('forms.json', FormsContentSchema);
}

export function getServicesContent(): ServiceContent[] {
  return readJsonFile('services.json', z.array(ServiceSchema));
}

export function getRecognitionsContent(): RecognitionContent[] {
  return readJsonFile('recognitions.json', z.array(RecognitionSchema));
}

export function getVerifiedRecognitions(): RecognitionContent[] {
  return getRecognitionsContent().filter(
    (item) => item.verificationStatus === 'Verified' && item.publicDisplay,
  );
}

export function getInsightPosts(): InsightPost[] {
  const insightsDir = path.join(CONTENT_DIR, 'insights');
  if (!fs.existsSync(insightsDir)) return [];

  const files = fs.readdirSync(insightsDir).filter((file) => file.endsWith('.mdx'));
  return files
    .map((file) => {
      const slug = file.replace(/\.mdx$/, '');
      const raw = fs.readFileSync(path.join(insightsDir, file), 'utf8');
      const { data, content } = matter(raw);
      const parsed = PostFrontmatterSchema.parse(data);
      return {
        ...parsed,
        slug,
        body: content.trim(),
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}
