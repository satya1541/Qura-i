import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const SOURCE_DIR = path.join(process.cwd(), 'QurA-I');
const OUT_DIR = path.join(process.cwd(), 'public', 'images', 'product');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

interface CropRedactionJob {
  sourceName: string;
  outName: string;
  /** Normalized [x%, y%, w%, h%] redaction patches over sample patient/doctor names */
  redactions?: Array<{ x: number; y: number; w: number; h: number; bg: string; label?: string; color?: string }>;
}

const JOBS: CropRedactionJob[] = [
  {
    sourceName: 'Screenshot_(23).png_a321a044.jpg',
    outName: 'qura-monitor-ui.png',
    redactions: [
      { x: 61.5, y: 53.0, w: 12.0, h: 4.5, bg: '#FFFFFF', label: 'Clinician A', color: '#14171C' },
      { x: 61.5, y: 58.2, w: 12.0, h: 4.5, bg: '#FFFFFF', label: 'Clinician B', color: '#14171C' },
      { x: 60.5, y: 65.0, w: 15.0, h: 2.5, bg: '#FFFFFF', label: 'Consult Attending Clinician', color: '#14171C' },
    ],
  },
  {
    sourceName: 'Screenshot_(28).png_1a754820.jpg',
    outName: 'qura-dashboard-ui.png',
    redactions: [
      { x: 4.1, y: 20.8, w: 15.0, h: 4.5, bg: '#FEF2F2', label: 'PT002 · General Ward', color: '#14171C' },
      { x: 4.1, y: 27.2, w: 15.0, h: 4.5, bg: '#FFFFFF', label: 'PTD001 · General Ward', color: '#14171C' },
      { x: 4.1, y: 33.8, w: 15.0, h: 4.5, bg: '#FFFFFF', label: 'PTD002 · General Ward', color: '#14171C' },
      { x: 38.4, y: 17.8, w: 14.0, h: 2.3, bg: '#FFFFFF', label: 'SAMPLE PATIENT PT-002', color: '#14171C' },
    ],
  },
  {
    sourceName: 'Screenshot_(26).png_29d4727b.jpg',
    outName: 'qura-consult-ui.png',
    redactions: [
      { x: 31.0, y: 15.5, w: 7.5, h: 2.5, bg: '#FFFFFF', label: 'Cardiologist', color: '#14171C' },
    ],
  },
  {
    sourceName: 'Screenshot_(19).png_68db5107.jpg',
    outName: 'qura-kiosk-ui.png',
  },
  {
    sourceName: 'WhatsApp_Image_2026-10-27_at_11.38.45.jpeg_85c4d043.jpg',
    outName: 'hardware-biolight-monitor.jpg',
    redactions: [
      { x: 20.0, y: 38.8, w: 17.5, h: 2.2, bg: '#161C24', label: 'pi-patient-01 SAMPLE', color: '#CBD5E1' },
    ],
  },
  {
    sourceName: 'WhatsApp_Image_2026-11-01_at_10.33.51.jpeg_e07de560.jpg',
    outName: 'hardware-edge-node.jpg',
  },
];

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const browser = await chromium.launch({
    ...(fs.existsSync(CHROME_PATH) ? { executablePath: CHROME_PATH } : {}),
    headless: true,
  });

  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });

    for (const job of JOBS) {
      const srcPath = path.join(SOURCE_DIR, job.sourceName);
      if (!fs.existsSync(srcPath)) {
        console.warn(`Missing source: ${srcPath}`);
        continue;
      }

      if (!job.redactions || job.redactions.length === 0) {
        fs.copyFileSync(srcPath, path.join(OUT_DIR, job.outName));
        console.log(`Copied clean asset: ${job.outName}`);
        continue;
      }

      const base64 = fs.readFileSync(srcPath).toString('base64');
      const mime = job.sourceName.endsWith('.png') ? 'image/png' : 'image/jpeg';

      const boxesHtml = job.redactions
        .map(
          (r) =>
            `<div style="position:absolute;left:${r.x}%;top:${r.y}%;width:${r.w}%;height:${r.h}%;background:${r.bg};color:${r.color ?? '#14171C'};display:flex;align-items:center;padding:0 4px;font-family:Inter,system-ui,sans-serif;font-size:12px;font-weight:500;overflow:hidden;white-space:nowrap;">${r.label ?? ''}</div>`,
        )
        .join('');

      await page.setContent(
        `<!doctype html><html><body style="margin:0;background:transparent;"><div id="wrap" style="position:relative;display:inline-block;line-height:0;"><img src="data:${mime};base64,${base64}" style="display:block;max-width:1400px;height:auto;" />${boxesHtml}</div></body></html>`,
      );
      await page.waitForTimeout(100);
      await page.locator('#wrap').screenshot({ path: path.join(OUT_DIR, job.outName) });
      console.log(`Anonymized & saved: ${job.outName}`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
