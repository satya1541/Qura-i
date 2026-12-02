import fs from 'node:fs';
import path from 'node:path';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  enquiryId: string;
  kind: 'confirmation' | 'internal_notification';
}

const EMAIL_LOG_PATH = path.join(process.cwd(), 'storage', 'email-log.jsonl');

/**
 * Provider-agnostic email dispatcher.
 * Writes structured JSON lines to storage/email-log.jsonl until external SMTP/SES/Resend is wired.
 */
export async function sendEnquiryEmails(params: {
  enquiryId: string;
  track: string;
  fullName: string;
  organization: string;
  recipientEmail: string;
}): Promise<void> {
  const dir = path.dirname(EMAIL_LOG_PATH);
  fs.mkdirSync(dir, { recursive: true });

  const internalEmail = process.env.ENQUIRY_NOTIFY_EMAIL ?? 'enquiries@thynxai.com [LOCAL LOG]';

  const confirmation: EmailMessage & { timestamp: string } = {
    timestamp: new Date().toISOString(),
    enquiryId: params.enquiryId,
    kind: 'confirmation',
    to: params.recipientEmail,
    subject: `[ThynxAI] Enquiry Received — ${params.enquiryId}`,
    text: `Thank you ${params.fullName} (${params.organization}). Your ${params.track} enquiry (${params.enquiryId}) has been recorded.`,
  };

  const internal: EmailMessage & { timestamp: string } = {
    timestamp: new Date().toISOString(),
    enquiryId: params.enquiryId,
    kind: 'internal_notification',
    to: internalEmail,
    subject: `[New Lead: ${params.track}] ${params.organization} — ${params.enquiryId}`,
    text: `New ${params.track} enquiry from ${params.fullName} (${params.organization}, ${params.recipientEmail}). Reference ID: ${params.enquiryId}.`,
  };

  fs.appendFileSync(
    EMAIL_LOG_PATH,
    `${JSON.stringify(confirmation)}\n${JSON.stringify(internal)}\n`,
    'utf8',
  );
}
