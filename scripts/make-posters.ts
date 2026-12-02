import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE_URL = process.env.BASE_URL ?? 'http://127.0.0.1:3000';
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
    await page.goto(`${BASE_URL}/?tier=high&instant=1&poster=1`, { waitUntil: 'networkidle' });

    const viewport = page.locator('#hero-3d-viewport');
    await viewport.waitFor({ state: 'visible', timeout: 15000 });
    await page.waitForFunction(
      () => document.querySelector('#hero-3d-viewport')?.getAttribute('data-canvas-ready') === 'true',
      { timeout: 20000 },
    );

    // Wait for poster cross-fade (750ms token) and one final animation frame
    await page.waitForTimeout(1000);

    const posterPath = path.join(outDir, 'home-hero.png');
    await viewport.screenshot({ path: posterPath });
    console.log(`Generated poster: ${posterPath}`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
