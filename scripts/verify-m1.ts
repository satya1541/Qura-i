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
    // 1. Static Tier (?tier=static) -> 0 video/canvas elements + exact pre-3D JS gzipped budget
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
    await staticPage.waitForFunction(
      () => document.querySelector('#hero-stage')?.getAttribute('data-tier') === 'static',
      { timeout: 10000 },
    );
    const staticMetrics = await staticPage.evaluate(() => ({
      canvasCount: document.querySelectorAll('canvas').length,
      videoCount: document.querySelectorAll('#hero-stage video').length,
      tier: document.querySelector('#hero-stage')?.getAttribute('data-tier'),
      posterSrc: document.querySelector('#hero-stage img')?.getAttribute('src'),
      posterComplete:
        (document.querySelector('#hero-stage img') as HTMLImageElement | null)?.complete ?? false,
      posterNaturalWidth:
        (document.querySelector('#hero-stage img') as HTMLImageElement | null)?.naturalWidth ?? 0,
    }));
    await staticPage.screenshot({ path: path.join(SHOT_DIR, 'desktop-1440-static-tier.png') });
    await staticContext.close();

    // 2. Desktop 1440x900 live Hero Video + LCP check
    const desktopContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await desktopContext.newPage();

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const badResponses: string[] = [];
    let homePageJsGzipBytes = 0;

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));
    page.on('response', async (res) => {
      if (res.status() >= 400) badResponses.push(`${res.status()} ${res.url()}`);
      if (res.request().resourceType() === 'script' && res.status() === 200) {
        try {
          const buf = await res.body();
          homePageJsGzipBytes += zlib.gzipSync(buf, { level: 9 }).length;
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
        const last = entries[entries.length - 1] as PerformanceEntry & {
          element?: Element;
          startTime: number;
        };
        if (last) {
          w.__LCP_ELEMENT__ = last.element?.tagName ?? 'UNKNOWN';
          w.__LCP_TIME__ = Math.round(last.startTime);
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    });

    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.waitForFunction(
      () => document.querySelector('#hero-stage')?.getAttribute('data-video-ready') === 'true',
      { timeout: 20000 },
    );
    await page.waitForTimeout(1600);

    const desktopMetrics = await page.evaluate(() => {
      const overflowX = document.documentElement.scrollWidth > document.documentElement.clientWidth;
      const canvasCount = document.querySelectorAll('canvas').length;
      const videoEl = document.querySelector('#hero-stage video') as HTMLVideoElement | null;
      const w = window as unknown as {
        __LCP_ELEMENT__?: string;
        __LCP_TIME__?: number;
      };
      const bodyText = document.body.innerText;
      return {
        overflowX,
        canvasCount,
        videoCount: document.querySelectorAll('#hero-stage video').length,
        videoReadyState: videoEl?.readyState ?? 0,
        videoPaused: videoEl?.paused ?? true,
        tier: document.querySelector('#hero-stage')?.getAttribute('data-tier'),
        lcpTag: w.__LCP_ELEMENT__,
        lcpTime: w.__LCP_TIME__,
        hasSri: /\bSRI\b/.test(bodyText),
      };
    });

    await page.screenshot({ path: path.join(SHOT_DIR, 'desktop-1440-hero.png') });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(400);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(SHOT_DIR, 'desktop-1440-full.png'), fullPage: true });
    await desktopContext.close();

    // 3. 3D chunk delta check on /qura/pod
    const pod3dContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const podPage = await pod3dContext.newPage();
    let total3dPodJsGzipBytes = 0;
    podPage.on('response', async (res) => {
      if (res.request().resourceType() === 'script' && res.status() === 200) {
        try {
          const buf = await res.body();
          total3dPodJsGzipBytes += zlib.gzipSync(buf, { level: 9 }).length;
        } catch {
          // ignore
        }
      }
    });
    await podPage.goto(`${BASE_URL}/qura/pod`, { waitUntil: 'networkidle' });
    await podPage.waitForFunction(
      () => document.querySelector('#pod-sequence-viewport')?.getAttribute('data-canvas-ready') === 'true',
      { timeout: 20000 },
    );
    await podPage.waitForTimeout(600);
    const pod3dStats = await podPage.evaluate(
      () =>
        (
          window as unknown as {
            __QURA_3D_STATS__?: { triangles: number; calls: number; tier: string };
          }
        ).__QURA_3D_STATS__,
    );
    await podPage.close();
    await pod3dContext.close();

    // 4. Mobile 390x844 check
    const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobilePage = await mobileContext.newPage();
    await mobilePage.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await mobilePage.waitForFunction(
      () => document.querySelector('#hero-stage')?.getAttribute('data-video-ready') === 'true',
      { timeout: 20000 },
    );
    await mobilePage.waitForTimeout(1200);

    const mobileMetrics = await mobilePage.evaluate(() => {
      const videoEl = document.querySelector('#hero-stage video') as HTMLVideoElement | null;
      return {
        overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        videoCount: document.querySelectorAll('#hero-stage video').length,
        videoReadyState: videoEl?.readyState ?? 0,
        videoPaused: videoEl?.paused ?? true,
        tier: document.querySelector('#hero-stage')?.getAttribute('data-tier'),
      };
    });

    await mobilePage.screenshot({ path: path.join(SHOT_DIR, 'mobile-390-hero.png') });
    await mobilePage.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await mobilePage.waitForLoadState('networkidle');
    await mobilePage.waitForTimeout(400);
    await mobilePage.evaluate(() => window.scrollTo(0, 0));
    await mobilePage.waitForTimeout(200);
    await mobilePage.screenshot({ path: path.join(SHOT_DIR, 'mobile-390-full.png'), fullPage: true });
    await mobileContext.close();

    // 5. Reduced Motion -> 0 video & 0 canvas elements
    const reducedContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const reducedPage = await reducedContext.newPage();
    reducedPage.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    reducedPage.on('pageerror', (err) => pageErrors.push(String(err)));
    await reducedPage.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await reducedPage.waitForFunction(
      () => document.querySelector('#hero-stage')?.getAttribute('data-tier') === 'static',
      { timeout: 10000 },
    );
    const reducedMetrics = await reducedPage.evaluate(() => ({
      canvasCount: document.querySelectorAll('canvas').length,
      videoCount: document.querySelectorAll('#hero-stage video').length,
      tier: document.querySelector('#hero-stage')?.getAttribute('data-tier'),
    }));
    await reducedContext.close();

    const pre3dJsGzipKb = Number((pre3dJsGzipBytes / 1024).toFixed(2));
    const homeInteractiveJsGzipKb = Number((homePageJsGzipBytes / 1024).toFixed(2));
    const threeDeltaGzipKb = Number(((total3dPodJsGzipBytes - pre3dJsGzipBytes) / 1024).toFixed(2));

    console.log(
      JSON.stringify(
        {
          budgets: {
            pre3dJsRawKb: Number((pre3dJsRawBytes / 1024).toFixed(2)),
            pre3dJsGzipKb,
            homeInteractiveJsGzipKb,
            threeDeltaGzipKb,
          },
          desktopMetrics,
          pod3dStats,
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
    if (desktopMetrics.videoCount !== 1 || desktopMetrics.videoPaused || desktopMetrics.videoReadyState < 2) {
      throw new Error('Hero film did not play cleanly on desktop.');
    }
    if (staticMetrics.canvasCount !== 0 || staticMetrics.videoCount !== 0) {
      throw new Error('Static tier mounted a canvas or video element.');
    }
    if (reducedMetrics.canvasCount !== 0 || reducedMetrics.videoCount !== 0) {
      throw new Error('Reduced motion mode mounted a canvas or video element.');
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
