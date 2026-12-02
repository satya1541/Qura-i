import fs from 'node:fs';
import path from 'node:path';
import { readLocalLeads, type StoredLeadRecord } from '../src/lib/lead-store';

function escapeCsv(val: unknown): string {
  const str = val === null || val === undefined ? '' : String(val);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function fetchLeads(): Promise<StoredLeadRecord[]> {
  if (process.env.DATABASE_URL) {
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();
    try {
      const rows = await prisma.lead.findMany({
        include: { attachments: true },
        orderBy: { createdAt: 'desc' },
      });
      return rows.map((r) => ({
        enquiryId: r.enquiryId,
        track: r.track as StoredLeadRecord['track'],
        fullName: r.fullName,
        organization: r.organization,
        email: r.email,
        phone: r.phone,
        country: r.country ?? undefined,
        designation: r.designation ?? undefined,
        privacyConsent: r.privacyConsent,
        status: r.status,
        createdAt: r.createdAt.toISOString(),
        payload: (r.payload ?? {}) as Record<string, unknown>,
        attachments: r.attachments.map((a) => ({
          originalName: a.originalName,
          storedPath: a.storedPath,
          mimeType: a.mimeType,
          sizeBytes: a.sizeBytes,
        })),
      }));
    } finally {
      await prisma.$disconnect();
    }
  }
  return readLocalLeads();
}

async function main() {
  const leads = await fetchLeads();
  const outPath = process.argv[2] ?? path.join(process.cwd(), 'storage', 'leads-export.csv');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const headers = [
    'enquiryId',
    'track',
    'status',
    'createdAt',
    'fullName',
    'organization',
    'email',
    'phone',
    'country',
    'designation',
    'attachmentsCount',
    'payloadJson',
  ];

  const lines = [headers.join(',')];
  for (const lead of leads) {
    lines.push(
      [
        lead.enquiryId,
        lead.track,
        lead.status,
        lead.createdAt,
        lead.fullName,
        lead.organization,
        lead.email,
        lead.phone,
        lead.country ?? '',
        lead.designation ?? '',
        lead.attachments.length,
        JSON.stringify(lead.payload),
      ]
        .map(escapeCsv)
        .join(','),
    );
  }

  fs.writeFileSync(outPath, `${lines.join('\n')}\n`, 'utf8');
  console.log(`Exported ${leads.length} lead(s) to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
