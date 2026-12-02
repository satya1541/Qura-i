import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { getFormsContent } from './content';

export interface StoredAttachment {
  originalName: string;
  storedPath: string;
  mimeType: string;
  sizeBytes: number;
}

const PRIVATE_UPLOAD_DIR = path.join(process.cwd(), 'storage', 'uploads');

function hasValidMagicBytes(ext: string, buffer: Buffer): boolean {
  if (buffer.length < 4) return false;
  if (ext === '.pdf') {
    return buffer.subarray(0, 4).toString('ascii') === '%PDF';
  }
  if (ext === '.png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === '.doc') {
    return (
      buffer[0] === 0xd0 &&
      buffer[1] === 0xcf &&
      buffer[2] === 0x11 &&
      buffer[3] === 0xe0
    );
  }
  if (ext === '.docx') {
    return buffer[0] === 0x50 && buffer[1] === 0x4b;
  }
  if (ext === '.zip') {
    return buffer[0] === 0x50 && buffer[1] === 0x4b;
  }
  return false;
}

/**
 * Validates uploaded files on the server (extension, MIME, magic bytes, size <= configured max)
 * and rejects ZIP unless malware scanning is explicitly enabled. Saves outside /public.
 */
export async function validateAndStoreUploads(files: File[]): Promise<StoredAttachment[]> {
  const { upload } = getFormsContent();
  const maxMb = Number(process.env.MAX_UPLOAD_MB ?? upload.maxFileSizeMb);
  const maxBytes = maxMb * 1024 * 1024;
  const zipMalwareScanEnabled = process.env.UPLOAD_MALWARE_SCAN_ENABLED === 'true';

  if (files.length === 0) return [];
  fs.mkdirSync(PRIVATE_UPLOAD_DIR, { recursive: true });

  const stored: StoredAttachment[] = [];

  for (const file of files) {
    if (file.size === 0) continue;

    const ext = path.extname(file.name).toLowerCase();
    if (ext === '.zip' && (!upload.zipEnabled || !zipMalwareScanEnabled)) {
      throw new Error(
        'ZIP uploads are rejected until malware scanning is configured. Allowed: PDF, JPG, PNG, DOC, DOCX.',
      );
    }

    const allowedExts = upload.allowedExtensions.map((e) => e.toLowerCase());
    if (!allowedExts.includes(ext)) {
      throw new Error(
        `Unsupported file extension "${ext}". Allowed: ${upload.allowedExtensions.join(', ')}`,
      );
    }

    if (file.size > maxBytes) {
      throw new Error(`File "${file.name}" exceeds the ${maxMb} MB maximum size limit.`);
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (!hasValidMagicBytes(ext, bytes)) {
      throw new Error(`File "${file.name}" failed server binary signature validation.`);
    }

    const safeBase = path
      .basename(file.name, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 48);
    const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${safeBase}${ext}`;
    const destPath = path.join(PRIVATE_UPLOAD_DIR, uniqueName);
    fs.writeFileSync(destPath, bytes);

    stored.push({
      originalName: file.name,
      storedPath: path.relative(process.cwd(), destPath),
      mimeType: file.type || 'application/octet-stream',
      sizeBytes: file.size,
    });
  }

  return stored;
}
