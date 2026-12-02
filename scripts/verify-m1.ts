import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { chromium } from 'playwright';

const BASE_URL = process.env.BASE_URL ?? 'http://127.0.0.1:3011';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOT_DIR = path.join(process.cwd(), 'test-results', 'm1');

async function main() {
  fs.mkdirSync(SHOT_DIR, { recursive: true });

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
    // 1. Static Tier (?tier=static) -> 0 canvas elements + exact pre-3D JS gzipped budget
    const staticContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const staticPage = await staticContext.newPage();

    let pre3dJsRawBytes = 0;
    let pre3dJsGzipBytes = 0;
    staticPage.on('response', async (res) => {
      if (res.request().resourceType() === 'script' && res.status() === 200) {
        try {
          const buf = await res.body();
          pre3dJsRawBytes += buf.length;
          pre3dJsGzipBytes += zlib.gzipSync(buf, { level: 9 }).length;
        } catch {
          // ignore
        }
      }
    });

    await staticPage.goto(`${BASE_URL}/?tier=static`, { waitUntil: 'networkidle' });
    await staticPage.waitForTimeout(500);
    const staticMetrics = await staticPage.evaluate(() => ({
      canvasCount: document.querySelectorAll('canvas').length,
      tier: document.querySelector('#hero-3d-viewport')?.getAttribute('data-tier'),
      posterSrc: document.querySelector('#hero-3d-viewport img')?.getAttribute('src'),
      posterComplete: (document.querySelector('#hero-3d-viewport img') as HTMLImageElement | null)?.complete ?? false,
      posterNaturalWidth: (document.querySelector('#hero-3d-viewport img') as HTMLImageElement | null)?.naturalWidth ?? 0,
    }));
    await staticPage.screenshot({ path: path.join(SHOT_DIR, 'desktop-1440-static-tier.png') });
    await staticContext.close();

    // 2. Desktop 1440x900 live 3D check
    const desktopContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await desktopContext.newPage();

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const badResponses: string[] = [];
    let total3dPageJsGzipBytes = 0;

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));
    page.on('response', async (res) => {
      if (res.status() >= 400) badResponses.push(`${res.status()} ${res.url()}`);
      if (res.request().resourceType() === 'script' && res.status() === 200) {
        try {
          const buf = await res.body();
          total3dPageJsGzipBytes += zlib.gzipSync(buf, { level: 9 }).length;
        } catch {
          // ignore
        }
      }
    });

    await page.addInitScript(() => {
      const w = window as unknown as { __LCP_ELEMENT__?: string; __LCP_TIME__?: number };
      w.__LCP_ELEMENT__ = '';
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1] as PerformanceEntry & { element?: Element; startTime: number };
        if (last) {
          w.__LCP_ELEMENT__ = last.element?.tagName ?? 'UNKNOWN';
          w.__LCP_TIME__ = Math.round(last.startTime);
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    });

    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.waitForFunction(
      () => document.querySelector('#hero-3d-viewport')?.getAttribute('data-canvas-ready') === 'true',
      { timeout: 20000 },
    );
    await page.waitForTimeout(2400);

    const desktopMetrics = await page.evaluate(() => {
      const overflowX = document.documentElement.scrollWidth > document.documentElement.clientWidth;
      const canvasCount = document.querySelectorAll('canvas').length;
      const w = window as unknown as {
        __QURA_3D_STATS__?: { triangles: number; calls: number; tier: string; hasCustomGlb: boolean };
        __LCP_ELEMENT__?: string;
        __LCP_TIME__?: number;
      };
      const bodyText = document.body.innerText;
      return {
        overflowX,
        canvasCount,
        stats: w.__QURA_3D_STATS__,
        lcpTag: w.__LCP_ELEMENT__,
        lcpTime: w.__LCP_TIME__,
        hasSri: /\bSRI\b/.test(bodyText),
      };
    });

    await page.screenshot({ path: path.join(SHOT_DIR, 'desktop-1440-hero.png') });
    // Scroll down gently to load any scrolled states cleanly before fullPage screenshot
    await page.evaluate(async () => {
      window.scrollTo(0, document.body.scrollHeight);
    });
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(400);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(SHOT_DIR, 'desktop-1440-full.png'), fullPage: true });
    await desktopContext.close();

    // 3. Mobile 390x844 check
    const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobilePage = await mobileContext.newPage();
    await mobilePage.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await mobilePage.waitForFunction(
      () => document.querySelector('#hero-3d-viewport')?.getAttribute('data-canvas-ready') === 'true',
      { timeout: 20000 },
    );
    await mobilePage.waitForTimeout(2400);

    const mobileMetrics = await mobilePage.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      canvasCount: document.querySelectorAll('canvas').length,
      stats: (window as unknown as { __QURA_3D_STATS__?: { triangles: number; calls: number; tier: string } }).__QURA_3D_STATS__,
    }));

    await mobilePage.screenshot({ path: path.join(SHOT_DIR, 'mobile-390-hero.png') });
    await mobilePage.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await mobilePage.waitForLoadState('networkidle');
    await mobilePage.waitForTimeout(400);
    await mobilePage.evaluate(() => window.scrollTo(0, 0));
    await mobilePage.waitForTimeout(200);
    await mobilePage.screenshot({ path: path.join(SHOT_DIR, 'mobile-390-full.png'), fullPage: true });
    await mobileContext.close();

    // 4. Reduced Motion -> 0 canvas elements
    const reducedContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const reducedPage = await reducedContext.newPage();
    await reducedPage.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await reducedPage.waitForTimeout(500);
    const reducedMetrics = await reducedPage.evaluate(() => ({
      canvasCount: document.querySelectorAll('canvas').length,
      tier: document.querySelector('#hero-3d-viewport')?.getAttribute('data-tier'),
    }));
    await reducedContext.close();

    const pre3dJsGzipKb = Number((pre3dJsGzipBytes / 1024).toFixed(2));
    const threeDeltaGzipKb = Number(((total3dPageJsGzipBytes - pre3dJsGzipBytes) / 1024).toFixed(2));

    console.log(
      JSON.stringify(
        {
          budgets: {
            pre3dJsRawKb: Number((pre3dJsRawBytes / 1024).toFixed(2)),
            pre3dJsGzipKb,
            threeDeltaGzipKb,
          },
          desktopMetrics,
          mobileMetrics,
          staticMetrics,
          reducedMetrics,
          consoleErrors,
          pageErrors,
          badResponses,
        },
        null,
        2,
      ),
    );

    if (consoleErrors.length > 0 || pageErrors.length > 0 || badResponses.length > 0) {
      throw new Error('Runtime console/page/HTTP errors detected.');
    }
    if (desktopMetrics.overflowX || mobileMetrics.overflowX) {
      throw new Error('Horizontal scroll detected.');
    }
    if (desktopMetrics.lcpTag === 'CANVAS') {
      throw new Error('LCP element must not be the canvas.');
    }
    if (staticMetrics.canvasCount !== 0 || reducedMetrics.canvasCount !== 0) {
      throw new Error('Static tier or reduced motion mounted a canvas element.');
    }
    if (desktopMetrics.hasSri) {
      throw new Error('Disallowed SRI string rendered on homepage.');
    }
    if (pre3dJsGzipKb > 200) {
      throw new Error(`Pre-3D JS budget exceeded: ${pre3dJsGzipKb} KB > 200 KB`);
    }
    if (threeDeltaGzipKb > 500) {
      throw new Error(`3D chunk JS budget exceeded: ${threeDeltaGzipKb} KB > 500 KB`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
