import { z } from 'zod';

const BaseContactSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  organization: z.string().trim().min(2, 'Company or organization is required'),
  email: z.string().trim().email('Valid email address is required'),
  phone: z.string().trim().min(6, 'Phone number is required'),
  privacyConsent: z.literal(true, {
    message: 'Privacy consent is mandatory before submitting.',
  }),
  honeypot: z.string().max(0).optional().default(''),
  startedAtMs: z.number().optional(),
  turnstileToken: z.string().optional(),
});

export const LabsEnquirySchema = BaseContactSchema.extend({
  track: z.literal('labs'),
  country: z.string().trim().min(2, 'Country is required'),
  designation: z.string().trim().min(2, 'Designation is required'),
  projectTitle: z.string().trim().min(3, 'Project title is required'),
  serviceCategory: z.string().trim().min(2, 'Service category is required'),
  projectDescription: z.string().trim().min(10, 'Describe your project scope'),
  technicalRequirements: z.string().trim().min(5, 'Technical requirements are required'),
  existingHardwareSoftware: z.string().trim().optional().default(''),
  expectedOutcome: z.string().trim().min(5, 'Expected project outcome is required'),
  projectStage: z.string().trim().min(2, 'Select a project stage'),
  budgetRange: z.string().trim().min(2, 'Select a budget range'),
  timeline: z.string().trim().min(2, 'Select a timeline'),
  ndaRequired: z.enum(['Yes', 'No']),
  preferredCommunication: z.string().trim().min(2, 'Select preferred communication method'),
  additionalComments: z.string().trim().optional().default(''),
});

export const QuraParentEnquirySchema = BaseContactSchema.extend({
  track: z.literal('qura'),
  interestTrack: z.string().trim().min(2, 'Select an interest area'),
  facilityType: z.string().trim().min(2, 'Select facility or organization type'),
  region: z.string().trim().min(2, 'Region or city is required'),
  notes: z.string().trim().min(5, 'Provide a brief summary of your requirements'),
});

export const QuraPodEnquirySchema = BaseContactSchema.extend({
  track: z.literal('qura-pod'),
  deploymentEnvironment: z.string().trim().min(2, 'Select deployment environment'),
  powerCondition: z.string().trim().min(2, 'Select site power condition'),
  estimatedUnits: z.string().trim().min(1, 'Select estimated unit count'),
  targetRegion: z.string().trim().min(2, 'Target location/region is required'),
  siteNotes: z.string().trim().min(5, 'Provide deployment scope notes'),
});

export const QuraConnectEnquirySchema = BaseContactSchema.extend({
  track: z.literal('qura-connect'),
  organizationType: z.string().trim().min(2, 'Select organization type'),
  integrationGoal: z.string().trim().min(2, 'Select integration objective'),
  currentSoftwareStack: z.string().trim().min(2, 'List existing system category (no patient data)'),
  siteCount: z.string().trim().min(1, 'Estimated site count is required'),
  notes: z.string().trim().min(5, 'Provide integration notes'),
});

export const QuraMoveEnquirySchema = BaseContactSchema.extend({
  track: z.literal('qura-move'),
  deploymentScope: z.string().trim().min(2, 'Select deployment scope'),
  powerConfiguration: z.string().trim().min(2, 'Select vehicle power configuration'),
  fleetSize: z.string().trim().min(1, 'Select estimated fleet count'),
  targetRegion: z.string().trim().min(2, 'Target district or region is required'),
  routeNotes: z.string().trim().min(5, 'Provide outreach route & clinical notes'),
});

export const AnyEnquirySchema = z.discriminatedUnion('track', [
  LabsEnquirySchema,
  QuraParentEnquirySchema,
  QuraPodEnquirySchema,
  QuraMoveEnquirySchema,
  QuraConnectEnquirySchema,
]);

export type AnyEnquiryPayload = z.infer<typeof AnyEnquirySchema>;
