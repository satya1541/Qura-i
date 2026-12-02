import fs from 'node:fs';
import path from 'node:path';
import { POD_CONFIG } from '@content/pod.config';

/**
 * Checks on the server whether an owner-supplied pod.glb exists in /public/models/
 * so the client never triggers a 404 console error probing a missing optional file.
 */
export function hasSuppliedPodGlb(): boolean {
  const relative = POD_CONFIG.glbSlotPath.replace(/^\/+/, '');
  const fullPath = path.join(process.cwd(), 'public', relative);
  return fs.existsSync(fullPath);
}
