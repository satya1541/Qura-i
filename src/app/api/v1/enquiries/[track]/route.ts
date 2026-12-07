import { NextRequest, NextResponse } from 'next/server';
import { AnyEnquirySchema } from '@/lib/enquiry-schemas';
import { checkRateLimit } from '@/lib/rate-limit';
import { verifyBotProtection } from '@/lib/bot-protection';
import { validateAndStoreUploads } from '@/lib/upload-storage';
import { saveLeadRecord } from '@/lib/lead-store';
import { sendEnquiryEmails } from '@/lib/email';

const TRACK_MAP: Record<string, 'labs' | 'qura' | 'qura-pod' | 'qura-move' | 'qura-connect'> = {
  labs: 'labs',
  qura: 'qura',
  pod: 'qura-pod',
  'qura-pod': 'qura-pod',
  move: 'qura-move',
  'qura-move': 'qura-move',
  connect: 'qura-connect',
  'qura-connect': 'qura-connect',
};

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') ?? 'local-client';
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ track: string }> },
) {
  const { track: rawTrack } = await context.params;
  const resolvedTrack = TRACK_MAP[rawTrack];
  if (!resolvedTrack) {
    return NextResponse.json({ error: 'Unknown enquiry track.' }, { status: 404 });
  }

  const clientIp = getClientIp(req);
  const rate = checkRateLimit(`${clientIp}:${resolvedTrack}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${rate.retryAfterSeconds}s.` },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } },
    );
  }

  let rawBody: Record<string, unknown> = {};
  let uploadedFiles: File[] = [];

  try {
    const contentType = req.headers.get('content-type') ?? '';
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const payloadJson = formData.get('payload');
      if (typeof payloadJson === 'string') {
        rawBody = JSON.parse(payloadJson) as Record<string, unknown>;
      }
      const files = formData.getAll('files');
      uploadedFiles = files.filter((f): f is File => f instanceof File && f.size > 0);
    } else {
      rawBody = (await req.json()) as Record<string, unknown>;
    }
  } catch {
    return NextResponse.json({ error: 'Invalid request payload format.' }, { status: 400 });
  }

  const normalized = { ...rawBody, track: resolvedTrack };
  const parsed = AnyEnquirySchema.safeParse(normalized);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed. Please review highlighted fields.',
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const botCheck = await verifyBotProtection({
    honeypot: parsed.data.honeypot,
    startedAtMs: parsed.data.startedAtMs,
    turnstileToken: parsed.data.turnstileToken,
  });
  if (!botCheck.ok) {
    return NextResponse.json({ error: botCheck.reason ?? 'Bot check failed.' }, { status: 400 });
  }

  if (uploadedFiles.length > 0 && resolvedTrack !== 'labs') {
    return NextResponse.json(
      { error: 'File attachments are supported only on Thynx Labs enquiries.' },
      { status: 400 },
    );
  }

  let storedAttachments = [];
  try {
    storedAttachments = await validateAndStoreUploads(uploadedFiles);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'File upload validation failed.' },
      { status: 400 },
    );
  }

  const record = await saveLeadRecord(parsed.data, storedAttachments);
  await sendEnquiryEmails({
    enquiryId: record.enquiryId,
    track: record.track,
    fullName: record.fullName,
    organization: record.organization,
    recipientEmail: record.email,
  });

  return NextResponse.json(
    {
      ok: true,
      enquiryId: record.enquiryId,
      track: record.track,
      createdAt: record.createdAt,
      attachmentsCount: storedAttachments.length,
    },
    { status: 201 },
  );
}
