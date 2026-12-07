import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { Prisma } from '@prisma/client';
import type { AnyEnquiryPayload } from './enquiry-schemas';
import type { StoredAttachment } from './upload-storage';

export interface StoredLeadRecord {
  enquiryId: string;
  track: AnyEnquiryPayload['track'];
  fullName: string;
  organization: string;
  email: string;
  phone: string;
  country?: string;
  designation?: string;
  privacyConsent: boolean;
  status: string;
  createdAt: string;
  payload: Record<string, unknown>;
  attachments: StoredAttachment[];
}

const LOCAL_LEADS_PATH = path.join(process.cwd(), 'storage', 'leads.json');

export function generateEnquiryId(track: AnyEnquiryPayload['track']): string {
  const prefixMap: Record<AnyEnquiryPayload['track'], string> = {
    labs: 'LABS',
    qura: 'QURA',
    'qura-pod': 'POD',
    'qura-move': 'MOVE',
    'qura-connect': 'CONN',
  };
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `THX-${prefixMap[track]}-${datePart}-${randomPart}`;
}

export async function saveLeadRecord(
  data: AnyEnquiryPayload,
  attachments: StoredAttachment[],
): Promise<StoredLeadRecord> {
  const enquiryId = generateEnquiryId(data.track);
  const createdAt = new Date().toISOString();

  const { fullName, organization, email, phone, privacyConsent, track, ...rest } = data;
  const cleanPayload: Record<string, unknown> = { ...rest };
  delete cleanPayload.honeypot;
  delete cleanPayload.startedAtMs;
  delete cleanPayload.turnstileToken;

  const record: StoredLeadRecord = {
    enquiryId,
    track,
    fullName,
    organization,
    email,
    phone,
    country: 'country' in data ? data.country : undefined,
    designation: 'designation' in data ? data.designation : undefined,
    privacyConsent,
    status: 'New',
    createdAt,
    payload: cleanPayload,
    attachments,
  };

  if (process.env.DATABASE_URL) {
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();
    try {
      await prisma.lead.create({
        data: {
          enquiryId: record.enquiryId,
          track: record.track,
          fullName: record.fullName,
          organization: record.organization,
          email: record.email,
          phone: record.phone,
          country: record.country,
          designation: record.designation,
          privacyConsent: record.privacyConsent,
          payload: record.payload as Prisma.InputJsonValue,
          attachments: {
            create: attachments.map((a) => ({
              originalName: a.originalName,
              storedPath: a.storedPath,
              mimeType: a.mimeType,
              sizeBytes: a.sizeBytes,
            })),
          },
        },
      });
      return record;
    } finally {
      await prisma.$disconnect();
    }
  }

  fs.mkdirSync(path.dirname(LOCAL_LEADS_PATH), { recursive: true });
  const existing = readLocalLeads();
  existing.push(record);
  fs.writeFileSync(LOCAL_LEADS_PATH, JSON.stringify(existing, null, 2), 'utf8');
  return record;
}

export function readLocalLeads(): StoredLeadRecord[] {
  if (!fs.existsSync(LOCAL_LEADS_PATH)) return [];
  try {
    const raw = fs.readFileSync(LOCAL_LEADS_PATH, 'utf8');
    return JSON.parse(raw) as StoredLeadRecord[];
  } catch {
    return [];
  }
}
