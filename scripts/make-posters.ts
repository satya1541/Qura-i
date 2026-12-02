import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE_URL = process.env.BASE_URL ?? 'http://127.0.0.1:3011';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function main() {
  const outDir = path.join(process.cwd(), 'public', 'posters');
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({
    ...(fs.existsSync(CHROME_PATH) ? { executablePath: CHROME_PATH } : {}),
    headless: true,
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
    ],
  });

  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });

    // 1. Homepage Hero Poster
    await page.goto(`${BASE_URL}/?tier=high&instant=1&poster=1`, { waitUntil: 'networkidle' });
    const homeViewport = page.locator('#hero-3d-viewport');
    await homeViewport.waitFor({ state: 'visible', timeout: 15000 });
    await page.waitForFunction(
      () => document.querySelector('#hero-3d-viewport')?.getAttribute('data-canvas-ready') === 'true',
      { timeout: 20000 },
    );
    await page.waitForTimeout(1000);
    await homeViewport.screenshot({ path: path.join(outDir, 'home-hero.png') });
    console.log('Generated poster: home-hero.png');

    // 2. QurA-Pod 4-stage posters
    for (let stage = 0; stage < 4; stage++) {
      await page.goto(`${BASE_URL}/qura/pod?tier=high&stage=${stage}&poster=1`, {
        waitUntil: 'networkidle',
      });
      const seqViewport = page.locator('#pod-sequence-viewport');
      await seqViewport.waitFor({ state: 'visible', timeout: 15000 });
      await page.waitForFunction(
        () =>
          document.querySelector('#pod-sequence-viewport')?.getAttribute('data-canvas-ready') === 'true',
        { timeout: 20000 },
      );
      await page.waitForTimeout(1000);
      await seqViewport.screenshot({ path: path.join(outDir, `pod-stage-${stage + 1}.png`) });
      console.log(`Generated poster: pod-stage-${stage + 1}.png`);
    }

    // 3. QurA-Pod Orbit poster
    await page.goto(`${BASE_URL}/qura/pod?tier=high&poster=1`, { waitUntil: 'networkidle' });
    const orbitEl = page.locator('#pod-orbit-viewer canvas').first();
    await orbitEl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await orbitEl.screenshot({ path: path.join(outDir, 'pod-orbit.png') });
    console.log('Generated poster: pod-orbit.png');

    // 4. Thynx Labs PCB Hero Poster
    await page.goto(`${BASE_URL}/labs?tier=high&poster=1`, { waitUntil: 'networkidle' });
    const pcbViewport = page.locator('#labs-pcb-viewport');
    await pcbViewport.waitFor({ state: 'visible', timeout: 15000 });
    await page.waitForFunction(
      () => document.querySelector('#labs-pcb-viewport')?.getAttribute('data-canvas-ready') === 'true',
      { timeout: 20000 },
    );
    await page.waitForTimeout(1000);
    await pcbViewport.screenshot({ path: path.join(outDir, 'labs-pcb.png') });
    console.log('Generated poster: labs-pcb.png');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
